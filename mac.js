/* Maç kaydı ve .mat dosyası (Jellyfish biçimi; GNU Backgammon ve benzeri programlar okur).
   Kayıt: [{ s: [motor, insan] oyun başı skoru, a: ['131 8/5 6/5', '0D', '1T', ...] }]
   a: ilk karakter oyuncu (0 motor, 1 insan), sonra D double, T take, P pass ya da zar ve taş adımları. */
const MAC = (() => {
  const ACT = /^[01](?:[DTP]|[1-6]{2}(?: (?:bar|[1-9]|1\d|2[0-4])\/(?:off|[1-9]|1\d|2[0-4])\*?){0,4})$/;
  // mv: motorun [nereden, nereye, ...] dizisi; adımlar birleştirilmez ki aradaki kırmalar kaybolmasın
  function move(side, dice, b, mv) {
    let y = b, s = '';
    for (let i = 0; mv && i < 8 && mv[i] >= 0; i += 2) {
      const f = mv[i], t = mv[i + 1]; s += ` ${f === 24 ? 'bar' : f + 1}/${t < 0 ? 'off' : t + 1}${t >= 0 && y[0][23 - t] ? '*' : ''}`;
      y = KURAL.apply(y, f, t);
    }
    return side + dice.join('') + s;
  }
  const clean = l => {
    if (!Array.isArray(l) || !l.length || l.length > 500) return null;
    const sc = v => Number.isInteger(v) && v >= 0 && v < 1e6, r = l.map(g => g && Array.isArray(g.s) && g.s.length === 2 && g.s.every(sc) && Array.isArray(g.a) && g.a.length < 2000 && g.a.every(x => typeof x === 'string' && ACT.test(x)) ? { s: g.s.slice(), a: g.a.slice() } : null);
    return r.includes(null) ? null : r;
  };
  // h: geçmişteki maç; solda motor, sağda insan (GNU Backgammon sağdaki oyuncuyu altta gösterir)
  function format(h) {
    const p = n => String(n).padStart(2, '0'), d = new Date(h.t), W = 38;
    const out = ['; [Site "Backgammon turnuva akademisi"]', `; [EventDate "${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}"]`, '', ` ${h.len} point match`, ''];
    const opp = (h.ext || 'Motor').replace(/[:;\s]+/g, ' ').trim() || 'Rakip';
    const me = typeof AYAR === 'undefined' ? 'Sen' : AYAR.sen(); // takma ad :; içeremez
    h.log.forEach((g, i) => {
      out.push(` Game ${i + 1}`, ` ${`${opp} : ${g.s[0]}`.padEnd(W + 4)} ${me} : ${g.s[1]}`);
      const rows = []; let cube = 1;
      const put = (side, t, win) => { let r = rows[rows.length - 1]; if (!r || side === 0 || r[1]) rows.push(r = ['', '', win]); r[side] = t; };
      g.a.forEach(x => {
        const s = +x[0], k = x[1];
        put(s, k === 'D' ? `Doubles => ${cube *= 2}` : k === 'T' ? 'Takes' : k === 'P' ? 'Drops' : `${x.slice(1, 3)}: ${x.slice(4)}`.trimEnd());
      });
      const n = h.log[i + 1] ? h.log[i + 1].s : [h.op, h.me], w = [n[0] - g.s[0], n[1] - g.s[1]], side = w[0] > 0 ? 0 : w[1] > 0 ? 1 : -1; // yarım kalan oyunda kazanan yazılmaz
      if (side >= 0) put(side, `Wins ${w[side]} point${w[side] > 1 ? 's' : ''}`, true);
      rows.forEach((r, j) => out.push(((r[2] ? '     ' : `${String(j + 1).padStart(3)}) `) + r[0].padEnd(W) + r[1]).trimEnd()));
      out.push('');
    });
    return out.join('\r\n');
  }
  const name = h => { const d = new Date(h.t), p = n => String(n).padStart(2, '0'); return `tavla-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.mat`; };
  // kayıttaki zar hamlesini oynatır; b: [rakip, oynayan]
  function play(b, act) {
    act.split(' ').slice(1).forEach(s => { const [f, t] = s.replace('*', '').split('/'); b = KURAL.apply(b, f === 'bar' ? 24 : f - 1, t === 'off' ? -1 : t - 1); });
    return b;
  }

  /* ---------- .mat okuma ---------- */
  // zarla ulaşılabilen bütün son pozisyonlar: [{ b, mv }]
  function plays(b, dice) {
    const out = new Map(), seen = new Set();
    (function go(b, left, mv) {
      const id = KURAL.key(b) + '|' + left.join(); if (seen.has(id)) return; seen.add(id);
      const n = KURAL.next(b, left); if (!n.length) { const k = KURAL.key(b); if (!out.has(k)) out.set(k, { b, mv }); return; }
      n.forEach(s => go(KURAL.apply(b, s.f, s.t), KURAL.without(left, s.d), mv.concat(s.f, s.t)));
    })(b, KURAL.expand(dice), []);
    return [...out.values()];
  }
  // yazılı hamleye uyan son pozisyon; ara haneler ve kırmalar yazılmamış olabilir
  function match(b, dice, text) {
    const want = b[1].slice(); let off = 0, y = b; const mv = [], stars = (text.match(/\*/g) || []).length;
    for (const w of text.trim().split(/\s+/)) {
      const m = /^(bar|\d{1,2})((?:\*?\/(?:off|\d{1,2}))+)\*?(?:\((\d)\))?\*?$/i.exec(w); if (!m) return null;
      const num = x => /^bar$/i.test(x) ? 25 : /^off$/i.test(x) ? 0 : +x, f = num(m[1]), t = num(m[2].replace(/\*/g, '').split('/').pop()), n = +(m[3] || 1);
      if (f < 1 || f > 25 || t > 24) return null;
      want[f - 1] -= n; if (t) want[t - 1] += n; else off += n;
      const hop = [f].concat(m[2].replace(/\*/g, '').split('/').slice(1).map(num)); if (hop.some(p => p > 25)) return null;
      for (let i = 0; i < n; i++) for (let j = 1; j < hop.length; j++) { if (!hop[j - 1]) return null; mv.push(hop[j - 1] - 1, hop[j] - 1); y = KURAL.apply(y, hop[j - 1] - 1, hop[j] - 1); }
    }
    // yazılan yol birebir geçerliyse o; değilse aynı yere varan ve kırma sayısı en yakın olan
    const all = plays(b, dice), key = KURAL.key(y), exact = all.find(p => KURAL.key(p.b) === key); if (exact) return mv.length === exact.mv.length ? { b: exact.b, mv } : exact;
    const c = all.filter(p => p.b[1].every((v, i) => v === want[i])).map(p => ({ p, hits: p.b[0][24] - b[0][24] }));
    c.sort((x, y) => Math.abs(x.hits - stars) - Math.abs(y.hits - stars) || x.hits - y.hits);
    return c.length ? c[0].p : null;
  }
  const crawford = (len, s, done) => !done && len > 0 && (s[0] === len - 1) !== (s[1] === len - 1);
  // metin -> { len, date, names: [sol, sağ], log, final: [sol, sağ] }; okunamazsa kullanıcıya gösterilecek hatayı fırlatır
  function parse(text) {
    const L = text.replace(/^\uFEFF/, '').split(/\r?\n/), bad = m => { throw new Error(m); };
    let len = -1, date = 0, names = null, cur = null; const games = [];
    L.forEach(l => {
      if (/^\s*[;#]/.test(l)) {
        const d = /\[EventDate "(\d{4})\.(\d\d?)\.(\d\d?)"/.exec(l), v = /\[Variation "([^"]*)"/.exec(l); if (d) date = new Date(+d[1], d[2] - 1, +d[3], 12).getTime() || 0;
        if (v && !/^backgammon/i.test(v[1])) bad(`Bu dosya ${v[1].slice(0, 30)} oyunu; yalnızca standart backgammon okunabiliyor.`);
        if (/^; Set Pos=/.test(l)) bad('Maç özel bir pozisyondan başlıyor; bu tür dosyalar okunamıyor.');
        return;
      }
      if (!l.trim()) return;
      if (len < 0) { const m = /^\s*(\d{1,4})\s+point\s+match/i.exec(l); if (m) len = +m[1]; return; }
      if (/^\s*Game\s+\d+/i.test(l)) { games.push(cur = { s: null, rows: [] }); return; }
      if (!cur) return;
      if (!cur.s) {
        const m = /^\s*(.+?)\s*:\s*(\d+)\s+(.+?)\s*:\s*(\d+)\s*$/.exec(l); if (!m) bad(`${games.length}. oyunun oyuncu satırı okunamadı.`);
        cur.s = [+m[2], +m[4]]; names = names || [m[1].slice(0, 40), m[3].slice(0, 40)]; return;
      }
      cur.rows.push(l);
    });
    if (len < 0 || !games.length) bad('Bu dosya bir .mat maç dosyası değil.'); if (len > 64) bad('64 puandan uzun maçlar okunamıyor.');
    if (games.length > 500) bad('Dosyada çok fazla oyun var.');
    const log = [], CELL = /[1-6][1-6]:|\b(?:re)?doubles?\b|\bbeavers?\b|\braccoons?\b|\btakes?\b|\bdrops?\b|\bpass(?:es)?\b|\bwins?\b|\bresigns?\b/gi; let final = null;
    games.forEach((g, gi) => {
      if (!g.s) return; const a = [], pos = [BG.START[1], BG.START[1]].map(x => x.slice()); let cube = 1, last = -1, win = null, dbl = -1, stop = false;
      const err = x => bad(`${gi + 1}. oyunda "${x.slice(0, 40)}" okunamadı ya da kurallara uymuyor.`);
      for (const l of g.rows) {
        const c = [...l.matchAll(CELL)]; if (c.length > 2) err(l.trim());
        c.forEach((m, i) => {
          const s = c.length === 2 ? i : m.index < 15 ? 0 : 1, k = m[0].toLowerCase(), t = l.slice(m.index + m[0].length, i + 1 < c.length ? c[i + 1].index : undefined).trim();
          if (/^win/.test(k)) { if (!win) win = [s, parseInt(t) || cube]; return; }
          if (win || stop) return;
          if (/^(beaver|raccoon)/.test(k)) bad('Beaver içeren para oyunları okunamıyor.');
          if (/^(re)?double/.test(k)) { if (last === s || dbl >= 0) err(l.trim()); dbl = s; a.push(s + 'D'); return; }
          if (/^(take|drop|pass)/.test(k)) { if (dbl !== 1 - s) err(l.trim()); if (k[0] === 't') { cube *= 2; a.push(s + 'T'); } else { a.push(s + 'P'); win = [dbl, cube]; } dbl = -1; return; }
          if (/^resign/.test(k)) { stop = true; return; }
          if (last === s || dbl >= 0) err(l.trim()); last = s;
          const dice = [+k[0], +k[1]], me = [pos[1 - s], pos[s]], raw = t.replace(/^\?+$|^cannot move$/i, ''); let p;
          if (raw) { if (/^illegal/i.test(raw)) bad(`${gi + 1}. oyunda kural dışı bir hamle işaretlenmiş; bu dosya okunamıyor.`); p = match(me, dice, raw); if (!p) err(m[0] + ' ' + raw); }
          else { const all = plays(me, dice); if (all.length > 1) { stop = true; return; } p = all[0]; } // zar atıp hamle yapmadan teslim olmuş
          a.push(move(s, dice, me, p.mv)); pos[s] = p.b[1]; pos[1 - s] = p.b[0];
          const w = KURAL.won(p.b); if (w) win = [s, w * cube];
        });
      }
      if (a.length) log.push({ s: g.s, a });
      final = g.s.slice(); if (win) final[win[0]] += win[1];
    });
    if (!log.length) bad('Dosyada okunacak hamle yok.');
    return { len, date, names, log, final };
  }
  // me: kullanıcının sütunu (0 sol, 1 sağ); kayıt [rakip, ben] düzenine çevrilir
  const orient = (x, me) => ({ ...x, me: x.final[me], op: x.final[1 - me], name: x.names[1 - me], log: x.log.map(g => ({ s: [g.s[1 - me], g.s[me]], a: me ? g.a : g.a.map(z => (1 - z[0]) + z.slice(1)) })) });
  return { move, clean, format, name, play, parse, orient, crawford };
})();
