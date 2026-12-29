/* Hatanın nedeni: iki hamle arasındaki ölçülebilen farklar. Yalnızca sayılabilen ve motorun verdiği değerler yazılır, yorum yapılmaz. */
const NEDEN = (() => {
  const K = KURAL, pc = x => '%' + (x * 100).toFixed(1).replace('.', ','), sum = a => a.reduce((x, y) => x + y, 0);
  const list = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' ve ' + l[l.length - 1] : String(l[0]);
  const contact = b => { const top = s => { for (let i = 24; i >= 0; i--) if (s[i]) return i; return -1; }; return top(b[0]) + top(b[1]) > 22; };
  // sırası gelen (b[1]) 36 atışın kaçında kurallara uygun biçimde rakip taşı kırabilir
  function hits(b) {
    if (!b[0].some((n, i) => n === 1 && i < 24) || !contact(b)) return 0;
    let n = 0;
    for (let i = 1; i <= 6; i++) for (let j = 1; j <= i; j++) {
      const seen = new Set(), go = (x, left) => {
        const k = K.key(x) + left.join(); if (seen.has(k)) return false; seen.add(k);
        return K.next(x, left).some(s => { const y = K.apply(x, s.f, s.t); return y[0][24] > x[0][24] || go(y, K.without(left, s.d)); });
      };
      if (go(b, K.expand([i, j]))) n += i === j ? 1 : 2;
    }
    return n;
  }
  // b: hamle öncesi; mine, best: { m, p } -> cümleler. p: [kazanma, gammon, bg, kayıpta gammon, bg]
  function move(b, mine, best) {
    const A = BG.applyMove(b, mine.m), B = BG.applyMove(b, best.m), out = [], bar = x => x[0][24] - b[0][24];
    if (bar(B) !== bar(A)) out.push(bar(B) > bar(A) ? (bar(A) ? `Motorun hamlesi ${bar(B)} taş kırıyor, seninki ${bar(A)}.` : 'Motorun hamlesi rakip taşı kırıyor, seninki kırmıyor.') : bar(B) ? `Senin hamlen ${bar(A)} taş kırıyor, motorunki ${bar(B)}.` : 'Senin hamlen rakip taşı kırıyor, motorunki kırmıyor.');
    if (contact(b)) {
      const ha = hits(K.swap(A)), hb = hits(K.swap(B));
      if (ha !== hb) out.push(`Hamlenden sonra rakibin 36 atışından ${ha} tanesi seni vurabiliyor, motorun hamlesinden sonra ${hb} tanesi.`);
      const pts = (x, y) => x[1].map((n, i) => i < 24 && n > 1 && y[1][i] < 2 ? i + 1 : 0).filter(Boolean).reverse(), pb = pts(B, A), pa = pts(A, B);
      if (pb.length || pa.length) out.push([pb.length ? `Motorun hamlesinden sonra ${list(pb)} numaralı ${pb.length > 1 ? 'haneler' : 'hane'} sende (en az iki taş), senin hamlenden sonra değil.` : '', pa.length ? `Yalnızca senin hamlenden sonra elinde olan: ${list(pa)}.` : ''].filter(Boolean).join(' '));
    }
    const oa = 15 - sum(A[1]), ob = 15 - sum(B[1]); if (oa !== ob) out.push(`Motorun hamlesinden sonra ${ob} taş toplamış oluyorsun, seninkinden sonra ${oa}.`);
    const d = (i, t) => { if (mine.p && best.p && Math.abs(mine.p[i] - best.p[i]) >= .01) out.push(`${t} ${pc(best.p[i])} yerine ${pc(mine.p[i])}.`); };
    d(0, 'Kazanma şansın'); d(1, 'Gammon kazanma şansın'); d(3, 'Gammon kaybetme riskin');
    return out;
  }
  // double etmeden geçen bir turda (senin atışın + rakibin atışı) rakibin artık pass diyeceği durumların oranı; en iyi hamleler 0-ply
  function market(E, b, inf) {
    const back = { ...inf, owner: inf.owner === -1 ? -1 : 1 - inf.owner }; if (inf.len) { back.myScore = inf.oppScore; back.oppScore = inf.myScore; }
    const play = (x, i, j, m) => { const l = E.moves(x, i, j, 0, m, 1); let y = x; if (l.length) for (let k = 0; k < 8 && l[0].mv[k] >= 0; k += 2) y = K.apply(y, l[0].mv[k], l[0].mv[k + 1]); return y; };
    let lost = 0;
    for (let i = 1; i <= 6; i++) for (let j = 1; j <= i; j++) {
      const w = i === j ? 1 : 2, y = play(b, i, j, inf); if (K.won(y)) { lost += w * 36; continue; }
      for (let k = 1; k <= 6; k++) for (let l = 1; l <= k; l++) {
        const z = play(K.swap(y), k, l, back); if (K.won(z)) continue;
        const c = E.cube(K.swap(z), 0, inf); if (c.cd !== 15 && c.dt > c.dp) lost += w * (k === l ? 1 : 2);
      }
    }
    return lost / 1296;
  }
  // x: küp sorusu (double hakkı olanın gözünden), mine: Double | No double | Take | Pass, tp: take için gereken yaklaşık kazanma şansı metni, mk: market() sonucu
  function cube(x, mine, tp, mk) {
    const own = mine === 'Take' || mine === 'Pass', out = [], w = 1 - x.p[0];
    out.push(`${own ? 'Senin' : 'Rakibinin'} kazanma şansı ${pc(w)}${x.p[1] >= .01 ? `, gammon kaybetme riski ${pc(x.p[1])}` : ''}.${tp ? ` Take için gereken kazanma şansı yaklaşık ${tp}.` : ''}`);
    if (!own && x.dt > x.dp) out.push(`Rakibin doğru cevabı pass: double dersen küpün değeri kadar (1,000) alırsın; double etmeden oynamanın değeri ${x.nd.toFixed(3).replace('.', ',').replace('-', '−')}${x.nd > x.dp ? ', yani gammon için oynamaya devam etmek daha değerli' : ''}.`);
    if (mk != null) out.push(`Double etmezsen, bir sonraki sırana kadar olabileceklerin ${pc(mk)} kadarında rakip artık pass der${mine === 'Double' ? ' ya da oyun biter; beklemenin riski yalnızca bu kadardı.' : ' ya da oyun biter; o durumlarda küpü artık kabul ettiremezsin.'}`);
    return out;
  }
  const html = l => l.length ? `<div class="why"><b>Fark nerede?</b><ul>${l.map(t => `<li>${t}</li>`).join('')}</ul></div>` : '';
  return { hits, move, market, cube, html, contact };
})();
