/* Gelişim yedeği: kayıtları tek dosyaya yazar, başka cihazdan gelen dosyayı denetleyip mevcut kayıtlarla birleştirir.
   Veri: { att: cevaplar, box: tekrar kutusu, done: biten dersler, own: kendi soruların, hist: maç sonuçları } */
const YEDEK = (() => {
  const APPID = 'bg-akademi', VER = 1;
  const num = (x, lo, hi) => typeof x === 'number' && Number.isFinite(x) && x >= lo && x <= hi;
  const int = (x, lo, hi) => num(x, lo, hi) && Number.isInteger(x);
  const obj = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {};
  const arr = x => Array.isArray(x) ? x : [];
  const time = x => num(x, 1, 9e15);
  const has = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
  const ID = /^(cm|cx|r|h|o|t|p|u|a|b)\d{1,6}$/;

  function pack(d, when) { return JSON.stringify({ app: APPID, v: VER, t: when, att: d.att, box: d.box, done: d.done, own: d.own, hist: d.hist, ayar: d.ayar }); }

  /* ---------- denetim: dosyadan yalnızca beklenen biçimdeki alanlar alınır ---------- */
  const probs = p => Array.isArray(p) && p.length === 5 && p.every(x => num(x, -.01, 1.01)) ? p.slice() : null;
  function board(b) {
    if (!Array.isArray(b) || b.length !== 2) return null;
    for (const s of b) if (!Array.isArray(s) || s.length !== 25 || !s.every(x => int(x, 0, 15)) || s.reduce((a, c) => a + c, 0) > 15) return null;
    return b.map(s => s.slice());
  }
  function scoreClean(s) {
    s = obj(s); if (![s.me, s.opp, s.len].every(v => int(v, 1, 64)) || s.me > s.len || s.opp > s.len) return null;
    const r = { me: s.me, opp: s.opp, len: s.len, post: !!s.post }; if (s.craw === true) r.craw = true; return r;
  }
  const MV = /^[a-z0-9/*() ]{3,60}$/;
  const pips = b => [b[1], b[0]].map(s => s.reduce((a, c, i) => a + c * (i + 1), 0));
  function ownClean(o, k) {
    o = obj(o); const x = obj(o.x), b = board(x.b);
    if (!b || !time(o.t) || !has(k.themes, x.theme)) return null;
    const base = { b, theme: x.theme, pip: pips(b), ply: int(x.ply, 0, 9) ? x.ply : 2 };
    if (x.cube !== undefined) { const c = obj(x.cube); if (!int(c.v, 1, 4096) || !int(c.owner, -1, 1)) return null; base.cube = { v: c.v, owner: c.owner }; }
    let score = null; if (x.score != null) { score = scoreClean(x.score); if (!score) return null; }
    if (o.k === 'move') {
      const h = arr(x.h).slice(0, 5).map(m => { m = obj(m); const p = probs(m.p); return typeof m.m === 'string' && MV.test(m.m) && num(m.eq, -10, 10) && p ? { m: m.m, eq: m.eq, p } : null; });
      if (!h.length || h.includes(null) || !Array.isArray(x.dice) || x.dice.length !== 2 || !x.dice.every(d => int(d, 1, 6))) return null;
      if (score) base.score = score;
      return { k: 'move', t: o.t, x: Object.assign(base, { dice: x.dice.slice(), h }) };
    }
    if (o.k !== 'cube') return null;
    const p = probs(x.p);
    if (!p || ![x.nd, x.dt, x.dp].every(v => num(v, -10, 10)) || !has(k.acts, x.act) || typeof x.take !== 'boolean' || typeof x.txt !== 'string' || !/^[A-Za-z, ]{1,60}$/.test(x.txt)) return null;
    if ((x.kind === 'match') !== !!score) return null;
    return { k: 'cube', t: o.t, x: Object.assign(base, { nd: x.nd, dt: x.dt, dp: x.dp, txt: x.txt, act: x.act, take: x.take, kind: score ? 'match' : 'money', score, p }) };
  }
  function histClean(h, k) {
    const r = { t: h.t, len: h.len, level: h.level, me: h.me, op: h.op, n: h.n, loss: h.loss };
    if (int(h.mn, 0, 1e6) && num(h.ml, 0, 1e6) && int(h.cn, 0, 1e6) && num(h.cl, 0, 1e6)) Object.assign(r, { mn: h.mn, ml: h.ml, cn: h.cn, cl: h.cl });
    if (int(h.mode, 1, 2)) r.mode = h.mode; if (int(h.tl, 0, 1e5)) r.tl = h.tl; if (h.to === 1) r.to = 1;
    if (int(h.pn, 1, 1e4) && int(h.pk, 0, h.pn)) Object.assign(r, { pn: h.pn, pk: h.pk });
    const errs = arr(h.errs).slice(0, 10).map(obj).map(e => { const o = ownClean(e.o, k); return o && num(e.loss, 0, 20) && int(e.no, 1, 1e4) && typeof e.mine === 'string' && (MV.test(e.mine) || ['Double', 'No double', 'Take', 'Pass'].includes(e.mine)) ? { loss: e.loss, no: e.no, mine: e.mine, o } : null; }).filter(Boolean);
    if (errs.length) r.errs = errs;
    const log = h.log && MAC.clean(h.log); if (log) r.log = log;
    const by = {}; Object.entries(obj(h.by)).forEach(([x, v]) => { if ((['D', 'ND', 'T', 'P'].includes(x) || (x.startsWith('h-') && has(k.themes, x.slice(2)))) && Array.isArray(v) && v.length === 3 && int(v[0], 1, 1e6) && num(v[1], 0, 1e6) && int(v[2], 0, v[0])) by[x] = v.slice(); });
    if (Object.keys(by).length) r.by = by; if (typeof h.ext === 'string' && h.ext) r.ext = h.ext.slice(0, 40);
    return r;
  }
  // text -> temiz veri; yedek dosyası değilse null. k = { areas, themes, acts, lessons }
  function parse(text, k) {
    let d; try { d = JSON.parse(text); } catch (e) { return null; }
    if (!d || d.app !== APPID || !int(d.v, 1, 1e6)) return null;
    if (d.v > VER) return { newer: true };
    const map = {}, own = []; // geçersiz sorular atlanınca numaralar kayar
    arr(d.own).forEach((o, i) => { const c = ownClean(o, k); if (c) { map['u' + i] = 'u' + own.length; own.push(c); } });
    const id = x => typeof x !== 'string' || !ID.test(x) ? null : x[0] === 'u' ? map[x] || null : x;
    const att = [];
    arr(d.att).forEach(r => { r = obj(r); const i = id(r.id); if (i && has(k.areas, r.a) && (r.ok === 0 || r.ok === 1) && num(r.l, 0, 20) && time(r.t)) att.push({ id: i, a: r.a, ok: r.ok, l: r.l, t: r.t }); });
    const box = {}; Object.entries(obj(d.box)).forEach(([x, v]) => { const i = id(x); if (i && int(v, 0, 5)) box[i] = v; });
    const done = {}; k.lessons.forEach(l => { if (has(obj(d.done), l) && d.done[l]) done[l] = 1; });
    const hist = arr(d.hist).map(obj).filter(h => time(h.t) && int(h.len, 0, 64) && int(h.level, 0, 3) && int(h.me, 0, 1e6) && int(h.op, 0, 1e6) && int(h.n, 0, 1e6) && num(h.loss, 0, 1e6))
      .map(h => histClean(h, k));
    const r = { att, box, done, own, hist }; if (d.ayar && typeof d.ayar === 'object') r.ayar = d.ayar; // değerleri AYAR.temizle denetler
    return r;
  }

  /* ---------- birleştirme: hiçbir yerel kayıt silinmez, aynı kayıt iki kez eklenmez ---------- */
  function merge(a, b) {
    const ok = o => o.t + o.k + JSON.stringify(o.x.b), own = a.own.slice(), at = new Map(own.map((o, i) => [ok(o), i])), map = {};
    b.own.forEach((o, i) => { const k = ok(o); if (!at.has(k)) { at.set(k, own.length); own.push(o); } map['u' + i] = 'u' + at.get(k); });
    const id = x => x[0] === 'u' ? map[x] : x;
    const ak = r => [r.id, r.a, r.ok, r.l, r.t].join(), seen = new Set(a.att.map(ak)), att = a.att.slice();
    b.att.forEach(r => { const n = Object.assign({}, r, { id: id(r.id) }), k = ak(n); if (!seen.has(k)) { seen.add(k); att.push(n); } });
    att.sort((x, y) => x.t - y.t);
    // tekrar kutusunda soruyu en son çözen cihazın durumu geçerli
    const last = l => { const m = {}; l.forEach(r => m[r.id] = Math.max(m[r.id] || 0, r.t)); return m; }, la = last(a.att), lb = last(b.att), box = Object.assign({}, a.box);
    Object.entries(b.box).forEach(([x, v]) => { const i = id(x), ta = la[i] || 0, tb = lb[x] || 0; if (!(i in box) || tb > ta) box[i] = v; else if (tb === ta) box[i] = Math.max(box[i], v); });
    const done = Object.assign({}, a.done, b.done);
    const hk = h => [h.t, h.len, h.me, h.op].join(), hs = new Set(a.hist.map(hk)), hist = a.hist.slice();
    b.hist.forEach(h => { if (!hs.has(hk(h))) { hs.add(hk(h)); hist.push(h); } });
    hist.sort((x, y) => x.t - y.t);
    return { data: { att, box, done, own, hist }, added: { att: att.length - a.att.length, own: own.length - a.own.length, hist: hist.length - a.hist.length, done: Object.keys(done).length - Object.keys(a.done).length } };
  }
  return { pack, parse, merge };
})();
