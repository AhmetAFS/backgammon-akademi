#ifndef FAKE_GLIB_H
#define FAKE_GLIB_H
#include <stdlib.h>
#include <string.h>
#include <stdio.h>
#include <stdarg.h>
#include <stdint.h>
typedef char gchar; typedef int gint; typedef unsigned int guint; typedef int gboolean; typedef void* gpointer; typedef const void* gconstpointer;
typedef double gdouble; typedef float gfloat; typedef long glong; typedef unsigned long gulong; typedef unsigned char guchar; typedef size_t gsize;
typedef int32_t gint32; typedef uint32_t guint32; typedef int64_t gint64; typedef uint64_t guint64; typedef short gshort; typedef unsigned short gushort; typedef unsigned char guint8;
#ifndef TRUE
#define TRUE 1
#define FALSE 0
#endif
#define g_assert(x) ((void)0)
#define g_assert_not_reached() ((void)0)
#define g_return_val_if_fail(e,v) do{ if(!(e)) return (v);}while(0)
#define g_return_if_fail(e) do{ if(!(e)) return;}while(0)
#define g_malloc malloc
#define g_malloc0(n) calloc(1,(n))
#define g_realloc realloc
#define g_free free
#define g_new(T,n) ((T*)malloc(sizeof(T)*(n)))
#define g_new0(T,n) ((T*)calloc((n),sizeof(T)))
#define g_strdup(s) ((s)?strdup(s):NULL)
#define g_printerr(...) ((void)0)
#define g_print(...) ((void)0)
#define g_warning(...) ((void)0)
#define g_debug(...) ((void)0)
#define g_message(...) ((void)0)
#define G_GNUC_UNUSED
#define G_GNUC_PRINTF(a,b)
#define G_GNUC_CONST
#define G_N_ELEMENTS(a) (sizeof(a)/sizeof((a)[0]))
#define MIN(a,b) ((a)<(b)?(a):(b))
#define MAX(a,b) ((a)>(b)?(a):(b))
#define ABS(a) ((a)<0?-(a):(a))
#define CLAMP(x,l,h) (((x)>(h))?(h):(((x)<(l))?(l):(x)))
#define g_snprintf snprintf
#define g_strlcpy(d,s,n) (strncpy(d,s,n),(d)[(n)-1]=0,strlen(s))
#define g_ascii_strcasecmp strcasecmp
#define g_strcmp0(a,b) strcmp(a,b)
typedef struct _GError { int code; char *message; } GError;
#define g_error_free(e) ((void)0)
typedef struct _GMappedFile GMappedFile;
GMappedFile *g_mapped_file_new(const char *fn, int w, GError **e);
char *g_mapped_file_get_contents(GMappedFile *m);
size_t g_mapped_file_get_length(GMappedFile *m);
void g_mapped_file_unref(GMappedFile *m);
#define g_mapped_file_free g_mapped_file_unref
FILE *g_fopen(const char *fn, const char *mode);
typedef struct _GList { void *data; struct _GList *next, *prev; } GList;
typedef struct _GString { char *str; size_t len; } GString;
typedef void* GThread; typedef void* GMutex; typedef void* GCond; typedef void* GPrivate;
char *g_build_filename(const char *a, ...);
#define g_strdup_printf(...) NULL
#define g_get_monotonic_time() 0
#define g_usleep(x) ((void)0)
#define g_strfreev(x) ((void)0)
#define g_ascii_formatd(b,l,f,d) (snprintf(b,l,f,d),b)
#endif
#ifndef FAKE_GLIB_H2
#define FAKE_GLIB_H2
#define GLIB_CHECK_VERSION(a,b,c) 1
#define g_alloca(n) __builtin_alloca(n)
#define gettext(s) (s)
#define G_FILE_TEST_IS_REGULAR 1
#define G_FILE_TEST_EXISTS 2
int g_file_test(const char *fn, int t);
#define g_atomic_int_add(p,v) (*(p)+=(v))
static inline int g_atomic_int_exchange_and_add(volatile int *p,int v){int o=*p;*p+=v;return o;}
#define g_atomic_int_get(p) (*(p))
#define g_atomic_int_set(p,v) (*(p)=(v))
#define g_atomic_int_inc(p) ((*(p))++)
#define g_atomic_int_dec_and_test(p) (--(*(p))==0)
typedef struct _GMarkupParseContext GMarkupParseContext;
typedef struct { void (*start_element)(GMarkupParseContext*,const char*,const char**,const char**,void*,GError**); void (*end_element)(GMarkupParseContext*,const char*,void*,GError**); void (*text)(GMarkupParseContext*,const char*,size_t,void*,GError**); void (*passthrough)(GMarkupParseContext*,const char*,size_t,void*,GError**); void (*error)(GMarkupParseContext*,GError*,void*);} GMarkupParser;
GMarkupParseContext *g_markup_parse_context_new(const GMarkupParser*,int,void*,void*);
int g_markup_parse_context_parse(GMarkupParseContext*,const char*,long,GError**);
void g_markup_parse_context_free(GMarkupParseContext*);
const char *g_markup_parse_context_get_element(GMarkupParseContext*);
int g_file_get_contents(const char*,char**,size_t*,GError**);
#define g_list_append(l,d) (l)
#define g_list_free(l) ((void)0)
#define g_list_length(l) 0
#define g_list_nth_data(l,n) NULL
#define g_list_first(l) (l)
#define g_list_next(l) ((l)?(l)->next:NULL)
#define g_strstrip(s) (s)
#define g_ascii_strtod strtod
#define g_str_has_suffix(a,b) 0
#endif
#ifndef FAKE_GLIB_H3
#define FAKE_GLIB_H3
#include <time.h>
#define g_private_get(p) NULL
#define G_PI 3.14159265358979323846
typedef int GMarkupParseFlags;
#define g_error(...) ((void)0)
#define g_ascii_strtoull strtoull
#endif
