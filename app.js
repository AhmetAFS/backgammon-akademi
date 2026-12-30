{
/* ---------- durum ve depolama ---------- */
const KEY = 'bgAkademi.v1';
let S = { att: [], box: {}, done: {} };
try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.att) S = Object.assign(S, x); } catch (e) { }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
let D = null;
const $ = s => document.querySelector(s), main = () => $('#main');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pct = x => '%' + (x * 100).toFixed(1).replace('.', ',');
const eqf = x => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(3).replace('.', ',');
const mE = x => Math.round(x * 1000);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };

const THEME = { race: 'Yarış', bearoff_contact: 'Kontaklı toplama', blitz: 'Blitz', prime: 'Prime', holding: 'Holding', backgame: 'Back game', middle: 'Orta oyun', opening: 'Erken oyun' };
const AREAS = {
  pip: ['Pip sayma', 'pip'], yaris: ['Yarış küpü', 'yaris'], kupD: ['Double kararı (para)', 'kup'], kupT: ['Take kararı (para)', 'kup'],
  macD: ['Double kararı (maç)', 'mac'], macT: ['Take kararı (maç)', 'mac'], acilis: ['Açılış hamleleri', 'acilis'], cevap: ['Açılış cevapları', 'acilis'], toplama: ['Taş toplama', 'yaris'], kuram: ['Kuram ve kurallar', 'kural']
};
Object.keys(THEME).forEach(k => AREAS['h-' + k] = ['Hamle: ' + THEME[k], 'strateji']);
const ACT = { ND: 'No double', D: 'Double', TG: 'Too good' };

/* ---------- formüller ---------- */
const pipOf = s => s.reduce((a, c, i) => a + c * (i + 1), 0);
function keith(s) { let a = pipOf(s); if (s[0] > 1) a += 2 * (s[0] - 1); if (s[1] > 1) a += s[1] - 1; if (s[2] > 3) a += s[2] - 3; for (let i = 3; i < 6; i++) if (!s[i]) a++; return a; }
function thorp(s) { let n = s.slice(0, 25).reduce((a, c) => a + c, 0), occ = s.slice(0, 6).filter(x => x > 0).length; return pipOf(s) + 2 * n + s[0] - occ; }
function raceRules(b) {
  const me = b[1], op = b[0], pm = pipOf(me), po = pipOf(op), out = [];
  const k0 = keith(me), kr = k0 + Math.floor(k0 / 7), ko = keith(op), kd = kr - ko;
  out.push({ n: 'Keith', calc: `Sen ${k0} → ${kr} (+1/7), rakip ${ko}; fark ${kd}`, d: kd <= 4, t: kd >= 2 });
  let tl = thorp(me); const tl0 = tl; if (tl > 30) tl = tl * 1.1; const to = thorp(op);
  out.push({ n: 'Thorp', calc: `Sen ${tl0} → ${tl.toFixed(1).replace('.', ',')}${tl0 > 30 ? ' (+%10)' : ''}, rakip ${to}`, d: tl <= to + 2, t: to <= tl + 2 });
  const lead = po - pm;
  out.push({ n: '8-9-12', calc: `Fark ${lead} pip = senin sayının ${pct(lead / pm)}`, d: lead >= 0.08 * pm, t: lead <= 0.12 * pm });
  const Dd = po - pm, Ss = po + pm; let K, who;
  if (Dd >= 0) { K = (Dd + 4) ** 2 / (Ss - 4); who = 'sen'; } else { K = (-Dd - 4) ** 2 / (Ss + 4); who = 'rakip'; }
  const tab = [0, 76, 84, 89, 92, 95, 96, 97, 98]; let w = null;
  if (K >= 1) w = K >= 8 ? Math.min(99, 90 + K) : tab[Math.floor(K)] + (tab[Math.floor(K) + 1] - tab[Math.floor(K)]) * (K - Math.floor(K));
  out.push({ n: 'Kleinman', calc: `K = ${K.toFixed(2).replace('.', ',')}${w ? ` → önde olan (${who}) ≈ %${Math.round(w)}` : ' (K < 1: tablo dışı, yakın yarış)'}`, info: true });
  return { pm, po, rules: out };
}
// MET: M(a,b) = a-away oyuncunun b-away rakibe karşı maç kazanma şansı
function M(a, b, post) {
  if (a <= 0) return 1; if (b <= 0) return 0;
  const pre = D.met.pre, ps = D.met.post;
  if (post && a === 1) return 1 - ps[b - 1];
  if (post && b === 1) return ps[a - 1];
  return pre[a - 1][b - 1];
}
function takePoint(a, b, post, v = 1) { const P = M(a, b - v, post), L = M(a, b - 2 * v, post), W = M(a - 2 * v, b, post); // v: double öncesi küp
  return (P - L) / (W - L); }
function gammonTP(p) { // p = sırası gelen açısından [win, winG, winBG, loseG, loseBG]; taker açısından
  const lose = 1 - p[0], Wt = (lose + p[3] + p[4]) / lose, Lt = (p[0] + p[1] + p[2]) / p[0];
  return { Wt, Lt, dead: (Lt - .5) / (Wt + Lt), live: (Lt - .5) / (Wt + Lt + .5), takerWin: lose };
}

