/* GNU Backgammon 1.07 değerlendirme çekirdeği için WebAssembly yapıştırıcı katmanı (GPLv3). */
#include "config.h"
#include "backgammon.h"
#include "eval.h"
#include "positionid.h"
#include "multithread.h"
#include "bearoff.h"
#include "movefilters.inc"
#include "matchequity.c"

#define EXPORT __attribute__((visibility("default")))
ThreadData td; int asyncRet;
typedef struct { char name[40]; unsigned char *p; size_t n; } RegFile;
static RegFile reg[6]; static int nreg = 0;
static RegFile *findreg(const char *fn) { const char *b = strrchr(fn, '/'); b = b ? b + 1 : fn; for (int i = 0; i < nreg; i++) if (!strcmp(reg[i].name, b)) return &reg[i]; return NULL; }
FILE *g_fopen(const char *fn, const char *mode) { RegFile *r = fn ? findreg(fn) : NULL; return r ? fmemopen(r->p, r->n, "rb") : NULL; }
struct _GMappedFile { unsigned char *p; size_t n; };
GMappedFile *g_mapped_file_new(const char *fn, int w, GError **e) { RegFile *r = findreg(fn); if (!r) return NULL; GMappedFile *m = malloc(sizeof *m); m->p = r->p; m->n = r->n; return m; }
char *g_mapped_file_get_contents(GMappedFile *m) { return (char *) m->p; }
size_t g_mapped_file_get_length(GMappedFile *m) { return m->n; }
void g_mapped_file_unref(GMappedFile *m) { free(m); }
int g_file_test(const char *fn, int t) { return fn && findreg(fn) != NULL; }
char *g_build_filename(const char *a, ...) { va_list ap; va_start(ap, a); const char *last = a, *x; while ((x = va_arg(ap, const char *))) last = x; va_end(ap); return strdup(last); }

ThreadLocalData *MT_CreateThreadLocalData(int id) {
    ThreadLocalData *tld = calloc(1, sizeof(ThreadLocalData)); tld->id = id;
    tld->pnnState = calloc(3, sizeof(NNState));
    tld->pnnState[0].savedBase = calloc(nnRace.cHidden, sizeof(float)); tld->pnnState[0].savedIBase = calloc(nnRace.cInput, sizeof(float));
    tld->pnnState[CLASS_CRASHED - CLASS_RACE].savedBase = calloc(nnCrashed.cHidden, sizeof(float)); tld->pnnState[CLASS_CRASHED - CLASS_RACE].savedIBase = calloc(nnCrashed.cInput, sizeof(float));
    tld->pnnState[CLASS_CONTACT - CLASS_RACE].savedBase = calloc(nnContact.cHidden, sizeof(float)); tld->pnnState[CLASS_CONTACT - CLASS_RACE].savedIBase = calloc(nnContact.cInput, sizeof(float));
    tld->aMoves = calloc(MAX_INCOMPLETE_MOVES, sizeof(move));
    return tld;
}
EXPORT void *bg_alloc(int n) { return malloc(n); }
EXPORT void bg_register(const char *name, unsigned char *p, int n) { strncpy(reg[nreg].name, name, 39); reg[nreg].p = p; reg[nreg].n = n; nreg++; }
EXPORT int bg_init(void) {
    EvalInitialise(NULL, "gnubg.wd", 0, NULL);
    td.tld = MT_CreateThreadLocalData(0);
    return nnContact.cInput;
}
EXPORT void bg_set_met(float *pre, float *post0, float *post1) {
    for (int i = 0; i < MAXSCORE; i++) for (int j = 0; j < MAXSCORE; j++) aafMET[i][j] = pre[i * MAXSCORE + j];
    for (int i = 0; i < MAXSCORE; i++) { aafMETPostCrawford[0][i] = post0[i]; aafMETPostCrawford[1][i] = post1[i]; }
    calcGammonPrices(aafMET, aafMETPostCrawford, aaaafGammonPrices, aaaafGammonPricesPostCrawford);
}
static void toBoard(const int *b, TanBoard an) { for (int i = 0; i < 25; i++) { an[0][i] = b[i]; an[1][i] = b[25 + i]; } }
static void ci_setup(cubeinfo *ci, int matchTo, int s0, int s1, int crawford, int nCube, int owner) {
    int sc[2] = { s0, s1 };
    SetCubeInfo(ci, nCube < 1 ? 1 : nCube, owner, 1, matchTo, sc, crawford, 0, 0, VARIATION_STANDARD);
}
/* out: [0..4] olasılıklar, [5] kübsüz equity, [6..9] OPT ND DT DP, [10] karar kodu, [11] sınıf */
EXPORT int bg_cube(const int *b, int matchTo, int s0, int s1, int crawford, int nCube, int owner, int plies, float *out) {
    TanBoard an; toBoard(b, an); cubeinfo ci; ci_setup(&ci, matchTo, s0, s1, crawford, nCube, owner);
    evalcontext ec = { 1, plies, 1, 1, 0.0f };
    float aar[2][NUM_ROLLOUT_OUTPUTS]; float arDouble[4];
    if (GeneralCubeDecisionE(aar, (ConstTanBoard) an, &ci, &ec, NULL) < 0) return -1;
    cubedecision cd = FindCubeDecision(arDouble, aar, &ci);
    for (int i = 0; i < 5; i++) out[i] = aar[0][i];
    out[5] = aar[0][OUTPUT_EQUITY];
    for (int i = 0; i < 4; i++) out[6 + i] = arDouble[i];
    out[10] = (float) cd; out[11] = (float) ClassifyPosition((ConstTanBoard) an, VARIATION_STANDARD);
    return 0;
}
static movefilter aamf[MAX_FILTER_PLIES][MAX_FILTER_PLIES] = MOVEFILTER_NORMAL;
/* hamleler: outM[k*8..], outE[k*7..] = equity, 5 olasılık, kübsüz equity */
EXPORT int bg_moves(const int *b, int d0, int d1, int matchTo, int s0, int s1, int crawford, int nCube, int owner, int plies, int maxOut, int *outM, float *outE) {
    TanBoard an; toBoard(b, an); cubeinfo ci; ci_setup(&ci, matchTo, s0, s1, crawford, nCube, owner);
    evalcontext ec = { 1, plies, 1, 1, 0.0f };
    movelist ml; memset(&ml, 0, sizeof ml);
    if (FindnSaveBestMoves(&ml, d0, d1, (ConstTanBoard) an, NULL, 0.0f, &ci, &ec, aamf) < 0) return -1;
    int n = 0;
    for (unsigned int i = 0; i < ml.cMoves && n < maxOut; i++, n++) {
        move *m = &ml.amMoves[i];
        for (int j = 0; j < 8; j++) outM[n * 8 + j] = m->anMove[j];
        outE[n * 7] = m->rScore; for (int j = 0; j < 5; j++) outE[n * 7 + 1 + j] = m->arEvalMove[j]; outE[n * 7 + 6] = m->esMove.ec.nPlies;
    }
    if (ml.amMoves) free(ml.amMoves);
    return n;
}
EXPORT int bg_nmoves(const int *b, int d0, int d1) { TanBoard an; toBoard(b, an); movelist ml; return GenerateMoves(&ml, (ConstTanBoard) an, d0, d1, FALSE); }
