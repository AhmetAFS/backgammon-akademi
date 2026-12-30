/* Tavla kuralları ve maç durumu (arayüzden bağımsız).
   Tahta: b = [rakip[25], oynayan[25]]; dizin 0 = kendi 1 numaralı hanesi, 24 = bar. Adım: {f, t, d}, t < 0 = dışarı. */
const KURAL = (() => {
  const sum = a => a.reduce((x, y) => x + y, 0);
  const key = b => b[0].join() + '|' + b[1].join();
  const swap = b => [b[1], b[0]];

  function apply(b, f, t) {
    const o = b[0].slice(), m = b[1].slice();
    m[f]--;
    if (t >= 0) { m[t]++; if (o[23 - t] === 1) { o[23 - t] = 0; o[24]++; } }
    return [o, m];
  }
  // tek zarla oynanabilen adımlar (en çok zar kullanma kuralı hariç)
  function steps(b, d) {
    const o = b[0], m = b[1], out = [];
    if (m[24]) { const t = 24 - d; return o[23 - t] < 2 ? [{ f: 24, t, d }] : []; }
    let top = 23; while (top >= 0 && !m[top]) top--;
    for (let f = top; f >= 0; f--) {
      if (!m[f]) continue;
      const t = f - d;
      if (t >= 0) { if (o[23 - t] < 2) out.push({ f, t, d }); }
      else if (top < 6 && (t === -1 || f === top)) out.push({ f, t: -1, d });
    }
    return out;
  }
  const uniq = dice => [...new Set(dice)];
  const without = (dice, d) => { const r = dice.slice(); r.splice(r.indexOf(d), 1); return r; };
  // kalan zarlarla en fazla kaç adım oynanabilir
  function depth(b, dice) {
    let best = 0;
    for (const d of uniq(dice)) for (const s of steps(b, d)) {
      best = Math.max(best, 1 + depth(apply(b, s.f, s.t), without(dice, d)));
      if (best === dice.length) return best;
    }
    return best;
  }
  // kurallara uygun sonraki adımlar: mümkün olan en çok zar oynanır; yalnızca biri oynanabiliyorsa büyük olan
  function next(b, dice) {
    const max = depth(b, dice); if (!max) return [];
    let out = [];
    for (const d of uniq(dice)) for (const s of steps(b, d)) if (1 + depth(apply(b, s.f, s.t), without(dice, d)) === max) out.push(s);
    if (max === 1 && dice.length === 2 && dice[0] !== dice[1]) { const hi = Math.max(...dice); if (out.some(s => s.d === hi)) out = out.filter(s => s.d === hi); }
    return out;
  }
  const expand = d => d[0] === d[1] ? [d[0], d[0], d[0], d[0]] : d.slice();
  // atışın ulaşabildiği bütün son pozisyonlar
  const finals = (b, d) => ends(b, expand(d));
  function ends(b, left) {
    const res = new Map(), seen = new Set();
    (function go(x, dice) {
      const k = key(x) + '/' + dice.join(); if (seen.has(k)) return; seen.add(k);
      const n = next(x, dice); if (!n.length) { res.set(key(x), x); return; }
      n.forEach(s => go(apply(x, s.f, s.t), without(dice, s.d)));
    })(b, left);
    return res;
  }
  // f'deki taşın gidebileceği haneler: Map(t -> adımlar). Farklı yollar farklı sonuç veriyorsa birleşik hamle sunulmaz.
  function targets(b, dice, f) {
    const single = new Map(), multi = new Map();
    (function go(x, left, from, path) {
      for (const s of next(x, left)) {
        if (s.f !== from) continue;
        const nx = apply(x, s.f, s.t), p = path.concat(s), k = key(nx);
        if (p.length === 1) { if (!single.has(s.t) || single.get(s.t)[0].d > s.d) single.set(s.t, p); }
        else { const old = multi.get(s.t); if (!old) multi.set(s.t, { p, k, ok: true }); else if (old.k !== k) old.ok = false; }
        if (s.t >= 0) go(nx, without(left, s.d), s.t, p);
      }
    })(b, dice, f, []);
    multi.forEach((v, t) => { if (v.ok && !single.has(t)) single.set(t, v.p); });
    return single;
  }
  // f'deki taş için seçim yoksa oynanacak hedef, varsa null. Seçim yok: taşın gidebileceği tek yer var ya da
  // atışın tek sonucu var (o zaman en uzun yol; hangi sırayla oynandığı fark etmez)
  function only(b, dice, f) {
    const T = targets(b, dice, f); if (!T.size) return null;
    if (T.size > 1 && ends(b, dice).size > 1) return null;
    return [...T].sort((x, y) => y[1].length - x[1].length)[0][0];
  }
  // oynayan bütün taşlarını topladıysa kazanç katı: 1 normal, 2 gammon, 3 backgammon; oyun bitmediyse 0
  function won(b) {
    if (sum(b[1])) return 0;
    if (sum(b[0]) < 15) return 1;
    return sum(b[0].slice(18)) ? 3 : 2;
  }
  function die() { const u = new Uint8Array(1); do crypto.getRandomValues(u); while (u[0] >= 252); return u[0] % 6 + 1; }

  /* ---------- maç: taraf 1 = insan, 0 = motor; score[taraf] ---------- */
  const newMatch = len => ({ len, score: [0, 0], crawford: false, crawfordDone: false, cube: 1, owner: -1 });
  function canDouble(m, side) { return !m.crawford && (m.owner === -1 || m.owner === side) && (!m.len || m.score[side] + m.cube < m.len); }
  // oyunu sonuçlandırır, sonraki oyunun Crawford durumunu belirler; maç bittiyse true
  function settle(m, side, mult) {
    m.score[side] += m.cube * mult;
    m.cube = 1; m.owner = -1;
    if (!m.len) return false;
    if (m.score[side] >= m.len) return true;
    if (m.crawford) { m.crawford = false; m.crawfordDone = true; }
    else if (!m.crawfordDone && Math.max(...m.score) === m.len - 1) m.crawford = true;
    return false;
  }
  // Oyunu veren tarafın en az kaç kat (1 normal, 2 gammon, 3 backgammon) vermesi gerekir? Kazanan, oynayarak beklediğinden azını kabul etmez.
  // eq: kazanacak tarafın (side) normalize equity'si; b: [kazanan, veren]; mwc(m, side): oyun arası maç kazanma şansı
  function resign(eq, m, side, b, mwc) {
    if (sum(b[1]) < 15) return 1; // taş toplamış oyuncu gammon olmaz
    const after = (s, k) => { const x = { ...m, score: m.score.slice() }; settle(x, s, k); return m.len ? mwc(x, side) : x.score[side] - x.score[1 - side]; };
    const W = after(side, 1), L = after(1 - side, 1), val = k => (after(side, k) - (W + L) / 2) / ((W - L) / 2);
    for (let k = 1; k < 3; k++) if (eq <= val(k) + .02 || (m.len && m.score[side] + m.cube * k >= m.len)) return k;
    return 3;
  }
  // motorun beklediği maç bilgisi, zar atacak tarafın gözünden
  function info(m, side) {
    const owner = m.owner === -1 ? -1 : m.owner === side ? 1 : 0;
    return m.len ? { len: m.len, myScore: m.score[side], oppScore: m.score[1 - side], crawford: m.crawford, cube: m.cube, owner } : { len: 0, cube: m.cube, owner };
  }
  // kayıtlı pozisyondan (o: soru kaydı) oyunu kurar. motor: kayıt double diyen motorun gözünden (take/pass kararı).
  // Döner: { m, b, dice, phase }; m.score ve owner insana göre [motor, insan]
  function resume(o, motor) {
    const x = o.x, s = x.score, c = x.cube || { v: 1, owner: -1 }, m = newMatch(s ? s.len : 0), side = motor ? 0 : 1;
    if (s) { m.score[side] = s.len - s.me; m.score[1 - side] = s.len - s.opp; m.crawford = !!s.craw; m.crawfordDone = !!s.post && !s.craw; }
    m.cube = c.v; m.owner = c.owner === -1 ? -1 : c.owner === 1 ? side : 1 - side;
    const b = (motor ? swap(x.b) : x.b).map(a => a.slice());
    return { m, b, dice: o.k === 'move' ? x.dice.slice() : null, phase: o.k === 'move' ? 'move' : motor ? 'take' : 'roll' };
  }
  return { key, swap, apply, steps, next, without, expand, finals, targets, only, won, die, newMatch, canDouble, settle, resign, info, resume };
})();