/* ---------- maddeler ---------- */
function allItems() {
  const L = [];
  D.cubeMoney.forEach((x, i) => L.push({ id: 'cm' + i, k: 'cube', x, areas: ['kupD', 'kupT'] }));
  D.cubeMatch.forEach((x, i) => L.push({ id: 'cx' + i, k: 'cube', x, areas: ['macD', 'macT'] }));
  D.race.forEach((x, i) => L.push({ id: 'r' + i, k: 'cube', race: true, x, areas: ['yaris', 'yaris'] }));
  D.chequer.forEach((x, i) => L.push({ id: 'h' + i, k: 'move', x, areas: ['h-' + x.theme] }));
  D.opening.forEach((x, i) => L.push({ id: 'o' + i, k: 'open', x, areas: ['acilis'] }));
  // açılış cevapları: 15 açılış x 21 atış, numara sırası sabit kalmalı (cevap kaydı buna bağlı)
  (window.BG_REPLY || []).forEach((o, k) => o.q.forEach((q, i) => { const b = [o.b, BG.START[1]]; L.push({ id: 'a' + (k * 21 + i), k: 'reply', areas: ['cevap'], x: { op: o, b, dice: q.d, h: q.h, theme: 'opening', pip: [BG.pip(b[1]), BG.pip(b[0])], ply: 3 } }); }));
  // taş toplama: kesin hesaplanmış pozisyonlar; sıra sabit kalmalı
  (window.BG_TOPLAMA || []).forEach((x, i) => L.push({ id: 'b' + i, k: x.dice ? 'move' : 'cube', x: { ...x, theme: 'race', exact: true, kind: 'money', score: null, pip: [BG.pip(x.b[1]), BG.pip(x.b[0])] }, areas: ['toplama', 'toplama'] }));
  THEORY.forEach((x, i) => L.push({ id: 't' + i, k: 'theory', x, areas: ['kuram'] }));
  D.pipPos.forEach((x, i) => L.push({ id: 'p' + i, k: 'pip', x, areas: ['pip'] }));
  OWN.forEach((o, i) => L.push(ownItem(o, i)));
  return L;
}
let ITEMS = [], BYID = {};
const OWNKEY = 'bgAkademi.own.v1';
let OWN = []; try { OWN = JSON.parse(localStorage.getItem(OWNKEY)) || []; } catch (e) { }
function themeOf(b) {
  const op = b[0], me = b[1], pp = s => s.reduce((a, c, i) => a + c * (i + 1), 0);
  let myBack = 0; for (let i = 24; i >= 0; i--) if (me[i]) { myBack = i + 1; break; }
  let opBack = 0; for (let i = 24; i >= 0; i--) if (op[i]) { opBack = i + 1; break; }
  if (myBack + opBack <= 25 && !me[24] && !op[24]) return 'race';
  const maxprime = s => { let best = 0, cur = 0; for (let i = 0; i < 24; i++) { cur = s[i] >= 2 ? cur + 1 : 0; best = Math.max(best, cur); } return best; };
  const homeMade = s => s.slice(0, 6).filter(x => x >= 2).length;
  if ((op[24] && homeMade(me) >= 3) || (me[24] && homeMade(op) >= 3)) return 'blitz';
  const back = s => s.slice(18, 24).filter(x => x >= 2).length;
  if ((back(me) >= 2 && pp(me) - pp(op) >= 60) || (back(op) >= 2 && pp(op) - pp(me) >= 60)) return 'backgame';
  if (maxprime(me) >= 4 || maxprime(op) >= 4) return 'prime';
  if (!me.slice(6).some(x => x) || !op.slice(6).some(x => x)) return 'bearoff_contact';
  if ([17, 18, 19, 20].some(i => me[i] >= 2 || op[i] >= 2)) return 'holding';
  return 'middle';
}
function ownItem(o, i) {
  if (o.k === 'cube' && o.x.cube && o.x.cube.owner !== -1) return { id: 'u' + i, k: 'cube', own: true, x: o.x, areas: o.x.kind === 'match' ? ['macD', 'macT'] : ['kupD', 'kupT'] };
  if (o.k === 'cube') return { id: 'u' + i, k: 'cube', own: true, x: o.x, areas: o.x.kind === 'match' ? ['macD', 'macT'] : (o.x.theme === 'race' ? ['yaris', 'yaris'] : ['kupD', 'kupT']), race: o.x.theme === 'race' && o.x.kind !== 'match' };
  return { id: 'u' + i, k: 'move', own: true, x: o.x, areas: ['h-' + o.x.theme] };
}
// aynı pozisyon, zar, skor ve küp = aynı soru
const recSig = q => JSON.stringify([q.k, q.x.b, q.x.dice || 0, q.x.score ? [q.x.score.me, q.x.score.opp, q.x.score.len, !!q.x.score.craw] : 0, q.x.cube ? [q.x.cube.v, q.x.cube.owner] : 0]);
window.APP = {
  // take için gereken yaklaşık kazanma şansı; double diyenin gözünden kayıtlı soru
  takeText(x) {
    if (x.score) { const s = x.score, t = takePoint(s.opp, s.me, s.post, (x.cube || { v: 1 }).v); return t > 0 && t < 1 ? `${pct(t)} (bu skorda, gammon ve sonraki küp hesaba katılmadan)` : ''; }
    const g = gammonTP(x.p); return `${pct(g.live)}–${pct(g.dead)}${x.p[1] >= .01 ? ' (gammonlar dahil)' : ''}`;
  },
  themeOf,
  // oyun arası maç kazanma şansı; m: KURAL maç durumu
  mwc: (m, side) => M(m.len - m.score[side], m.len - m.score[1 - side], m.crawfordDone),
  // analiz/oyun sonucunu soru kaydına çevirir; skor ve küp konumu yalnızca varsayılandan farklıysa yazılır
  toOwn(r) {
    if (!r || (r.kind === 'cube' && r.c.cd === 15)) return null;
    const m = r.m || { len: 0, cube: 1, owner: -1 }, x = { b: r.b, theme: themeOf(r.b), pip: [BG.pip(r.b[1]), BG.pip(r.b[0])], ply: r.ply };
    const score = m.len ? { me: m.len - m.myScore, opp: m.len - m.oppScore, len: m.len, post: !m.crawford && (m.len - m.myScore === 1 || m.len - m.oppScore === 1) } : null;
    if (score && m.crawford) score.craw = true;
    if (m.cube !== 1 || m.owner !== -1) x.cube = { v: m.cube, owner: m.owner };
    if (r.kind === 'cube') {
      const c = r.c, dbl = Math.min(c.dt, c.dp);
      Object.assign(x, { nd: c.nd, dt: c.dt, dp: c.dp, txt: r.txt, act: dbl > c.nd ? 'D' : (/^Too good/.test(r.txt) ? 'TG' : 'ND'), take: c.dt < c.dp, kind: score ? 'match' : 'money', score, p: c.p });
    } else { Object.assign(x, { dice: r.dice, h: r.list.slice(0, 5).map(h => ({ m: h.m, eq: h.eq, p: h.p })) }); if (score) x.score = score; }
    return { k: r.kind === 'cube' ? 'cube' : 'move', t: r.t || Date.now(), x };
  },
  // aynı soru ikinci kez eklenmez; soru numarasını döndürür, kaydedilemezse null
  addRec(o) {
    if (!o) return null;
    const s = recSig(o), i = OWN.findIndex(q => recSig(q) === s);
    if (i >= 0) return 'u' + i;
    OWN.push(o); try { localStorage.setItem(OWNKEY, JSON.stringify(OWN)); } catch (e) { OWN.pop(); return null; }
    const it = ownItem(o, OWN.length - 1); ITEMS.push(it); BYID[it.id] = it; return it.id;
  },
  addOwn(r) { return this.addRec(this.toOwn(r)); },
  quiz(list, name) { const ids = [...new Set(list.map(o => this.addRec(o)).filter(Boolean))]; if (ids.length) startQuiz(name, ids, '#oyna'); return ids.length; }
};
function record(id, area, ok, loss) { S.att.push({ id, a: area, ok: ok ? 1 : 0, l: Math.round((loss || 0) * 10000) / 10000, t: Date.now() }); save(); }
function bump(id, ok) { AYAR.cal(ok ? 'dogru' : 'yanlis'); S.box[id] = ok ? Math.min(5, (S.box[id] || 0) + 1) : 0; save(); }

function areaStats() {
  const st = {};
  Object.keys(AREAS).forEach(a => st[a] = { n: 0, ok: 0, loss: 0, rec: [] });
  S.att.forEach(r => { const s = st[r.a]; if (!s) return; s.n++; s.ok += r.ok; s.loss += r.l; s.rec.push(r.ok); });
  Object.values(st).forEach(s => { s.acc = s.n ? s.ok / s.n : null; s.avg = s.n ? s.loss / s.n : null; const r = s.rec.slice(-10); s.last = r.length ? r.reduce((a, c) => a + c, 0) / r.length : null; });
  return st;
}
function weakAreas() {
  const st = areaStats();
  return Object.entries(st).filter(([, s]) => s.n >= 3).map(([a, s]) => [a, s, (1 - (s.last ?? s.acc)) + (a === 'pip' || a === 'kuram' ? 0 : Math.min(1, s.avg * 8))]).sort((x, y) => y[2] - x[2]);
}

/* ---------- oturum ---------- */
let Q = null;
function startQuiz(name, ids, back, daily, sec) { Q = { name, ids, i: 0, res: [], back: back || '#sinavlar', daily, sec }; location.hash = 'calis'; route(); }
function pick(filter, n) {
  const c = ITEMS.filter(filter);
  const seen = new Set(S.att.map(a => a.id));
  const fresh = shuffle(c.filter(x => !seen.has(x.id))), old = shuffle(c.filter(x => seen.has(x.id))).sort((a, b) => (S.box[a.id] || 0) - (S.box[b.id] || 0));
  return fresh.concat(old).slice(0, n).map(x => x.id);
}
const QUIZ = {
  tani: { t: 'Başlangıç değerlendirmesi', s: 'Tüm alanlardan 18 soru. Zayıf alanlarını ilk kez burada çıkarırız.', run: () => shuffle([].concat(pick(x => x.id.startsWith('cm'), 3), pick(x => x.id.startsWith('cx'), 2), pick(x => x.id.startsWith('r'), 3), pick(x => x.k === 'move' && !x.x.exact, 4), pick(x => x.k === 'open', 2), pick(x => x.k === 'theory', 2), pick(x => x.k === 'pip', 2))) },
  'kup-para': { t: 'Küp sınavı: para oyunu', s: '72 pozisyon. Önce double kararı, sonra rakip olarak take/pass.', run: () => pick(x => x.id.startsWith('cm'), 10) },
  'kup-mac': { t: 'Küp sınavı: maç skoru', s: '36 pozisyon, farklı skorlarda. Para oyunu kararıyla karşılaştırılır.', run: () => pick(x => x.id.startsWith('cx'), 10) },
  yaris: { t: 'Yarış küpü sınavı', s: '56 yarış pozisyonu. Pip say, formülü uygula, karar ver; formüllerin motora göre isabeti gösterilir.', run: () => pick(x => x.id.startsWith('r'), 10) },
  hizli: { t: 'Süreli küp çalışması', s: 'Para, maç ve yarış pozisyonlarından 10 küp sorusu. Her soruda iki karar için toplam 20 saniyen var; süre dolarsa cevap yanlış sayılır.', sec: 20, alt: ['hizli-15', '15 saniyeyle'], run: () => pick(x => /^(cm|cx|r)\d/.test(x.id), 10) },
  toplama: { t: 'Taş toplama', s: 'Son birkaç taş: hamle ve küp soruları. Cevaplar tahmin değil, bütün olasılıkların kesin hesabıdır.', run: () => pick(x => x.x.exact, 10) },
  pip: { t: 'Pip sayma sınavı', s: 'Süreli. İki tarafın pip sayısını gir.', run: () => pick(x => x.k === 'pip', 8) },
  hamle: { t: 'Hamle sınavı', s: '98 pozisyon, temaya göre seçilebilir. Adaylar motorun ilk beş hamlesidir.', run: (th) => pick(x => x.k === 'move' && !x.x.exact && (!th || x.x.theme === th), 10) },
  acilis: { t: 'Açılış sınavı', s: '15 açılış atışı.', run: () => pick(x => x.k === 'open', 15) },
  cevap: { t: 'Açılış cevapları', s: 'Rakip açılışını oynadı, sen zar attın: 15 açılış × 21 atış, 315 pozisyon.', run: (o) => pick(x => x.k === 'reply' && (!o || x.x.op.d.join('') === o), 15) },
  kuram: { t: 'Kuram sınavı', s: 'Kurallar, take point matematiği, yarış formülleri ve maç kuralları.', run: () => pick(x => x.k === 'theory', 12) },
  kendi: { t: 'Kendi pozisyonlarım', s: 'Analiz ekranında kaydettiğin pozisyonlar (fotoğraftan ya da elle).', run: () => pick(x => x.own, 20) }
};

