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
    h.log.forEach((g, i) => {
      out.push(` Game ${i + 1}`, ` ${`Motor : ${g.s[0]}`.padEnd(W + 4)}Sen : ${g.s[1]}`);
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
  return { move, clean, format, name };
})();
