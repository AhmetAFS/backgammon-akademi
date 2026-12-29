/* Motora karşı maç: oyun ekranı, motorun hamle ve küp kararları, her karardan sonra hata değerlendirmesi.
   Tahta her zaman insanın gözünden tutulur: G.b = [motor[25], insan[25]]. */
const OYUN = (() => {
  const K = KURAL, $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const eqf = x => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(3).replace('.', ',');
  const mE = x => Math.round(x * 1000);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const KEY = 'bgAkademi.oyun.v1', TUTOR = 2, ALL = 4000, TOP = 10, KEEP = 20; // maç başına saklanan hata, hatası saklanan maç sayısı
  // ply: motorun derinliği; noise: hamle ve küp değerlerine eklenen rastgele sapma (equity)
  const LEVELS = [
    { t: 'Başlangıç', s: 'sık hata yapar', ply: 0, noise: .12 }, { t: 'Orta', s: 'arada hata yapar', ply: 0, noise: .045 },
    { t: 'İleri', s: '0-ply, bilerek hata yapmaz', ply: 0, noise: 0 }, { t: 'Usta', s: '2-ply, en güçlü', ply: 2, noise: 0 }];
  // mod: 0 antrenman, 1 turnuva (saat var, pip ve değerlendirme gizli), 2 turnuva + arada pip soruları
  const MODES = ['Antrenman', 'Turnuva', 'Turnuva + pip soruları'], PER_POINT = 120000, DELAY = 12000;
  const MULT = { 1: '', 2: ' (gammon)', 3: ' (backgammon)' };
  let P = { G: null, hist: [], set: { len: 5, level: 2, tutor: true, mode: 0 } };
  try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.set) P = Object.assign(P, x); } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { } };
  let run = 0, sel = null, E = null;
  let G = P.G; // sürmekte olan maç
  const alive = r => r === run && location.hash === '#oyna';

  /* ---------- görünüm girişi ---------- */
  async function view() {
    ticking = false; const r = ++run; sel = null; G = P.G;
    if (!G) return setup();
    if (!G.s) G.s = null; // eski sürümde başlamış maçta hamle/küp ayrımı yok
    G.errs = G.errs.map(e => e.o ? e : { loss: e.loss, no: e.no, mine: e.mine, o: APP.toOwn(e) }).filter(e => e.o);
    shell(); draw(); actions([], 'Motor hazırlanıyor…');
    try { E = await ANALIZ.engine(); } catch (e) { if (alive(r)) actions([{ t: 'Tekrar dene', pri: 1, f: view }], 'Motor yüklenemedi.'); return; }
    if (alive(r)) go(r);
  }
  function setup() {
    const s = P.set, h = P.hist.slice(-KEEP).reverse(), ln = n => n ? n + ' puanlık maç' : 'Para oyunu (sınırsız)';
    $('#main').innerHTML = `<section class="wrap"><h1>Motora karşı oyna</h1>
<p class="lead">GNU Backgammon'a karşı küp ve Crawford kuralıyla tam maç. Kararların değerlendirilir; maç bitince hatalarını görür, onlardan sınav çözersin. İnternet gerekmez.</p>
<div class="card"><div class="grid2 gset">
<label>Oyun <select id="gl">${[1, 3, 5, 7, 9, 11, 0].map(n => `<option value="${n}" ${s.len === n ? 'selected' : ''}>${ln(n)}</option>`).join('')}</select></label>
<label>Rakip seviyesi <select id="gv">${LEVELS.map((l, i) => `<option value="${i}" ${s.level === i ? 'selected' : ''}>${l.t}: ${l.s}</option>`).join('')}</select></label>
<label>Mod <select id="gmo">${MODES.map((t, i) => `<option value="${i}" ${(s.mode || 0) === i ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
<p class="small muted" id="gmi"></p>
<label class="chk" id="gtl"><input type="checkbox" id="gt" ${s.tutor ? 'checked' : ''}> Hatamı maç sırasında, her kararımdan sonra göster</label>
<div class="row"><button class="btn pri" id="gs">Oyunu başlat</button></div></div>
${h.length ? `<h2>Son maçların</h2><div class="scroll"><table class="stack"><thead><tr><th>Tarih</th><th>Oyun</th><th>Seviye</th><th>Sonuç</th><th>Ortalama kayıp</th><th>Analiz</th></tr></thead><tbody>${h.map(x => `<tr><td>${new Date(x.t).toLocaleDateString('tr-TR')}</td><td>${ln(x.len)}${x.mode ? ' · turnuva' : ''}</td><td>${LEVELS[x.level].t}</td><td><b class="${x.to || x.me < x.op ? 'neg' : x.me > x.op ? 'pos' : ''}">${x.me}–${x.op}${x.to ? ' (süre)' : ''}</b></td><td>${x.n ? mE(x.loss / x.n) + ' mEMG / karar' : '—'}</td><td>${x.n ? `<button class="btn sm" data-h="${x.t}">Aç</button>` : '—'}</td></tr>`).join('')}</tbody></table></div>` : ''}</section>`;
    document.querySelectorAll('[data-h]').forEach(b => b.onclick = () => showMatch(+b.dataset.h));
    const info = () => {
      const t = +$('#gmo').value, n = +$('#gl').value; $('#gtl').hidden = t > 0;
      $('#gmi').textContent = !t ? 'Pip sayıları görünür, süre sınırı yok.' : `Pip sayıları ve değerlendirme maç bitene kadar gizli. ${n ? `Süren ${n * PER_POINT / 60000} dakika; her sırada ilk ${DELAY / 1000} saniye süreden düşmez. Süre biterse maçı kaybedersin; oyun sayfasından çıkınca saat durur.` : 'Para oyununda saat yoktur.'}${t === 2 ? ' Arada iki tarafın pip sayısı sorulur; o sırada saat durur.' : ''}`;
    };
    $('#gmo').onchange = $('#gl').onchange = info; info();
    $('#gs').onclick = () => {
      P.set = { len: +$('#gl').value, level: +$('#gv').value, tutor: $('#gt').checked, mode: +$('#gmo').value };
      P.G = { m: K.newMatch(P.set.len), level: P.set.level, mode: P.set.mode, tutor: P.set.tutor && !P.set.mode, clk: P.set.mode && P.set.len ? { left: P.set.len * PER_POINT, d: DELAY } : null, pq: { n: 0, ok: 0 }, wait: 4, n: 0, loss: 0, s: { mn: 0, ml: 0, cn: 0, cl: 0 }, errs: [], games: 0, log: [] };
      G = P.G; newGame(); save(); view();
    };
  }

  /* ---------- durum ---------- */
  // phase: roll (insan zar öncesi) | move (insan oynuyor) | cpu (motorun sırası) | take (motor double dedi) | end (oyun bitti) | over (maç bitti)
  // maç dosyası için hamle kaydı; eski sürümde başlamış maçta ve alıştırmada tutulmaz
  const rec = x => { if (G.log) G.log[G.log.length - 1].a.push(x); };
  function newGame() {
    if (G.log) G.log.push({ s: G.m.score.slice(), a: [] });
    let d; do d = [K.die(), K.die()]; while (d[0] === d[1]); // d[0] motorun, d[1] insanın açılış zarı
    G.b = BG.START.map(a => a.slice()); G.dice = d; G.feed = ''; G.games++;
    const me = d[1] > d[0];
    G.note = `Açılış zarı: sen ${d[1]}, motor ${d[0]}. ${me ? 'Sen başlıyorsun.' : 'Motor başlıyor.'}`;
    if (me) { turn(); begin(); } else G.phase = 'cpu';
  }
  function begin() { G.phase = 'move'; G.b0 = G.b; G.left = K.expand(G.dice); G.undo = []; sel = null; }
  // hata pozisyonundan alıştırma: tek oyun; maç geçmişine ve grafiğe yazılmaz. pr: { o, mine, t: hatanın maçı, level }
  function practice(pr) {
    const s = K.resume(pr.o, pr.mine === 'Take' || pr.mine === 'Pass');
    G = P.G = { m: s.m, b: s.b, dice: s.dice, phase: s.phase, level: pr.level, mode: 0, tutor: true, clk: null, n: 0, loss: 0, s: { mn: 0, ml: 0, cn: 0, cl: 0 }, errs: [], games: 1, feed: '', note: 'Alıştırma: hatayı yaptığın an.', pr };
    if (s.phase === 'move') begin();
    save(); window.scrollTo(0, 0); view();
  }
  function leave() { const t = G.pr.t; P.G = null; save(); showMatch(t); }
  function practiceEnd() {
    actions([{ t: 'Baştan dene', pri: 1, f: () => practice(G.pr) }, { t: 'Maç özetine dön', f: leave }], G.note);
  }
  function endGame(side, mult, how) {
    if (G.pr) {
      G.phase = 'pend'; G.dice = null;
      G.note = `${side ? 'Oyunu kazandın' : 'Oyunu motor kazandı'}${how || MULT[mult]}: ${G.m.cube * mult} puan. Alıştırma bitti, maç geçmişine yazılmaz.`; return;
    }
    const pts = G.m.cube * mult, over = K.settle(G.m, side, mult);
    G.phase = over ? 'over' : 'end'; G.dice = null;
    G.note = `${side ? 'Oyunu kazandın' : 'Oyunu motor kazandı'}${how || MULT[mult]}: ${pts} puan.${over ? (side ? ' Maç senin!' : ' Maçı motor aldı.') : G.m.crawford ? ' Sıradaki oyun Crawford: küp kullanılmaz.' : ''}`;
    if (over) G.t = finish();
  }
  const result = () => ({ t: Date.now(), len: G.m.len, level: G.level, me: G.m.score[1], op: G.m.score[0], n: G.n, loss: G.loss, ...(G.s || {}), errs: G.errs.slice(0, TOP), ...(G.log ? { log: G.log } : {}), ...(G.mode ? { mode: G.mode } : {}), ...(G.clk ? { tl: Math.ceil(G.clk.left / 1000) } : {}), ...(G.to ? { to: 1 } : {}), ...(G.pq && G.pq.n ? { pn: G.pq.n, pk: G.pq.ok } : {}) });
  const trim = l => l.map((h, i) => { if (!(h.errs || h.log) || i >= l.length - KEEP) return h; const c = { ...h }; delete c.errs; delete c.log; return c; });
  function finish() { const h = result(); P.hist = trim(P.hist.concat(h)); return h.t; }

  /* ---------- maç saati: yalnızca insanın karar anında ve sayfa görünürken işler ---------- */
  let ticking = false, last = 0, saved = 0;
  const turn = () => { if (G.clk) G.clk.d = DELAY; }; // sıra insana geçince ek süre yenilenir
  // süre tam bu anda bittiyse false döner: çağıran akış durmalı
  function clock(r, on) { tick(); if (!alive(r)) return false; ticking = on && !!G.clk; last = performance.now(); return true; }
  function tick() {
    const now = performance.now(), dt = Math.min(now - last, 1000); last = now; // askıya alınan sayfada geçen süre sayılmaz
    if (!ticking || !G || !G.clk || document.hidden || location.hash !== '#oyna') return;
    const c = G.clk, free = Math.min(c.d, dt); c.d -= free; c.left = Math.max(0, c.left - (dt - free));
    drawClock();
    if (c.left <= 0) return timeout();
    if (now - saved > 5000) { saved = now; save(); }
  }
  setInterval(() => tick(), 200);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (ticking) save(); } else last = performance.now(); });
  const mmss = ms => { const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function drawClock() {
    const e = $('#gk'); if (!e || !G.clk) return;
    e.textContent = mmss(G.clk.left); e.classList.toggle('low', G.clk.left < 30000);
    $('#gkd').textContent = ticking && G.clk.d > 0 ? `ek süre ${Math.ceil(G.clk.d / 1000)}` : ticking ? 'süren işliyor' : 'saat durdu';
  }
  function timeout() {
    ticking = false; const r = ++run; G.to = 1; G.phase = 'over'; G.dice = null; sel = null; G.feed = '';
    G.note = 'Süren doldu. Turnuva kuralına göre maçı kaybettin.'; G.t = finish(); go(r);
  }

  /* ---------- akış ---------- */
  function go(r) {
    if (!clock(r, false)) return; save(); draw();
    const c = { roll: humanRoll, move: humanMove, cpu: cpuTurn, take: humanTake, end: gameEnd, over: matchEnd, pend: practiceEnd }[G.phase];
    return c(r);
  }
  // turnuvada pip sayısı gizli; ara sıra sorulur, cevap maç özetine işlenir
  function askPip(r) {
    actions([], `${G.note ? G.note + ' ' : ''}Pip sorusu: iki tarafın pip sayısı kaç? Bardaki taş 25 sayılır. Saat durdu.`);
    $('#ga').innerHTML = `<form class="pipf" id="gp"><label>Sen (açık taşlar)<input id="gp1" type="number" inputmode="numeric" min="0" max="400" required></label><label>Motor (koyu taşlar)<input id="gp0" type="number" inputmode="numeric" min="0" max="400" required></label><button class="btn pri">Kontrol et</button><button type="button" class="btn ghost" id="gps">Geç</button></form>`;
    const end = t => { G.ask = false; G.wait = 4 + Math.floor(Math.random() * 4); G.note = t; go(r); };
    $('#gp').onsubmit = e => {
      e.preventDefault(); const a = +$('#gp1').value, b = +$('#gp0').value, x = BG.pip(G.b[1]), y = BG.pip(G.b[0]), ok = a === x && b === y;
      G.pq.n++; if (ok) G.pq.ok++;
      end(ok ? `✓ Pip doğru: sen ${x}, motor ${y}.` : `✗ Pip: sen ${x}, motor ${y}. Senin cevabın ${a} ve ${b}.`);
    };
    $('#gps').onclick = () => end('');
  }
  function humanRoll(r) {
    if (G.ask) return askPip(r);
    if (!clock(r, true)) return;
    const cd = K.canDouble(G.m, 1);
    actions([{ t: 'Zar at', pri: 1, f: () => decide(r, false) }].concat(cd ? [{ t: `Double (${G.m.cube * 2})`, f: () => decide(r, true) }] : []), G.note || 'Sıra sende.');
  }
  async function decide(r, dbl) {
    if (!clock(r, false)) return;
    const can = K.canDouble(G.m, 1);
    if (can) {
      actions([], dbl ? 'Motor double teklifini düşünüyor…' : 'Küp kararın değerlendiriliyor…'); await wait(30); if (!alive(r)) return;
    }
    if (can) cubeFeed(G.b, 1, dbl ? 'D' : 'ND');
    if (dbl) {
      rec('1D');
      const L = LEVELS[G.level], c = E.cube(G.b, L.ply, K.info(G.m, 1));
      if (c.dt + noise(L) / 2 <= c.dp) { rec('0T'); G.m.cube *= 2; G.m.owner = 0; turn(); G.note = `Motor take dedi. Küp ${G.m.cube}, motorda.`; }
      else { rec('0P'); endGame(1, 1, ' (motor pass dedi)'); return go(r); }
      return go(r); // take sonrası double eden zar atar
    }
    G.dice = [K.die(), K.die()]; G.note = ''; begin(); go(r);
  }
  function humanMove(r) {
    if (!clock(r, true)) return;
    const n = K.next(G.b, G.left), started = G.undo.length;
    const back = started ? [{ t: 'Geri al', f: () => { const u = G.undo.pop(); G.b = u.b; G.left = u.left; sel = null; go(r); } }] : [];
    if (!n.length) {
      return actions([{ t: started ? 'Hamleyi onayla' : 'Devam', pri: 1, f: () => confirm(r) }].concat(back), started ? 'Hamlen hazır.' : `${G.dice.join('-')} attın; oynanacak hamle yok.`);
    }
    if (sel != null && !n.some(s => s.f === sel)) sel = null;
    const T = sel == null ? null : K.targets(G.b, G.left, sel);
    const step = p => {
      if (T && T.has(p - 1)) T.get(p - 1).forEach(s => { G.undo.push({ b: G.b, left: G.left }); G.b = K.apply(G.b, s.f, s.t); G.left = K.without(G.left, s.d); });
      sel = null; go(r);
    };
    draw(n, T, p => {
      if (T && T.has(p - 1)) return step(p);
      sel = sel === p - 1 ? null : p - 1; humanMove(r);
    });
    const off = T && T.has(-1) ? [{ t: 'Dışarı topla', pri: 1, f: () => step(0) }] : [];
    actions(off.concat(back), `${G.note && !started ? G.note + ' ' : ''}Kalan zar: ${G.left.join(' · ')}. ${sel == null ? (G.b[1][24] ? 'Önce bardaki taşı gir.' : 'Oynayacağın taşı seç.') : 'Yeşil hanelerden birini seç.'}`);
  }
  async function confirm(r) {
    if (!clock(r, false)) return;
    if (G.undo.length) {
      actions([], 'Hamlen değerlendiriliyor…'); await wait(30); if (!alive(r)) return;
      moveFeed();
    } else rec(MAC.move(1, G.dice));
    G.undo = []; G.dice = null; G.note = '';
    const w = K.won(G.b); if (w) endGame(1, w); else G.phase = 'cpu';
    go(r);
  }
  async function cpuTurn(r) {
    const L = LEVELS[G.level], me = K.swap(G.b), inf = K.info(G.m, 0);
    if (!G.dice) {
      if (K.canDouble(G.m, 0) && !G.asked) {
        actions([], 'Motor düşünüyor…'); await wait(30); if (!alive(r)) return;
        const c = E.cube(me, L.ply, inf);
        if (c.cd !== 15 && Math.min(c.dt, c.dp) - c.nd + noise(L) / 2 > 1e-5) { rec('0D'); G.phase = 'take'; turn(); return go(r); }
      }
      G.dice = [K.die(), K.die()]; G.asked = false; save(); draw();
    }
    actions([], `${G.note ? G.note + ' ' : ''}Motor ${G.dice.join('-')} attı.`);
    await wait(1100); if (!alive(r)) return;
    const list = E.moves(me, G.dice[0], G.dice[1], L.ply, inf, L.noise ? 60 : 1);
    if (list.length) {
      const c = L.noise ? list.map(x => [x.eq + noise(L), x]).sort((a, b) => b[0] - a[0])[0][1] : list[0];
      let x = me; for (let i = 0; i < 8 && c.mv[i] >= 0; i += 2) x = K.apply(x, c.mv[i], c.mv[i + 1]);
      const txt = E.notation(me, c.mv), before = G.b, dice = G.dice.join('-');
      rec(MAC.move(0, G.dice, me, c.mv));
      // önce sonucu kaydet, sonra canlandır: sayfadan çıkılırsa oyun doğru yerden sürer
      G.b = K.swap(x); G.dice = null; G.note = `Motor ${dice}: ${txt}.`;
      const w = K.won(x); if (w) { const n = G.note; endGame(0, w); G.note = n + ' ' + G.note; } else toHuman();
      save(); actions([], `Motor ${dice}: ${txt}`);
      await BG.animate($('#gb'), before, txt, Object.assign(look(), { side: 0 })); if (!alive(r)) return;
    } else { rec(MAC.move(0, G.dice)); G.note = `Motor ${G.dice.join('-')} attı, oynayamadı.`; G.dice = null; toHuman(); }
    go(r);
  }
  function toHuman() { G.phase = 'roll'; turn(); if (G.mode === 2 && --G.wait <= 0) G.ask = true; }
  function humanTake(r) {
    if (!clock(r, true)) return;
    const act = async take => {
      if (!clock(r, false)) return;
      actions([], 'Kararın değerlendiriliyor…'); await wait(30); if (!alive(r)) return; cubeFeed(K.swap(G.b), 0, take ? 'T' : 'P');
      rec(take ? '1T' : '1P');
      if (take) { G.m.cube *= 2; G.m.owner = 1; G.asked = true; G.phase = 'cpu'; G.note = `Take dedin. Küp ${G.m.cube}, sende.`; }
      else endGame(0, 1, ' (pass dedin)');
      go(r);
    };
    actions([{ t: 'Take', pri: 1, f: () => act(true) }, { t: 'Pass', f: () => act(false) }], `Motor double dedi: küp ${G.m.cube * 2} olacak. Pass dersen ${G.m.cube} puan kaybedersin.`);
  }
  function gameEnd(r) { actions([{ t: 'Sonraki oyun', pri: 1, f: () => { newGame(); go(r); } }], G.note); }
  function matchEnd() {
    actions([{ t: 'Yeni maç', pri: 1, f: () => { P.G = null; save(); view(); } }], G.note);
    $('#gf').innerHTML = ''; report($('#ge'), P.hist.find(h => h.t === G.t) || result());
  }

  function noise(L) { return L.noise ? L.noise * (Math.random() + Math.random() + Math.random() - 1.5) : 0; }

  /* ---------- değerlendirme ---------- */
  const grade = l => l < .005 ? ['good', '✓ En iyi karar'] : l < .02 ? ['good', '✓ Çok yakın'] : l < .05 ? ['bad', 'Küçük hata'] : l < .1 ? ['bad', 'Hata'] : ['bad', 'Büyük hata'];
  function note(loss, html, err) {
    const [c, t] = grade(loss); G.n++; G.loss += loss;
    if (G.s) { const k = err.kind === 'move' ? 'm' : 'c'; G.s[k + 'n']++; G.s[k + 'l'] += loss; }
    if (G.tutor) G.feed = `<div class="reveal ${c}"><h3>${t}${loss >= .005 ? ` (−${mE(loss)} mEMG)` : ''}</h3>${html}</div>`;
    const o = loss >= .02 && APP.toOwn(err);
    if (o) { G.errs.push({ loss, no: G.games, mine: err.mine, o }); G.errs.sort((a, b) => b.loss - a.loss); G.errs.length = Math.min(G.errs.length, 20); }
  }
  function moveFeed() {
    const inf = K.info(G.m, 1), all = E.moves(G.b0, G.dice[0], G.dice[1], TUTOR, inf, ALL);
    const k = K.key(G.b), mine = all.find(x => { let y = G.b0; for (let i = 0; i < 8 && x.mv[i] >= 0; i += 2) y = K.apply(y, x.mv[i], x.mv[i + 1]); return K.key(y) === k; });
    if (mine) rec(MAC.move(1, G.dice, G.b0, mine.mv)); else delete G.log; // eksik kayıtla dosya verilmez
    if (!mine || all.length < 2) { G.feed = ''; return; } // zorunlu hamle karar sayılmaz
    const f = x => ({ m: E.notation(G.b0, x.mv), eq: x.eq, p: x.p, ply: x.ply }), best = f(all[0]), me = f(mine), loss = Math.max(0, best.eq - me.eq);
    const list = all.slice(0, 5).map(f); if (all.indexOf(mine) > 4) list[4] = me;
    note(loss, `<p>${G.dice.join('-')}: sen <b>${esc(me.m)}</b> (${eqf(me.eq)})${loss >= .0005 ? `, motorun tercihi <b>${esc(best.m)}</b> (${eqf(best.eq)})` : ''}.</p>`,
      { kind: 'move', b: G.b0, dice: G.dice.slice(), list, m: inf, ply: TUTOR, mine: me.m });
  }
  // b ve side: double hakkı olan taraf; a: D/ND (insanın double kararı) ya da T/P (insanın take kararı)
  function cubeFeed(b, side, a) {
    const inf = K.info(G.m, side), c = E.cube(b, TUTOR, inf), dbl = Math.min(c.dt, c.dp), opt = Math.max(c.nd, dbl);
    if (c.cd === 15) return;
    const loss = Math.max(0, a === 'D' ? opt - dbl : a === 'ND' ? opt - c.nd : a === 'T' ? c.dt - c.dp : c.dp - c.dt);
    if (a === 'ND' && loss < .005 && c.nd - dbl > .16) return; // açık "double yok" kararları sayılmaz
    const txt = E.CD[c.cd] || '', nm = { D: 'Double', ND: 'No double', T: 'Take', P: 'Pass' }[a];
    note(loss, `<p>Küp kararın: <b>${nm}</b>. Motor: <b>${esc(txt)}</b> (No double ${eqf(c.nd)}, Double/Take ${eqf(c.dt)}, Double/Pass ${eqf(c.dp)}).</p>`,
      { kind: 'cube', b: b.map(x => x.slice()), c, txt, m: inf, ply: TUTOR, mine: nm });
  }

  /* ---------- çizim ---------- */
  const look = () => ({ label: 'Oyun tahtası', cube: { v: G.m.cube === 1 && G.m.owner === -1 ? 64 : G.m.cube, pos: G.m.owner === 1 ? 'me' : G.m.owner === 0 ? 'opp' : 'mid' } });
  function shell() {
    $('#main').innerHTML = `<section class="wrap play"><h1 class="sr">Motora karşı oyna</h1><div class="gbar" id="gi"></div>
<div class="qboard"><div id="gb"></div><div class="dice" id="gd"></div></div>
<div class="gact"><p id="gm" role="status" aria-live="polite"></p><div class="row" id="ga"></div></div>
<div id="gf"></div><div id="ge"></div>
<div class="row end"><button class="btn sm ghost" id="gq">${G.pr ? 'Alıştırmayı bitir' : 'Maçı bırak'}</button></div></section>`;
    if (G.pr) $('#gq').onclick = leave; else
    $('#gq').onclick = () => {
      $('#gq').outerHTML = `<span id="gq">${G.m.len ? 'Maç silinecek, emin misin?' : 'Yarım kalan oyun sayılmaz; biten oyunların sonucu kaydedilir.'} <button class="btn sm" id="gy">Evet, bırak</button> <button class="btn sm ghost" id="gx">Vazgeç</button></span>`;
      $('#gx').onclick = view;
      $('#gy').onclick = () => { const t = !G.m.len && (G.games > 1 || G.phase === 'end') ? finish() : 0; P.G = null; save(); t ? showMatch(t) : view(); };
    };
    shown = '';
  }
  let shown = '', feedShown = null;
  function draw(n, T, pick) {
    const m = G.m;
    $('#gi').innerHTML = `<div><b>Sen ${m.score[1]}</b><span>${G.mode && G.phase !== 'over' ? 'pip gizli' : BG.pip(G.b[1]) + ' pip'}</span></div><div class="mid">${G.clk ? '<b class="clk" id="gk" role="timer"></b><span id="gkd"></span>' : ''}<span>${m.len ? m.len + ' puanlık maç' : 'Para oyunu'}${m.crawford ? ' · <b>Crawford</b>' : ''}</span><span>${LEVELS[G.level].t} · ${G.pr ? 'alıştırma' : G.games + '. oyun'}</span></div><div class="r"><b>Motor ${m.score[0]}</b><span>${G.mode && G.phase !== 'over' ? 'pip gizli' : BG.pip(G.b[0]) + ' pip'}</span></div>`;
    drawClock();
    const o = look(); o.hl = []; o.hit = [];
    if (T) { o.hl.push({ p: sel + 1 }); [...T.keys()].forEach(t => { if (t >= 0) o.hl.push({ p: t + 1, c: '#6ee7a0' }); o.hit.push({ p: t + 1, l: t < 0 ? 'Dışarı topla' : `${t + 1} numaralı haneye oyna` }); }); }
    if (n) [...new Set(n.map(s => s.f + 1))].forEach(p => { if (!o.hit.some(h => h.p === p)) o.hit.push({ p, l: p === 25 ? 'Bardaki taşı seç' : `${p} numaralı haneden oyna` }); });
    const gb = $('#gb'), had = gb.contains(document.activeElement); gb.innerHTML = BG.render(G.b, o);
    const act = t => { const e = t.closest && t.closest('[data-hit]'); if (e && pick) pick(+e.dataset.hit); };
    gb.onclick = e => act(e.target);
    gb.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('[data-hit]')) { e.preventDefault(); act(e.target); } };
    if (had && pick) { const f = gb.querySelector('[data-hit]'); if (f) f.focus({ preventScroll: true }); }
    const d = $('#gd'), k = G.dice ? G.phase + G.games + '/' + G.dice.join() : '';
    if (k !== shown) { shown = k; d.className = 'dice ' + (G.phase === 'cpu' ? 'onl' : 'onb'); if (G.dice) BG.roll(d, G.dice); else d.innerHTML = ''; }
    if (G.dice && G.phase === 'move') [...d.children].forEach((x, i) => x.classList.toggle('used', G.dice[0] === G.dice[1] ? G.left.length <= (1 - i) * 2 : !G.left.includes(G.dice[i])));
    $('#gf').innerHTML = G.feed || '';
    drawErrs();
  }
  const errList = l => `<ul class="errs">${l.map((e, i) => `<li><span>${G && G.pr ? '' : e.no + '. oyun · '}${e.o.k === 'move' ? `${e.o.x.dice.join('-')}: ${esc(e.mine)}` : `Küp: ${esc(e.mine)}`}</span><span class="neg">−${mE(e.loss)}</span><button class="btn sm" data-err="${i}">İncele</button></li>`).join('')}</ul><div id="gx1"></div>`;
  // h: hatanın bitmiş maçı; sürmekte olan maçta verilmez, çünkü alıştırma o maçın yerine geçerdi
  const bindErrs = (l, h) => document.querySelectorAll('[data-err]').forEach(b => b.onclick = () => inspect(l[+b.dataset.err], h));
  function drawErrs() {
    if (G.phase === 'over') return; // yerini maç özeti alır
    const k = G.errs.length + '/' + G.n; if (feedShown === k && $('#ge').innerHTML) return; feedShown = k;
    $('#ge').innerHTML = G.tutor && G.n ? `<h2>${G.pr ? 'Bu denemedeki kararların' : 'Bu maçtaki kararların'}</h2><p class="muted">${G.n} karar, ortalama kayıp <b>${mE(G.loss / G.n)} mEMG</b>.${G.errs.length ? ' En büyük hataların:' : ' Henüz hata yok.'}</p>${errList(G.errs)}` : '';
    bindErrs(G.errs);
  }

  /* ---------- maç özeti ---------- */
  function report(host, h) {
    const l = h.errs || [], tile = (v, t) => `<div><b>${v}</b><span>${t}</span></div>`, avg = (n, x) => n ? mE(x / n) : '—';
    host.innerHTML = `<h2>Maç özeti</h2>${h.n ? `<div class="stats big">${tile(`${h.me}–${h.op}`, h.to ? 'süre bitti, maç motorun' : 'sen – motor')}${tile(avg(h.n, h.loss), `mEMG / karar (${h.n} karar)`)}${h.mn != null ? tile(avg(h.mn, h.ml), `hamle (${h.mn})`) + tile(avg(h.cn, h.cl), `küp (${h.cn})`) : ''}${h.tl != null && !h.to ? tile(mmss(h.tl * 1000), 'kalan süre') : ''}${h.pn ? tile(`${h.pk}/${h.pn}`, 'pip sayımı') : ''}</div>
<p class="muted small">Karar başına ortalama kayıp; küçük olan iyidir. Zorunlu hamleler ve açık "double yok" kararları sayılmaz. Değerlendirme ${TUTOR}-ply.</p>` : '<p>Bu maçta değerlendirilen karar yok.</p>'}
${l.length ? `<div class="row"><button class="btn pri" id="gz">Hatalarımdan sınav (${l.length} soru)</button><span class="small muted" id="gzt" role="status"></span></div><p class="small muted">Sorular Kendi pozisyonlarım'a eklenir, cevapların Gelişim sayfasına işlenir.</p><h3>En büyük hataların</h3>${errList(l)}` : h.n ? '<p>Bu maç için saklanan hata yok (yalnızca 20 mEMG ve üstü saklanır).</p>' : ''}
${h.log ? '<h3>Bilgisayarda incele</h3><p class="small muted">Maçın bütün hamlelerini .mat dosyası olarak al; GNU Backgammon\'da Dosya > Aç ile açıp daha derin analiz yapabilirsin.</p><div class="row"><button class="btn" id="gmat">Maç dosyasını al</button><span class="small muted" id="gmatt" role="status"></span></div>' : ''}`;
    if (h.log) $('#gmat').onclick = async () => { $('#gmatt').textContent = await APP.giveFile(new File([MAC.format(h)], MAC.name(h), { type: 'text/plain' }), 'Maç dosyası'); };
    bindErrs(l, P.hist.includes(h) ? h : null);
    if ($('#gz')) $('#gz').onclick = () => { if (!APP.quiz(l.map(e => e.o), 'Maç hataların')) $('#gzt').textContent = 'Sorular kaydedilemedi: depolama alanı dolu ya da kapalı.'; };
  }
  function showMatch(t) {
    const h = P.hist.find(x => x.t === t); if (!h) return view();
    run++; window.scrollTo(0, 0);
    $('#main').innerHTML = `<section class="wrap"><p class="crumb"><button class="link" id="gbk">← Oyna</button></p><h1>${new Date(h.t).toLocaleDateString('tr-TR')} · ${h.len ? h.len + ' puanlık maç' : 'Para oyunu'}</h1><p class="muted">Rakip seviyesi: ${LEVELS[h.level].t}${h.mode ? ' · Turnuva modu' : ''}</p><div id="ge"></div></section>`;
    $('#gbk').onclick = view; report($('#ge'), h);
  }
  function inspect(e, from) {
    const h = $('#gx1'), x = e.o.x, mv = e.o.k === 'move', c = x.cube || { v: 1, owner: -1 }, s = x.score;
    const o = { label: 'Hata pozisyonu', cube: { v: c.v === 1 && c.owner === -1 ? 64 : c.v, pos: c.owner === 1 ? 'me' : c.owner === 0 ? 'opp' : 'mid' } };
    const best = mv ? 0 : Math.max(x.nd, Math.min(x.dt, x.dp)), motor = e.mine === 'Take' || e.mine === 'Pass';
    h.innerHTML = `<div class="card"><h3>${mv ? `${x.dice.join('-')} atışı` : 'Küp kararı: ' + esc(e.mine)}</h3><p class="muted">${motor ? 'Tahta double diyen motorun gözünden: açık taşlar motorun. ' : ''}${s ? `Skor: ${motor ? 'motor' : 'sen'} ${s.me}-away, ${motor ? 'sen' : 'motor'} ${s.opp}-away${s.craw ? ' (Crawford)' : ''}.` : 'Para oyunu.'}</p>
<div id="gxb">${BG.render(x.b, o)}</div>
<div class="scroll"><table><thead><tr><th class="name">${mv ? 'Hamle' : 'Seçenek'}</th><th>Equity</th><th>Fark</th></tr></thead><tbody>${mv ? x.h.map((y, i) => `<tr class="${y.m === e.mine ? 'me' : ''}"><td class="name"><button class="link" data-mv="${i}">${esc(y.m)}</button></td><td>${eqf(y.eq)}</td><td>${i ? eqf(y.eq - x.h[0].eq) : '0'}</td></tr>`).join('') :
        [['No double', x.nd], ['Double / Take', x.dt], ['Double / Pass', x.dp]].map(([t, v]) => `<tr><td class="name">${t}</td><td>${eqf(v)}</td><td>${eqf(v - best)}</td></tr>`).join('')}</tbody></table></div>
<div class="row">${from ? '<button class="btn sm pri" id="gxp">Buradan oyna</button>' : ''}<button class="btn sm ${from ? '' : 'pri'}" id="gxs">Soru olarak kaydet</button><button class="btn sm ghost" id="gxc">Kapat</button><span class="small muted" id="gxt" role="status"></span></div></div>`;
    document.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => BG.animate($('#gxb'), x.b, x.h[+b.dataset.mv].m, o));
    $('#gxs').onclick = () => { const id = APP.addRec(e.o); $('#gxt').textContent = id ? 'Kaydedildi: Sınavlar > Kendi pozisyonlarım.' : 'Kaydedilemedi.'; if (id) $('#gxs').disabled = true; };
    if (from) $('#gxp').onclick = () => practice({ o: e.o, mine: e.mine, t: from.t, level: Math.max(2, from.level) }); // en az İleri: rakip bilerek hata yapmasın
    $('#gxc').onclick = () => { h.innerHTML = ''; };
    h.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  function actions(list, msg) {
    $('#gm').textContent = msg || '';
    const a = $('#ga'), onBoard = $('#gb').contains(document.activeElement);
    a.innerHTML = list.map((x, i) => `<button class="btn ${x.pri ? 'pri' : ''}" data-act="${i}">${esc(x.t)}</button>`).join('');
    a.querySelectorAll('[data-act]').forEach((b, i) => b.onclick = () => { a.querySelectorAll('button').forEach(z => z.disabled = true); list[i].f(); });
    const p = a.querySelector('.pri'); if (p && !onBoard) p.focus({ preventScroll: true });
  }
  // yedek için maç sonuçları; kaydedilemezse hata verir ve eski liste kalır
  const history = () => P.hist;
  function setHistory(h) { h = trim(h); localStorage.setItem(KEY, JSON.stringify(Object.assign({}, P, { hist: h }))); P.hist = h; }
  return { view, history, setHistory };
})();