/* ---------- görünümler ---------- */
function setNav(h) { document.querySelectorAll('header [data-r]').forEach(a => { const on = a.dataset.r.split(' ').some(r => h.startsWith(r)); a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); }); }
const icon = p => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const ICON = { ders: '<path d="M12 6.5C10 5 7 4.6 4 5v13c3-.4 6 0 8 1.5 2-1.5 5-1.9 8-1.5V5c-3-.4-6 0-8 1.5zM12 6.5v13"/>', sinav: '<path d="M9 5H6.5A1.5 1.5 0 0 0 5 6.5v13A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-13A1.5 1.5 0 0 0 17.5 5H15"/><rect x="9" y="3" width="6" height="4" rx="1.2"/><path d="m8.8 14 2.2 2.2 4.2-4.6"/>', analiz: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>', gelisim: '<path d="M4 20h16M7 20v-5M12 20V9M17 20V5" stroke-width="2.4"/>', ok: '<path d="m9 5 7 7-7 7"/>' };
// Çalış bölümünün sekmeleri
const tabs = on => `<div class="seg tabs">${[['dersler', 'Dersler'], ['sinavlar', 'Sınavlar'], ['kaynak', 'Kaynaklar']].map(([k, t]) => `<a href="#${k}" ${k === on ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</div>`;
function route() {
  const h = (location.hash || '#program').slice(1);
  setNav(h); window.scrollTo(0, 0);
  if (!D) return;
  if (h.startsWith('ders-')) return lesson(h.slice(5));
  if (h === 'sinavlar') return quizzes();
  if (h.startsWith('sinav-')) { const r = h.slice(6), hm = /^(hamle|cevap|hizli)-(\w+)$/.exec(r), k = hm ? hm[1] : r, th = hm ? hm[2] : null, q = QUIZ[k]; if (q) return startQuiz(q.t + (th ? ': ' + (k === 'hizli' ? th + ' saniye' : THEME[th] || th.split('').join('-')) : ''), q.run(th), k === 'cevap' && th ? '#ders-acilis' : null, false, q.sec && (+th === 15 ? 15 : q.sec)); }
  if (h === 'calis' && Q) return step();
  if (h === 'gelisim') return progress();
  if (h === 'kaynak') return sources();
  if (h === 'analiz') return ANALIZ.view();
  if (h === 'oyna') return OYUN.view();
  if (h === 'ayarlar') return AYAR.view();
  if (h === 'dersler') return lessons();
  return home();
}
function heroBoard() {
  return `<div class="hero-board">${BG.render(BG.START, { cube: { v: 64, pos: 'mid' }, label: 'Başlangıç pozisyonu' })}<div class="dice" id="hdice"></div></div>`;
}
/* ---------- günlük çalışma ---------- */
// bugünkü setin durumu: S.day = { d: gün, t: başlangıç, ids }; çözülenler cevap kaydından anlaşılır
function today() {
  const d = S.day; if (!d || d.d !== CALISMA.day(Date.now())) return null;
  const solved = new Set(S.att.filter(r => r.t >= d.t).map(r => r.id)), ids = d.ids.filter(x => BYID[x]);
  return { n: ids.length, left: ids.filter(x => !solved.has(x)) };
}
function newPlan() {
  const have = new Set(OWN.map(recSig)), errs = [];
  OYUN.history().flatMap(h => h.errs || []).sort((a, b) => b.loss - a.loss).forEach(e => { const s = recSig(e.o); if (!have.has(s)) { have.add(s); errs.push(e.o); } });
  return CALISMA.plan({ items: ITEMS, errs, att: S.att, weak: weakAreas().map(w => w[0]), now: Date.now() });
}
function dailyCard() {
  const t = today(), days = CALISMA.streak(S.att, Date.now()), run = days > 1 ? ` <b>${days} gündür</b> üst üste çalışıyorsun.` : '';
  const wrap = (title, text, btn, pri = 'pri') => `<div class="card daily"><h2>${title}</h2><p>${text}${run}</p><div class="row"><button class="btn ${pri}" id="day">${btn}</button></div></div>`;
  if (t && t.left.length) return wrap('Bugünün çalışması', `${t.n} sorudan ${t.n - t.left.length} tanesini çözdün.`, 'Devam et');
  if (t) { const c = CALISMA.dueBy(S.att, CALISMA.day(Date.now()) + 1); return wrap('Bugünün çalışması tamam ✓', c ? `Yarın ${c} sorunun tekrar zamanı.` : 'Yarın yeni sorularla devam ederiz.', 'Bir set daha çöz', ''); }
  const p = newPlan(), c = k => p.filter(x => x.why === k).length;
  const parts = [[c('tekrar'), 'tekrar'], [c('hata'), 'kendi hatan ya da pozisyonun'], [c('zayif'), 'zayıf alanından'], [c('yeni'), 'yeni']].filter(x => x[0]).map(x => x.join(' '));
  return wrap('Bugünün çalışması', c('yeni') === p.length ? `Farklı konulardan ${p.length} yeni soru.` : `${p.length} soru: ${parts.join(', ')}.`, 'Başla');
}
function bindDaily() {
  $('#day').onclick = () => {
    const t = today(); if (t && t.left.length) return startQuiz('Bugünün çalışması', t.left, '#program', true);
    const ids = [...new Set(newPlan().map(p => p.id || APP.addRec(p.o)).filter(Boolean))]; if (!ids.length) return;
    S.day = { d: CALISMA.day(Date.now()), t: Date.now(), ids }; save(); startQuiz('Bugünün çalışması', ids, '#program', true);
  };
}
function home() {
  const w = weakAreas().slice(0, 3), total = S.att.length, ad = AYAR.get().ad;
  const done = LESSONS.filter(l => S.done[l.id]).length, nx = LESSONS.find(l => !S.done[l.id]), sc = OYUN.score();
  const tile = (h, i, t, s) => `<a class="tile" href="#${h}">${icon(ICON[i])}<span><b>${t}</b><small>${s}</small></span></a>`;
  main().innerHTML = `<section class="wrap"><div class="hi"><a class="av big" href="#ayarlar" style="text-decoration:none" aria-label="Ayarlar ve takma ad">${AYAR.harf()}</a><div><h1>${ad ? 'Merhaba, ' + ad : 'Hoş geldin'}</h1><p>${ad ? new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' }) : '<a href="#ayarlar">Takma adını ekle, renklerini seç</a>'}</p></div></div>
<div class="homeg"><div class="card playc">${heroBoard()}<div class="row"><div><h2>${sc ? 'Maçın sürüyor' : 'Motora karşı oyna'}</h2><p class="muted">${sc ? `${AYAR.sen()} ${sc[0]} – ${sc[1]} Motor` : 'Dört seviye, küp ve maç saati'}</p></div><a class="btn pri" href="#oyna">${sc ? 'Devam et' : 'Maça başla'}</a></div></div>
<div class="side">${dailyCard()}<div class="tiles">${nx ? tile('ders-' + nx.id, 'ders', 'Sıradaki ders', `${done}/${LESSONS.length} · ${esc(nx.t)}`) : tile('dersler', 'ders', 'Dersler', 'Hepsi bitti ✓')}${total ? tile('sinavlar', 'sinav', 'Sınavlar', `${total} cevap verdin`) : tile('sinav-tani', 'sinav', 'Seviyeni ölç', '18 soruluk başlangıç sınavı')}${tile('analiz', 'analiz', 'Pozisyon analizi', 'Kur, çözümle, oyna')}${tile('gelisim', 'gelisim', 'Gelişim', w.length ? 'En zayıf: ' + esc(AREAS[w[0][0]][0]) : 'Grafik ve raporlar')}</div></div></div>
${w.length ? `<h2>${AYAR.hey('Bunları çalışmalısın')}</h2><div class="cards">${w.map(([a, s]) => `<div class="card"><h3>${esc(AREAS[a][0])}</h3><p>Doğruluk ${pct(s.acc)} · ${s.avg != null && a !== 'pip' && a !== 'kuram' ? 'ortalama kayıp ' + mE(s.avg) + ' mEMG' : s.n + ' cevap'}</p><div class="row"><button class="btn sm pri" data-rev="${a}">Tekrar seti</button><a class="btn sm" href="#ders-${AREAS[a][1]}">Dersi aç</a></div></div>`).join('')}</div>` : ''}
<h2>Dersler</h2><ol class="prog">${LESSONS.map(lessonLi).join('')}</ol>
<p class="small muted">Küp ve hamle sorularının cevapları GNU Backgammon motoruyla hesaplandı.</p></section>`;
  BG.roll($('#hdice'), [6, 4], true);
  bindRev(); bindDaily();
}
const lessonLi = l => `<li class="${S.done[l.id] ? 'ok' : ''}"><a href="#ders-${l.id}"><span class="no">${l.no}</span><span><b>${esc(l.t)}</b><small>${esc(l.s)}</small></span></a></li>`;
function lessons() {
  main().innerHTML = `<section class="wrap">${tabs('dersler')}<h1>Dersler</h1><p class="lead">Sıra Magriel, Robertie, Woolsey ve Trice'ın kitaplarındaki ilerleyişe dayanır: önce dil ve kurallar, sonra açılış ve oyun planları, ardından pip sayma ve küp; en sonda maç skoru.</p><ol class="prog">${LESSONS.map(lessonLi).join('')}</ol></section>`;
}
function vids(k) { const v = VIDEOS[k]; return v ? `<h3>Videolar</h3><ul class="vids">${v.map(x => `<li><a href="${x.u}" target="_blank" rel="noopener">${esc(x.t)}</a></li>`).join('')}</ul><p class="muted small">Bağlantılar ve başlıklar arama sonuçlarından eşleştirildi; içerik sahiplerine aittir.</p>` : ''; }
function lesson(id) {
  const l = LESSONS.find(x => x.id === id); if (!l) return home();
  const i = LESSONS.indexOf(l), nx = LESSONS[i + 1];
  let body = l.html || '';
  if (l.terms) body += `<div class="terms">${TERMS.map((t, k) => `<article class="term"><h3>${esc(t.t)}</h3><p>${esc(t.d)}</p>${t.b ? BG.render(t.b, Object.assign({ label: t.t, lite: true }, t.o || {})) : ''}${t.cube ? `<div class="cubestage" id="cs${k}"></div><button class="btn sm" data-cube="cs${k}">Küpü çevir</button>` : ''}</article>`).join('')}</div>`;
  if (l.plans) body += l.plans.map(p => `<article class="plan"><h3>${esc(p.h)}</h3><div class="plan-in">${BG.render(p.b, Object.assign({ label: p.h, lite: true }, p.o || {}))}<div>${p.x}</div></div></article>`).join('') + l.concepts +
    `<h3>Temaya göre motor pozisyonları</h3><div class="row wrapr">${Object.keys(THEME).map(t => `<a class="btn sm" href="#sinav-hamle-${t}">${THEME[t]} (${D.chequer.filter(c => c.theme === t).length})</a>`).join('')}</div>`;
  if (l.opening) body = BG.render(BG.START, { label: 'Başlangıç pozisyonu', lab: [{ p: 24, t: 'Arka taşlar' }, { p: 13, t: 'Midpoint' }] }) + body + openingTable() + replyPart();
  if (l.cube) body += `<h3>Canlı örnek: gammonlu take point hesabı</h3>${cubeExample()}`;
  if (l.race) body += raceCalc();
  if (l.match) body += metTables();
  main().innerHTML = `<section class="wrap lesson"><p class="crumb"><a href="#dersler">Dersler</a> · ${l.no}</p><h1>${esc(l.t)}</h1><p class="lead">${esc(l.s)}</p>${body}${vids(l.id)}
<div class="row end"><button class="btn pri" id="ldone">${S.done[l.id] ? 'Tamamlandı ✓' : 'Dersi tamamladım'}</button>${quizFor(l.id)}${nx ? `<a class="btn" href="#ders-${nx.id}">Sonraki: ${esc(nx.t)}</a>` : ''}</div></section>`;
  $('#ldone').onclick = () => { S.done[l.id] = 1; save(); $('#ldone').textContent = 'Tamamlandı ✓'; };
  document.querySelectorAll('[data-cube]').forEach(b => { let v = 1; b.onclick = () => { v = v * 2 > 32 ? 2 : v * 2; BG.turnCube(document.getElementById(b.dataset.cube), v); }; BG.turnCube(document.getElementById(b.dataset.cube), 64); });
  if (l.race) bindRace(); if (l.opening) bindReply();
}
function quizFor(id) { const m = { terim: 'kuram', kural: 'kuram', acilis: 'acilis', strateji: 'hamle', pip: 'pip', kup: 'kup-para', yaris: 'yaris', mac: 'kup-mac', calisma: 'tani' }[id]; return m ? `<a class="btn" href="#sinav-${m}">Sınava geç</a>` : ''; }
function openingTable() {
  return `<div class="scroll"><table><thead><tr><th class="name">Atış</th><th>1. hamle</th><th>2. hamle (fark)</th><th>3. hamle (fark)</th></tr></thead><tbody>${D.opening.map(o => { const b = o.h[0].eq; return `<tr><td class="name"><b>${o.d[0]}${o.d[1]}</b></td>${o.h.slice(0, 3).map((h, i) => `<td>${esc(h.m)}${i ? ` <small class="${b - h.eq < .02 ? 'pos' : 'neg'}">(−${(b - h.eq).toFixed(3).replace('.', ',')})</small>` : ''}</td>`).join('')}</tr>`; }).join('')}</tbody></table></div><p class="muted small">Yeşil: en iyi hamleye 0,02'den yakın, pratikte eşdeğer. GNU Backgammon 3-ply (standart hamle filtresiyle: açık farkla geride kalan adaylar daha sığ derinlikte değerlendirilir), küp ortada, para oyunu; rollout değildir.</p>`;
}
/* rakibin açılışına cevaplar */
const RD = () => window.BG_REPLY || [];
function replyPart() {
  return RD().length ? `<h3>Rakibin açılışına cevap</h3><p>Rakip açılışını motorun ilk tercihiyle oynadı, sıra sende. Açılışı seç; 21 atışın her biri için en iyi cevabı gör. <b>Önce kırmaya bak</b>, ama her kırma doğru değil: kırmanın ilk beş aday arasında olduğu 147 durumun 82'sinde en iyi hamle o. Kırma yoksa hane yapmayı ve arka taşları harekete geçirmeyi düşün.</p>
<div class="row"><label>Rakibin açılışı <select id="rps">${RD().map((o, i) => `<option value="${i}">${o.d.join('-')}: ${esc(o.m)}</option>`).join('')}</select></label><a class="btn sm" id="rpq">Bu açılışa cevap sınavı</a></div><div id="rpt"></div>` : '';
}
function bindReply() {
  const s = $('#rps'); if (!s) return;
  const show = () => {
    const o = RD()[+s.value]; $('#rpq').href = '#sinav-cevap-' + o.d.join('');
    $('#rpt').innerHTML = `${BG.render([o.b, BG.START[1]], { label: `Rakip ${o.d.join('-')} oynadıktan sonra`, lite: true })}<div class="scroll"><table><thead><tr><th class="name">Atışın</th><th>En iyi cevap</th><th>2. hamle (fark)</th></tr></thead><tbody>${o.q.map(q => { const d = q.h[1] ? q.h[0].eq - q.h[1].eq : 0; return `<tr><td class="name"><b>${q.d.join('')}</b></td><td>${esc(q.h[0].m)}</td><td>${q.h[1] ? `${esc(q.h[1].m)} <small class="${d < .02 ? 'pos' : 'neg'}">(−${d.toFixed(3).replace('.', ',')})</small>` : '—'}</td></tr>`; }).join('')}</tbody></table></div><p class="muted small">Yeşil: farkı 0,02'den küçük, pratikte eşdeğer. GNU Backgammon, küp ortada, para oyunu; yakın hamleler 3-ply, açık farkla belli olanlar daha sığ hesaplandı.</p>`;
  };
  s.onchange = show; show();
}
function cubeExample() {
  const x = D.cubeMoney.filter(c => c.act === 'D' && c.p[3] > 0.12)[0] || D.cubeMoney[0];
  const g = gammonTP(x.p);
  return `<div class="plan-in">${BG.render(x.b, { label: 'Gammonlu pozisyon' })}<div>
<p>Motor bu pozisyonda sırası gelen için: kazanma ${pct(x.p[0])}, gammon kazanma ${pct(x.p[1])}; rakip için gammon kazanma ${pct(x.p[3])}.</p>
<p>Rakibin (taker) bakışıyla: W = ${g.Wt.toFixed(2).replace('.', ',')}, L = ${g.Lt.toFixed(2).replace('.', ',')}. Ölü küp take point = (L − 0,5)/(W + L) = <b>${pct(g.dead)}</b>; tam canlı küp = <b>${pct(g.live)}</b>. Rakibin kazanma şansı ${pct(g.takerWin)}.</p>
<p>Motorun kararı: <b>${esc(x.txt)}</b> (No double ${eqf(x.nd)}, Double/Take ${eqf(x.dt)}, Double/Pass ${eqf(x.dp)}).</p></div></div>`;
}
function raceCalc() {
  return `<h3>Hesap makinesi: yarış pozisyonunda dört yöntem</h3><p class="muted">Motorun değerlendirdiği bir yarış pozisyonu seç; formüllerin kararlarını motorla karşılaştır.</p>
<div class="row"><button class="btn sm" id="rnext">Yeni pozisyon</button></div><div id="rcalc"></div>`;
}
function bindRace() {
  const show = () => { const x = D.race[Math.floor(Math.random() * D.race.length)]; $('#rcalc').innerHTML = raceReveal(x, true); };
  $('#rnext').onclick = show; show();
}
function raceReveal(x, withBoard) {
  const r = raceRules(x.b), eng = engineVerdict(x);
  return `${withBoard ? BG.render(x.b, { label: 'Yarış pozisyonu' }) : ''}<p>Pip: sen <b>${r.pm}</b> · rakip <b>${r.po}</b> (sıra sende)</p>
<div class="scroll"><table class="stack"><thead><tr><th>Yöntem</th><th>Hesap</th><th>Double?</th><th>Take?</th></tr></thead><tbody>
${r.rules.map(q => `<tr><td><b>${q.n}</b></td><td>${esc(q.calc)}</td><td>${q.info ? '—' : yn(q.d, eng.dbl)}</td><td>${q.info ? '—' : yn(q.t, eng.take)}</td></tr>`).join('')}
<tr><td><b>GNU Backgammon</b></td><td>${esc(x.txt)}</td><td>${eng.dbl ? 'Evet' : 'Hayır'}</td><td>${eng.take ? 'Take' : 'Pass'}</td></tr></tbody></table></div>`;
}
const yn = (v, ref) => `<span class="${v === ref ? 'pos' : 'neg'}">${v ? 'Evet' : 'Hayır'}${v === ref ? ' ✓' : ' ✗'}</span>`;
function engineVerdict(x) { return { dbl: x.act === 'D', take: x.take }; }
function metTables() {
  const N = 9, rng = [...Array(N).keys()].map(i => i + 1);
  const met = `<h3>Maç eşdeğer tablosu (Kazaross-XG2, Crawford öncesi)</h3><p class="muted small">Satır: senin away sayın; sütun: rakibin. Değer: maçı kazanma şansın.</p><div class="scroll"><table class="met"><thead><tr><th class="name">sen \\ rakip</th>${rng.map(b => `<th>${b}a</th>`).join('')}</tr></thead><tbody>${rng.map(a => `<tr><td class="name"><b>${a}a</b></td>${rng.map(b => `<td style="--v:${M(a, b)}">${(M(a, b) * 100).toFixed(0)}</td>`).join('')}</tr>`).join('')}
<tr><td class="name"><b>Post-Crawford</b></td>${rng.map(b => `<td>${b === 1 ? '—' : (M(1, b, true) * 100).toFixed(0)}</td>`).join('')}</tr></tbody></table></div>
<p class="muted small">Son satır: sen 1-away (post-Crawford), rakip b-away iken senin maç şansın.</p>`;
  const rr = [...Array(N - 1).keys()].map(i => i + 2);
  const tp = `<h3>Skora göre take point (ölü küp, gammonsuz, ilk double)</h3><p class="muted small">Satır: take eden (taker) kaç away; sütun: double eden kaç away. Para oyununda karşılığı %25.</p><div class="scroll"><table class="met"><thead><tr><th class="name">taker \\ doubler</th>${rr.map(b => `<th>${b}a</th>`).join('')}</tr></thead><tbody>${rr.map(a => `<tr><td class="name"><b>${a}a</b></td>${rr.map(b => { const t = takePoint(a, b); return `<td style="--v:${1 - t * 2}">${(t * 100).toFixed(0)}</td>`; }).join('')}</tr>`).join('')}
<tr><td class="name"><b>1a post-Cr.</b></td>${rr.map(b => `<td>${(takePoint(1, b, true) * 100).toFixed(0)}</td>`).join('')}</tr></tbody></table></div>`;
  return met + tp;
}
const QGROUP = { 'Küp kararları': ['kup-para', 'kup-mac', 'yaris', 'hizli'], 'Hamle': ['hamle', 'acilis', 'cevap', 'toplama'], 'Genel': ['tani', 'pip', 'kuram', 'kendi'] };
function quizzes() {
  const one = k => { const q = QUIZ[k]; return `<div class="qzw"><a class="qz" href="#sinav-${k}"><span><b>${esc(q.t)}</b><small>${esc(q.s)}</small></span>${icon(ICON.ok)}</a>${q.alt ? `<a class="alt" href="#sinav-${q.alt[0]}">Daha zoru: ${q.alt[1]}</a>` : ''}</div>`; };
  main().innerHTML = `<section class="wrap">${tabs('sinavlar')}<h1>Sınavlar</h1><p class="lead">Her cevap kaydedilir; yanlışlar tekrar setine girer.</p>${Object.entries(QGROUP).map(([g, l]) => `<h2>${g}</h2><div class="qzs">${l.map(one).join('')}</div>`).join('')}
<h2>Hamle sınavı: temaya göre</h2><div class="row wrapr">${Object.keys(THEME).map(t => `<a class="btn sm" href="#sinav-hamle-${t}">${THEME[t]}</a>`).join('')}</div></section>`;
}
/* ---------- yedek ---------- */
const localData = () => ({ att: S.att, box: S.box, done: S.done, own: OWN, hist: OYUN.history() });
// telefonda paylaşım menüsü (Dosyalar, AirDrop, e-posta); desteklenmiyorsa indirme. Kullanıcıya gösterilecek sonucu döndürür
APP.giveFile = async (file, what) => {
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return `${what} paylaşıldı: ${file.name}`; } catch (e) { if (e && e.name === 'AbortError') return `${what} alınmadı.`; }
  }
  const u = URL.createObjectURL(file), a = document.createElement('a'); a.href = u; a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
  return `${what} indirildi: ${file.name}`;
};
function bindBackup() {
  const say = t => { $('#bkm').textContent = t; };
  $('#bks').onclick = async () => {
    const d = new Date(), p = n => String(n).padStart(2, '0'), name = `bg-akademi-yedek-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}.json`;
    say(await APP.giveFile(new File([YEDEK.pack({ ...localData(), ayar: AYAR.kayitli() ? AYAR.get() : undefined }, Date.now())], name, { type: 'application/json' }), 'Yedek'));
  };
  $('#bkl').onclick = () => $('#bkf').click();
  $('#bkf').onchange = async () => {
    const f = $('#bkf').files[0]; if (!f) return;
    $('#bkf').value = '';
    let d = null; try { d = f.size > 2e7 ? null : YEDEK.parse(await f.text(), { areas: AREAS, themes: THEME, acts: ACT, lessons: LESSONS.map(l => l.id) }); } catch (e) { }
    if (!d) return say('Bu dosya bir akademi yedeği değil ya da bozuk. Kayıtların değişmedi.');
    if (d.newer) return say('Bu yedek uygulamanın daha yeni bir sürümünden. Önce uygulamayı kapatıp açarak güncelle.');
    const { data, added } = YEDEK.merge(localData(), d), old = [KEY, OWNKEY].map(k => [k, localStorage.getItem(k)]), s = { ...S, att: data.att, box: data.box, done: data.done };
    try { localStorage.setItem(KEY, JSON.stringify(s)); localStorage.setItem(OWNKEY, JSON.stringify(data.own)); OYUN.setHistory(data.hist); }
    catch (e) { old.forEach(([k, v]) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (x) { } }); return say('Yedek kaydedilemedi: tarayıcının depolama alanı dolu ya da kapalı. Kayıtların değişmedi.'); }
    const ayar = d.ayar && !AYAR.kayitli(); if (ayar) AYAR.yukle(d.ayar); // bu cihazda ayar yapılmışsa ona dokunulmaz
    S = s; OWN = data.own; ITEMS = allItems(); BYID = {}; ITEMS.forEach(x => BYID[x.id] = x);
    const l = [[added.att, 'cevap'], [added.done, 'ders'], [added.own, 'soru'], [added.hist, 'maç']].filter(x => x[0]).map(x => x.join(' ')); if (ayar) l.push('ayarlar');
    if (location.hash === '#gelisim') progress(l.length ? 'Yedek yüklendi. Eklenen: ' + l.join(', ') + '.' : 'Yedekteki kayıtların hepsi bu cihazda zaten var.');
  };
}
function progress(msg) {
  const st = areaStats(), w = weakAreas();
  const wrong = S.att.filter(a => !a.ok).slice(-30).reverse();
  main().innerHTML = `<section class="wrap"><h1>${AYAR.hey('İşte gelişimin')}</h1>
<p class="lead">${S.att.length ? `Toplam ${S.att.length} cevap. Kayıplar karar başına normalize equity'nin bin katı (mEMG) olarak gösterilir.` : 'Henüz cevap yok. Başlangıç değerlendirmesiyle başla.'}</p>
${S.att.length ? '' : '<a class="btn pri" href="#sinav-tani">Başlangıç değerlendirmesi</a>'}
<div class="bars">${Object.entries(AREAS).filter(([a]) => st[a].n).map(([a, [n]]) => { const s = st[a]; return `<div class="bar"><span class="bl">${esc(n)}</span><span class="bt"><i style="width:${(s.acc * 100).toFixed(0)}%" class="${s.acc < .6 ? 'lo' : s.acc < .8 ? 'mid' : 'hi'}"></i></span><span class="bv">${pct(s.acc)} · ${s.n}${a !== 'pip' && a !== 'kuram' ? ' · ' + mE(s.avg) + ' mEMG' : ''}</span></div>`; }).join('')}</div>
${w.length ? `<h2>Öncelikli gelişim alanları</h2><div class="cards">${w.slice(0, 4).map(([a, s]) => `<div class="card"><h3>${esc(AREAS[a][0])}</h3><p>Son 10 cevapta doğruluk ${pct(s.last)}.</p><div class="row"><button class="btn sm pri" data-rev="${a}">Tekrar seti</button><a class="btn sm" href="#ders-${AREAS[a][1]}">Dersi aç</a></div></div>`).join('')}</div>` : (S.att.length ? '<p class="muted">Gelişim alanı çıkarmak için bir alanda en az 3 cevap gerekir.</p>' : '')}
${S.att.length ? `<div class="row"><button class="btn pri" data-rev="mix">Karışık tekrar seti (yanlışlar önce)</button></div>` : ''}
${GELISIM.html(OYUN.history())}${GELISIM.report(OYUN.history(), AREAS)}
${wrong.length ? `<h2>Hata kaydı</h2><ul class="errs">${wrong.map(r => `<li><span>${esc(AREAS[r.a]?.[0] || r.a)}</span><span>${r.l ? mE(r.l) + ' mEMG' : ''}</span><button class="btn sm" data-one="${r.id}">Yeniden çöz</button></li>`).join('')}</ul>` : ''}
${S.att.length ? '<p class="small"><button class="btn sm ghost" id="reset">Kayıtları sıfırla</button></p>' : ''}
<div class="card"><h2 style="margin-top:0">Yedek ve taşıma</h2><p>Cevapların, biten derslerin, kendi soruların, maç sonuçların ve ayarların bu cihazda saklanır. Başka cihaza taşımak için burada yedek al, dosyayı o cihaza gönder ve orada yükle. Yükleme mevcut kayıtları silmez, birleştirir. Yarım kalan maç yedeğe girmez.</p>
<div class="row"><button class="btn pri" id="bks">Yedek al</button><button class="btn" id="bkl">Yedek yükle</button><input type="file" id="bkf" accept=".json,application/json" aria-label="Yedek dosyası" hidden></div><p class="small" id="bkm" role="status">${esc(msg || '')}</p></div></section>`;
  bindRev(); bindBackup(); GELISIM.mount(OYUN.history());
  document.querySelectorAll('[data-one]').forEach(b => b.onclick = () => startQuiz('Yeniden çöz', [b.dataset.one], '#gelisim'));
  const r = $('#reset'); if (r) r.onclick = () => { r.outerHTML = '<span>Emin misin? <button class="btn sm" id="r2">Evet, sıfırla</button></span>'; $('#r2').onclick = () => { S = { att: [], box: {}, done: {} }; save(); progress(); }; };
}
function bindRev() {
  document.querySelectorAll('[data-rev]').forEach(b => b.onclick = () => {
    const a = b.dataset.rev, wrongIds = [...new Set(S.att.filter(x => !x.ok && (a === 'mix' || x.a === a)).map(x => x.id).reverse())].filter(id => (S.box[id] || 0) < 2);
    const more = a === 'mix' ? [] : pick(x => x.areas.includes(a), 10);
    const ids = [...new Set(wrongIds.concat(more))].slice(0, 10);
    if (!ids.length) return;
    startQuiz('Tekrar seti: ' + (a === 'mix' ? 'karışık' : AREAS[a][0]), ids, '#gelisim');
  });
}
const FILES = ['index.html', 'ayar.js', 'board.js', 'content.js', 'engine.js', 'analiz.js', 'oyun-kural.js', 'oyun.js', 'yedek.js', 'calisma.js', 'gelisim.js', 'mac.js', 'cevap.js', 'neden.js', 'toplama.js', 'app.js', 'data.js', 'engine-bin.js', 'sw.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'BENIOKU.txt', 'engine-src/glue.c', 'engine-src/shim/glib.h', 'engine-src/shim/config.h'];
async function bindDownload() {
  const b = $('#dl'); if (!b) return;
  let dl = null; try { dl = window.claude && window.claude.use ? await window.claude.use('downloads') : null; } catch (e) { }
  if (!dl) { $('#dls').textContent = 'Bu görünümden indirme yapılamıyor; zip dosyası sohbette paylaşıldı.'; return; }
  b.hidden = false;
  b.onclick = async () => {
    b.disabled = true; $('#dls').textContent = 'Dosyalar hazırlanıyor…';
    try {
      if (!window.JSZip) await new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
      const z = new JSZip(), f = z.folder('backgammon-akademi');
      for (const n of FILES) { const r = await fetch(n); if (!r.ok) throw new Error(n); f.file(n, await r.arrayBuffer()); }
      const blob = await z.generateAsync({ type: 'blob', compression: 'DEFLATE' });
      await dl.save({ filename: 'backgammon-akademi.zip', data: blob });
      $('#dls').textContent = 'İndirildi.';
    } catch (e) { $('#dls').textContent = e && e.code === 'declined' ? 'İndirme iptal edildi.' : 'İndirme yapılamadı.'; }
    b.disabled = false;
  };
}
function sources() {
  main().innerHTML = `<section class="wrap">${tabs('kaynak')}<h1>Kaynaklar</h1><p class="lead">Müfredat ve formüllerin dayandığı kitaplar, makaleler ve motor.</p><ul class="src">${BOOKS.map(b => `<li><b>${esc(b[0])}</b> · ${b[3] ? `<a href="${b[3]}" target="_blank" rel="noopener">${esc(b[1])}</a>` : esc(b[1])}<br><span class="muted">${esc(b[2])}</span></li>`).join('')}</ul>
<h2>Motor ve doğruluk</h2><p>${esc(D.meta.note)} Küp kararları GNU Backgammon'ın cubeful 3-ply değerlendirmesi (Jacoby ve beaver kapalı), maç skoru soruları Kazaross-XG2 tablosuyla hesaplandı. Seçilen pozisyonlarda doğru ile yanlış karar arasındaki fark en az 0,025 (yarışta 0,015) equity olacak şekilde filtrelendi; yine de 3-ply bir değerlendirmedir, rollout değildir.</p>
<h2>İndir ve internetsiz kullan</h2><p>Uygulamanın tamamı (dersler, sınavlar, motora karşı oyun, gelişim kaydı ve GNU Backgammon analiz motoru) tek bir zip dosyası olarak indirilebilir. Bilgisayarda zip'i açıp <b>index.html</b> dosyasını açman yeterli; internet gerekmez. Telefona uygulama olarak kurmak için klasörün HTTPS ile yayınlanması gerekir (ör. kendi web alanın). İnternetsiz sürümde YouTube bağlantıları, fotoğraftan tanıma ve Claude'a soru sorma çalışmaz; gelişim kaydı tarayıcıya ayrı tutulur.</p><div class="row"><button class="btn pri" id="dl" hidden>Uygulamayı indir (zip)</button><span class="small muted" id="dls"></span></div>
<h2>Lisans</h2><p class="small">Analiz motoru GNU Backgammon 1.07'nin değerlendirme çekirdeğidir (GPLv3, © GNU Backgammon yazarları); sinir ağı ağırlıkları ve bir taraflı toplama veritabanı aynı dağıtımdandır. İki taraflı toplama veritabanı boyutu nedeniyle eklenmedi; çok az taşlı toplama pozisyonlarında masaüstü gnubg ile küçük farklar olabilir.</p>
<h2>Tüm videolar</h2>${Object.keys(VIDEOS).map(k => `<h3>${esc((LESSONS.find(l => l.id === k) || { t: k }).t)}</h3><ul class="vids">${VIDEOS[k].map(x => `<li><a href="${x.u}" target="_blank" rel="noopener">${esc(x.t)}</a></li>`).join('')}</ul>`).join('')}</section>`;
  bindDownload();
}

/* ---------- soru adımları ---------- */
function shell(item, inner) {
  return `<section class="wrap quiz"><div class="qhead"><span>${esc(Q.name)}</span><span>${Q.i + 1} / ${Q.ids.length}</span></div><div class="qbar"><i style="width:${(Q.i / Q.ids.length * 100).toFixed(0)}%"></i></div>${inner}</section>`;
}
function step() {
  if (Q.i >= Q.ids.length) return finish();
  const it = BYID[Q.ids[Q.i]]; if (!it) { Q.i++; return step(); }
  ({ cube: cubeQ, move: moveQ, open: moveQ, reply: moveQ, theory: theoryQ, pip: pipQ })[it.k](it);
}
function next(ok, loss, area, it, extra) { Q.res.push({ ok, loss, area, id: it.id, extra }); }
function nextBtn() { return `<div class="row end"><button class="btn pri" id="nx">${Q.i + 1 < Q.ids.length ? 'Sonraki' : 'Sonucu gör'}</button></div>`; }
function bindNext() { $('#nx').onclick = () => { Q.i++; step(); }; $('#nx').focus({ preventScroll: true }); }
function finish() {
  const n = Q.res.length, ok = Q.res.filter(r => r.ok).length, eqr = Q.res.filter(r => r.area !== 'pip' && r.area !== 'kuram'), avg = eqr.length ? eqr.reduce((a, r) => a + r.loss, 0) / eqr.length : null;
  const byA = {}; Q.res.forEach(r => { (byA[r.area] = byA[r.area] || [0, 0])[0]++; byA[r.area][1] += r.ok; });
  main().innerHTML = `<section class="wrap"><h1>${AYAR.hey('İşte sonucun')}</h1><div class="stats big"><div><b>${ok}/${n}</b><span>doğru karar</span></div>${avg != null ? `<div><b>${mE(avg)}</b><span>mEMG / karar</span></div>` : ''}</div>
<div class="bars">${Object.entries(byA).map(([a, [t, o]]) => `<div class="bar"><span class="bl">${esc(AREAS[a]?.[0] || a)}</span><span class="bt"><i style="width:${(o / t * 100).toFixed(0)}%" class="${o / t < .6 ? 'lo' : o / t < .8 ? 'mid' : 'hi'}"></i></span><span class="bv">${o}/${t}</span></div>`).join('')}</div>
${Q.daily ? '<p>Bugünkü setin bitti. Yanlış bildiklerin yarın, doğru bildiklerin giderek uzayan aralıklarla yeniden gelir.</p>' : ''}
<div class="row"><a class="btn pri" href="#gelisim">Gelişim alanlarını gör</a><a class="btn" href="${Q.back}">Geri dön</a></div></section>`;
}
const cubeOf = x => x.cube || { v: 1, owner: -1 };
const cubeTxt = x => { const c = cubeOf(x); return c.owner === -1 ? 'küp ortada' : `küp ${c.v}, ${c.owner === 1 ? 'sende' : 'rakipte'}`; };
const cubeLook = x => { const c = cubeOf(x); return { v: c.v === 1 && c.owner === -1 ? 64 : c.v, pos: c.owner === 1 ? 'me' : c.owner === 0 ? 'opp' : 'mid' }; };
function scoreLine(x) {
  if (!x.score) return `Para oyunu · ${cubeTxt(x)} · Jacoby yok`;
  const s = x.score; return `${s.len || 7} puanlık maç · sen <b>${s.me}-away</b>, rakip <b>${s.opp}-away</b>${s.craw ? ' (Crawford oyunu)' : s.post ? ' (post-Crawford)' : ''} · ${cubeTxt(x)}`;
}
function cubeQ(it) {
  const x = it.x, race = it.race;
  main().innerHTML = shell(it, `<p class="ctx">${scoreLine(x)}${race ? ' · temas yok' : ''} · tema: ${THEME[x.theme] || x.theme}</p>
<div class="qboard">${BG.render(x.b, { cube: cubeLook(x), label: 'Küp kararı pozisyonu' })}</div>
<div class="pipline"><button class="btn sm ghost" id="pipb">Pip sayısını göster</button><span id="pipv"></span></div>
<div class="ask" id="a1"><p><b>1.</b> Sıra sende, zar atmadan önce; ${cubeTxt(x)}. Kararın?</p><div class="opts">${['ND', 'D', 'TG'].map(k => `<button class="opt" data-a="${k}">${ACT[k]}</button>`).join('')}</div></div>
<div class="ask" id="a2" hidden><p><b>2.</b> Şimdi rakibin yerindesin: double gelirse?</p><div class="opts"><button class="opt" data-t="1">Take</button><button class="opt" data-t="0">Pass</button></div></div><div id="rev"></div>`);
  if (Q.sec) countdown(Q.sec, () => { document.querySelectorAll('[data-a],[data-t]').forEach(z => z.disabled = true); $('#a2').hidden = false; revealCube(it, a1, null); });
  $('#pipb').onclick = () => { $('#pipv').textContent = `Sen ${x.pip[0]} · rakip ${x.pip[1]}`; $('#pipb').remove(); };
  let a1;
  document.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { a1 = b.dataset.a; document.querySelectorAll('[data-a]').forEach(z => z.disabled = true); b.classList.add('sel'); $('#a2').hidden = false; });
  document.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { document.querySelectorAll('[data-t]').forEach(z => z.disabled = true); b.classList.add('sel'); revealCube(it, a1, b.dataset.t === '1'); });
}
// süreli çalışma: süre soru ekrandayken işler, cevap verilince ya da sayfadan çıkılınca durur
let tick = 0;
function countdown(sec, end) {
  clearInterval(tick); const t0 = performance.now(), e = document.createElement('div'); e.className = 'qtime'; e.setAttribute('role', 'timer');
  e.innerHTML = '<b></b><span class="bt"><i class="hi"></i></span>'; $('.qbar').after(e);
  const draw = () => {
    if (!e.isConnected) return clearInterval(tick);
    const left = sec - (performance.now() - t0) / 1000; e.firstChild.textContent = Math.max(0, Math.ceil(left)) + ' sn'; const i = e.querySelector('i'); i.style.width = Math.max(0, left / sec * 100) + '%'; i.className = left < 5 ? 'lo' : 'hi';
    if (left <= 0) { clearInterval(tick); end(); }
  };
  draw(); tick = setInterval(draw, 200);
}
// a1 ya da take boşsa süre dolmuştur: o karar yanlış sayılır, kaybı yanlış seçeneğinki kadardır
function revealCube(it, a1, take) {
  clearInterval(tick);
  const x = it.x, dbl = Math.min(x.dt, x.dp), opt = Math.max(x.nd, dbl);
  const chosen = a1 === 'D' ? dbl : x.nd, l1 = a1 ? Math.max(0, opt - chosen) : Math.abs(x.nd - dbl);
  const ok1 = !a1 ? false : a1 === 'D' ? x.act === 'D' : x.act !== 'D';
  const note1 = ok1 && a1 !== 'D' && a1 !== x.act ? ` Doğru aksiyon (double yok), ama gerekçe ${x.act === 'TG' ? 'too good: gammon için oynamaya devam' : 'henüz double için erken'}.` : '';
  const ok2 = take === x.take, l2 = ok2 ? 0 : Math.abs(x.dp - x.dt);
  const [ad, at] = it.areas;
  record(it.id, ad, ok1, l1); record(it.id, at, ok2, l2); bump(it.id, ok1 && ok2);
  next(ok1, l1, ad, it); next(ok2, l2, at, it);
  document.querySelectorAll('[data-a]').forEach(b => { if (b.dataset.a === x.act) b.classList.add('right'); });
  document.querySelectorAll('[data-t]').forEach(b => { if ((b.dataset.t === '1') === x.take) b.classList.add('right'); });
  let extra = '';
  if (x.kind === 'match') {
    const s = x.score, tp = takePoint(s.opp, s.me, s.post, cubeOf(x).v), mc = x.moneyCmp || null;
    extra = mc ? `<p>Bu skorda rakibin ölü küp, gammonsuz take point'i <b>${pct(tp)}</b> (para: %25). Rakibin bu pozisyondaki kazanma şansı ${pct(1 - x.p[0])}; gammonlar ve küp sahipliği motor kararında hesaba katıldı.</p>
<p>Aynı pozisyon para oyununda: <b>${ACT[mc.act]} / ${mc.take ? 'Take' : 'Pass'}</b> (ND ${eqf(mc.nd)}, D/T ${eqf(mc.dt)}). ${mc.act !== x.act || mc.take !== x.take ? '<b>Skor kararı değiştiriyor.</b>' : 'Skor kararı değiştirmiyor.'}</p>` : `<p>Bu skorda rakibin ölü küp, gammonsuz take point'i <b>${pct(tp)}</b> (para: %25). Rakibin kazanma şansı ${pct(1 - x.p[0])}.</p>`;
  } else if (x.exact) {
    extra = `<p>Kazanma şansın ${pct(x.p[0])}, rakibin ${pct(1 - x.p[0])}. Gammon olmayan bir oyunda take için kabaca %25 gerekir; küpü alan onu sonra kullanabiliyorsa biraz daha azı yeter.</p>`;
  } else if (!it.race) {
    const g = gammonTP(x.p);
    extra = `<p>Rakibin kazanma şansı ${pct(g.takerWin)}. Gammonlu take point: ölü küp ${pct(g.dead)}, tam canlı küp ${pct(g.live)} (W = ${g.Wt.toFixed(2).replace('.', ',')}, L = ${g.Lt.toFixed(2).replace('.', ',')}).</p>`;
  } else extra = raceReveal(x, false);
  $('#rev').innerHTML = `<div class="reveal ${ok1 && ok2 ? 'good' : 'bad'}">
<h3>Motor: ${esc(x.txt)}</h3>
<p>${ok1 ? '✓' : '✗'} Double kararın: ${a1 ? ACT[a1] : 'süre doldu'}${l1 ? ` (kayıp ${mE(l1)} mEMG)` : ''}.${note1} ${ok2 ? '✓' : '✗'} Take kararın: ${take == null ? 'süre doldu' : take ? 'Take' : 'Pass'}${l2 ? ` (kayıp ${mE(l2)} mEMG)` : ''}.</p>
<div class="scroll"><table><thead><tr><th class="name">Seçenek</th><th>Equity</th><th>Fark</th></tr></thead><tbody>
<tr><td class="name">No double</td><td>${eqf(x.nd)}</td><td>${eqf(x.nd - opt)}</td></tr><tr><td class="name">Double / Take</td><td>${eqf(x.dt)}</td><td>${eqf(x.dt - opt)}</td></tr><tr><td class="name">Double / Pass</td><td>${eqf(x.dp)}</td><td>${eqf(x.dp - opt)}</td></tr></tbody></table></div>
<p class="small muted">Sırası gelen için olasılıklar: kazanma ${pct(x.p[0])}, gammon ${pct(x.p[1])}, backgammon ${pct(x.p[2])}; kayıpta gammon ${pct(x.p[3])}. ${x.kind === 'match' ? 'Equity normalize maç equity\'sidir (EMG).' : ''} ${x.exact ? EXACT : `GNU Backgammon ${x.ply != null ? x.ply : 3}-ply.`}</p>${extra}</div>${nextBtn()}`;
  bindNext();
}
const EXACT = 'Kesin hesap: iki tarafın bütün atışları ve küp seçenekleri oyun sonuna kadar hesaplandı.';
function moveQ(it) {
  const x = it.x, open = it.k === 'open', near = open || it.k === 'reply', dice = open ? x.d : x.dice, b = open ? BG.START : x.b;
  const cand = (open ? x.h.slice(0, 4) : x.h).map((h, i) => ({ ...h, i }));
  const opts = shuffle(cand), look = it.own ? { cube: cubeLook(x) } : {};
  main().innerHTML = shell(it, `<p class="ctx">${open ? 'Açılış · ' : x.op ? `Rakip ${x.op.d.join('-')} ile açtı: <b>${esc(x.op.m)}</b><br>` : ''}Atışın: <b>${dice[0]}-${dice[1]}</b>${open ? '' : ' · tema: ' + (THEME[x.theme] || x.theme) + ` · pip: sen ${x.pip[0]}, rakip ${x.pip[1]}`}${it.own ? '<br>' + scoreLine(x) : ''}</p>
<div class="qboard"><div id="bd">${BG.render(b, { label: 'Hamle pozisyonu', ...look })}</div><div class="dice onb" id="qd"></div></div>
<div class="ask"><p>En iyi hamleyi seç:</p><div class="opts col">${opts.map(o => `<button class="opt" data-m="${o.i}">${esc(o.m)}</button>`).join('')}</div></div><div id="rev"></div>`);
  BG.roll($('#qd'), dice);
  document.querySelectorAll('[data-m]').forEach(bt => bt.onclick = async () => {
    document.querySelectorAll('[data-m]').forEach(z => z.disabled = true);
    const c = cand[+bt.dataset.m], best = cand[0], loss = Math.max(0, best.eq - c.eq), ok = loss < (near ? 0.02 : 0.005);
    bt.classList.add('sel'); document.querySelector(`[data-m="0"]`).classList.add('right');
    const area = it.areas[0]; record(it.id, area, ok, loss); bump(it.id, ok); next(ok, loss, area, it);
    $('#rev').innerHTML = `<div class="reveal ${ok ? 'good' : 'bad'}"><h3>${ok ? '✓ Doğru' : '✗ En iyi hamle: ' + esc(best.m)}</h3>
<p>${loss > 0.0001 ? `Seçtiğin hamle ${mE(loss)} mEMG kaybettiriyor.` : 'Motorun birinci tercihi.'}${near && ok && loss > 0.0001 ? ' Fark 0,02\'nin altında: pratikte eşdeğer.' : ''}</p>
<div class="scroll"><table><thead><tr><th class="name">Hamle</th><th>Equity</th><th>Fark</th><th>Kazanma</th><th>Gammon</th></tr></thead><tbody>${cand.map(h => `<tr class="${h === c ? 'me' : ''}"><td class="name">${esc(h.m)}</td><td>${eqf(h.eq)}</td><td>${h.eq - best.eq ? eqf(h.eq - best.eq) : '0'}</td><td>${pct(h.p[0])}</td><td>${pct(h.p[1])}</td></tr>`).join('')}</tbody></table></div>${loss >= .02 ? NEDEN.html(NEDEN.move(b, c, best)) : ''}
<div class="row"><button class="btn sm" id="pb">En iyi hamleyi oynat</button>${c !== best ? '<button class="btn sm ghost" id="pc">Benim hamlemi oynat</button>' : ''}</div>
<p class="small muted">${x.exact ? EXACT : `GNU Backgammon ${x.ply != null ? x.ply : 3}-ply, cubeful; motorun standart hamle filtresiyle açıkça zayıf adaylar daha sığ derinlikte kalır. Seçenekler motorun ilk adaylarıdır.`}</p></div>${nextBtn()}`;
    const play = m => BG.animate($('#bd'), b, m, { label: 'Hamle', ...look });
    $('#pb').onclick = () => play(best.m); if ($('#pc')) $('#pc').onclick = () => play(c.m);
    bindNext(); play(best.m);
  });
}
function theoryQ(it) {
  const x = it.x, ord = shuffle(x.a.map((a, i) => i));
  main().innerHTML = shell(it, `<div class="ask"><p class="qq">${esc(x.q)}</p><div class="opts col">${ord.map(i => `<button class="opt" data-c="${i}">${esc(x.a[i])}</button>`).join('')}</div></div><div id="rev"></div>`);
  document.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
    document.querySelectorAll('[data-c]').forEach(z => z.disabled = true);
    const ok = +b.dataset.c === x.c; b.classList.add('sel'); document.querySelector(`[data-c="${x.c}"]`).classList.add('right');
    record(it.id, 'kuram', ok, 0); bump(it.id, ok); next(ok, 0, 'kuram', it);
    const ls = { pip: 'pip', kup: 'kup', mac: 'mac', kural: 'kural', yaris: 'yaris', acilis: 'acilis', terim: 'terim', strateji: 'strateji' }[x.l];
    $('#rev').innerHTML = `<div class="reveal ${ok ? 'good' : 'bad'}"><h3>${ok ? '✓ Doğru' : '✗ Doğru cevap: ' + esc(x.a[x.c])}</h3><p>${esc(x.e)}</p>${ls ? `<p><a href="#ders-${ls}">İlgili ders</a></p>` : ''}</div>${nextBtn()}`;
    bindNext();
  });
}
function pipQ(it) {
  const x = it.x, t0 = performance.now();
  main().innerHTML = shell(it, `<p class="ctx">Her iki tarafın pip sayısını say. Bar 25 sayılır.</p><div class="qboard">${BG.render(x.b, { label: 'Pip sayma pozisyonu' })}</div>
<form class="pipf" id="pf"><label>Senin pip (açık taşlar)<input id="pme" inputmode="numeric" type="number" min="0" max="400" required></label><label>Rakip pip (koyu taşlar)<input id="pop" inputmode="numeric" type="number" min="0" max="400" required></label><button class="btn pri">Kontrol et</button></form><div id="rev"></div>`);
  $('#pme').focus({ preventScroll: true });
  $('#pf').onsubmit = e => {
    e.preventDefault(); const a = +$('#pme').value, b = +$('#pop').value, sec = (performance.now() - t0) / 1000;
    const ok = a === x.pip[0] && b === x.pip[1];
    record(it.id, 'pip', ok, 0); bump(it.id, ok); next(ok, 0, 'pip', it, sec);
    $('#pf').querySelectorAll('input,button').forEach(z => z.disabled = true);
    $('#rev').innerHTML = `<div class="reveal ${ok ? 'good' : 'bad'}"><h3>${ok ? '✓ İkisi de doğru' : '✗ Doğrusu: sen ' + x.pip[0] + ', rakip ' + x.pip[1]}</h3><p>Süre ${sec.toFixed(0)} sn. Fark: ${x.pip[1] - x.pip[0] > 0 ? 'sen ' + (x.pip[1] - x.pip[0]) + ' pip öndesin' : x.pip[1] - x.pip[0] < 0 ? 'rakip ' + (x.pip[0] - x.pip[1]) + ' pip önde' : 'eşit'}.${!ok ? ` Senin cevabın: ${a} / ${b}.` : ''}</p></div>${nextBtn()}`;
    bindNext();
  };
}

/* ---------- açılış ---------- */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; // yenilemede sayfa üstten açılır
addEventListener('hashchange', route);
(window.BG_DATA ? Promise.resolve(window.BG_DATA) : fetch('data.json').then(r => r.json())).then(d => { D = d; ITEMS = allItems(); ITEMS.forEach(x => BYID[x.id] = x); route(); })
  .catch(() => { main().innerHTML = '<section class="wrap"><h1>Veri yüklenemedi</h1><p>Sayfayı yenilemeyi dene.</p></section>'; });
}
