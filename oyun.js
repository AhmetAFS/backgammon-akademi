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
  // oyuncu kartları: solda kullanıcı (açık taşlar), sağda rakip (koyu taşlar)
  const disc = (k, t) => { const c = AYAR.taslar()[k]; return `<i class="av ${k}" aria-hidden="true" style="font-style:normal;background:radial-gradient(circle at 38% 32%,${c.slice(0, 3)});color:${c[5]};border-color:${c[3]}">${esc(t)}</i>`; };
  const card = (k, name, sub, score, turn) => `<div class="pl ${k === 'd' ? 'r' : ''} ${turn ? 'turn' : ''}">${disc(k, k === 'l' ? AYAR.harf() : name[0].toLocaleUpperCase('tr'))}<div><b>${esc(name)}</b><span>${sub}</span></div><strong>${score}</strong></div>`;
  const LEVELS = [
    { t: 'Başlangıç', s: 'sık hata yapar', ply: 0, noise: .12 }, { t: 'Orta', s: 'arada hata yapar', ply: 0, noise: .045 },
    { t: 'İleri', s: '0-ply, bilerek hata yapmaz', ply: 0, noise: 0 }, { t: 'Usta', s: '2-ply, en güçlü', ply: 2, noise: 0 }];
  // mod: 0 antrenman, 1 turnuva (saat var, pip ve değerlendirme gizli), 2 turnuva + arada pip soruları
  const MODES = ['Antrenman', 'Turnuva', 'Turnuva + pip soruları'], POINT = [60, 90, 120, 150, 180], WAIT = [0, 5, 8, 10, 12, 15]; // puan başına süre ve ek süre seçenekleri (saniye)
  const MULT = { 1: '', 2: ' (gammon)', 3: ' (backgammon)' };
  let P = { G: null, hist: [], set: { len: 5, level: 2, tutor: true, mode: 0, pp: 120, dl: 12 } };
  try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.set) P = Object.assign(P, x, { set: Object.assign({}, P.set, x.set) }); } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { } };
  let run = 0, sel = null, E = null, tap = { p: -1, t: 0 }, auto = { p: [], t: 0 }; // tap: tahtada son dokunulan hane; auto: son otomatik hamlenin haneleri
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
    const s = P.set, h = P.hist.slice(-KEEP).sort((a, b) => b.t - a.t), ln = n => n ? n + ' puanlık maç' : 'Para oyunu (sınırsız)';
    $('#main').innerHTML = `<section class="wrap"><h1>Motora karşı oyna</h1>
<p class="lead">GNU Backgammon'a karşı küp ve Crawford kuralıyla tam maç. Kararların değerlendirilir; maç bitince hatalarını görür, onlardan sınav çözersin. İnternet gerekmez.</p>
<div class="card"><div class="grid2 gset">
<label>Oyun <select id="gl">${[1, 3, 5, 7, 9, 11, 0].map(n => `<option value="${n}" ${s.len === n ? 'selected' : ''}>${ln(n)}</option>`).join('')}</select></label>
<label>Rakip seviyesi <select id="gv">${LEVELS.map((l, i) => `<option value="${i}" ${s.level === i ? 'selected' : ''}>${l.t}: ${l.s}</option>`).join('')}</select></label>
<label>Mod <select id="gmo">${MODES.map((t, i) => `<option value="${i}" ${(s.mode || 0) === i ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
<label class="gck">Puan başına süre <select id="gpp">${POINT.map(v => `<option value="${v}" ${s.pp === v ? 'selected' : ''}>${v < 120 ? v + ' saniye' : String(v / 60).replace('.', ',') + ' dakika'}</option>`).join('')}</select></label>
<label class="gck">Her sırada ek süre <select id="gdl">${WAIT.map(v => `<option value="${v}" ${s.dl === v ? 'selected' : ''}>${v ? v + ' saniye' : 'yok'}</option>`).join('')}</select></label></div>
<p class="small muted" id="gmi"></p>
<label class="chk" id="gtl"><input type="checkbox" id="gt" ${s.tutor ? 'checked' : ''}> Hatamı maç sırasında, her kararımdan sonra göster</label>
<div class="row"><button class="btn pri" id="gs">Oyunu başlat</button></div></div>
<div class="card"><h3>Dışarıdan maç yükle</h3><p>Başka yerde oynadığın maçın .mat dosyasını yükle; kararların burada değerlendirilir, hataların sınava ve günlük çalışmaya girer.</p><div class="row"><button class="btn" id="imb">Dosya seç</button><input type="file" id="imf" aria-label="Maç dosyası" hidden></div><p class="small" id="ims" role="status"></p><div class="row" id="imw"></div></div>
${h.length ? `<h2>Son maçların</h2><div class="scroll"><table class="stack"><thead><tr><th>Tarih</th><th>Oyun</th><th>Rakip</th><th>Sonuç</th><th>Ortalama kayıp</th><th>Analiz</th></tr></thead><tbody>${h.map(x => `<tr><td>${new Date(x.t).toLocaleDateString('tr-TR')}</td><td>${ln(x.len)}${x.mode ? ' · turnuva' : ''}</td><td>${x.ext ? esc(x.ext) : LEVELS[x.level].t}</td><td><b class="${x.to || x.me < x.op ? 'neg' : x.me > x.op ? 'pos' : ''}">${x.me}–${x.op}${x.to ? ' (süre)' : ''}</b></td><td>${x.n ? mE(x.loss / x.n) + ' mEMG / karar' : '—'}</td><td>${x.n ? `<button class="btn sm" data-h="${x.t}">Aç</button>` : '—'}</td></tr>`).join('')}</tbody></table></div>` : ''}</section>`;
    document.querySelectorAll('[data-h]').forEach(b => b.onclick = () => showMatch(+b.dataset.h));
    $('#imb').onclick = () => $('#imf').click(); $('#imf').onchange = () => { const f = $('#imf').files[0]; $('#imf').value = ''; importFile(f); };
    const info = () => {
      const t = +$('#gmo').value, n = +$('#gl').value; $('#gtl').hidden = t > 0;
      const tot = n * $('#gpp').value, dl = +$('#gdl').value; document.querySelectorAll('.gck').forEach(e => e.hidden = !t || !n);
      $('#gmi').textContent = !t ? 'Pip sayıları görünür, süre sınırı yok.' : `Pip sayıları ve değerlendirme maç bitene kadar gizli. ${n ? `Toplam süren ${mmss(tot * 1000)}${dl ? `; her sırada ilk ${dl} saniye süreden düşmez` : ''}. Süre biterse maçı kaybedersin; oyun sayfasından çıkınca saat durur.` : 'Para oyununda saat yoktur.'}${t === 2 ? ' Arada iki tarafın pip sayısı sorulur; o sırada saat durur.' : ''}`;
    };
    $('#gmo').onchange = $('#gl').onchange = $('#gpp').onchange = $('#gdl').onchange = info; info();
    $('#gs').onclick = () => {
      P.set = { len: +$('#gl').value, level: +$('#gv').value, tutor: $('#gt').checked, mode: +$('#gmo').value, pp: +$('#gpp').value, dl: +$('#gdl').value };
      P.G = { m: K.newMatch(P.set.len), level: P.set.level, mode: P.set.mode, tutor: P.set.tutor && !P.set.mode, clk: P.set.mode && P.set.len ? { left: P.set.len * P.set.pp * 1000, d: P.set.dl * 1000, dl: P.set.dl * 1000 } : null, pq: { n: 0, ok: 0 }, wait: 4, n: 0, loss: 0, s: { mn: 0, ml: 0, cn: 0, cl: 0 }, errs: [], games: 0, log: [], by: {} };
      G = P.G; newGame(); save(); view();
    };
  }

  /* ---------- durum ---------- */
  // phase: roll (insan zar öncesi) | move (insan oynuyor) | cpu (motorun sırası) | take (motor double dedi) | end (oyun bitti) | over (maç bitti)
  // maç dosyası için hamle kaydı; eski sürümde başlamış maçta ve alıştırmada tutulmaz
  const rec = x => { if (G.log) G.log[G.log.length - 1].a.push(x); };
  function newGame() {
    delete G.son; RAKIP.hal('sakin');
    if (G.log) G.log.push({ s: G.m.score.slice(), a: [] });
    let d; do d = [K.die(), K.die()]; while (d[0] === d[1]); // d[0] motorun, d[1] insanın açılış zarı
    G.b = BG.START.map(a => a.slice()); G.dice = d; G.feed = ''; G.games++;
    const me = d[1] > d[0];
    G.note = `Açılış zarı: sen ${d[1]}, motor ${d[0]}. ${me ? 'Sen başlıyorsun.' : 'Motor başlıyor.'}`;
    if (me) { turn(); begin(); } else G.phase = 'cpu';
  }
  function begin() { G.phase = 'move'; G.b0 = G.b; G.left = K.expand(G.dice); G.undo = []; sel = null; }
  // hata pozisyonundan alıştırma: tek oyun; maç geçmişine ve grafiğe yazılmaz. pr: { o, mine, t: hatanın maçı, level }
  // pr.t: hatanın maçı; Analiz sayfasından gelen pozisyonda 0
  function practice(pr) {
    const s = K.resume(pr.o, pr.mine === 'Take' || pr.mine === 'Pass');
    G = P.G = { m: s.m, b: s.b, dice: s.dice, phase: s.phase, level: pr.level, mode: 0, tutor: true, clk: null, n: 0, loss: 0, s: { mn: 0, ml: 0, cn: 0, cl: 0 }, errs: [], games: 1, feed: '', note: pr.t ? 'Alıştırma: hatayı yaptığın an.' : 'Alıştırma: Analiz\'de kurduğun pozisyon.', pr };
    if (s.phase === 'move') begin();
    save(); window.scrollTo(0, 0); if (location.hash === '#oyna') view(); else location.hash = '#oyna';
  }
  const busy = () => !!P.G && !P.G.pr && P.G.phase !== 'over', score = () => busy() ? [P.G.m.score[1], P.G.m.score[0]] : null; // sürmekte olan maç var
  function leave() { const t = G.pr.t; P.G = null; save(); if (t) showMatch(t); else location.hash = '#analiz'; }
  function practiceEnd() {
    actions([{ t: 'Baştan dene', pri: 1, f: () => practice(G.pr) }, { t: G.pr.t ? 'Maç özetine dön' : 'Analize dön', f: leave }], G.note);
  }
  function endGame(side, mult, how) {
    G.son = side; RAKIP.hal(side ? 'uzul' : 'sevin'); // oyunu kazanan taraf
    if (G.pr) {
      G.phase = 'pend'; G.dice = null;
      G.note = `${side ? AYAR.hey('Oyunu kazandın') : 'Oyunu motor kazandı'}${how || MULT[mult]}: ${G.m.cube * mult} puan. Alıştırma bitti, maç geçmişine yazılmaz.`; return;
    }
    const pts = G.m.cube * mult, over = K.settle(G.m, side, mult);
    G.phase = over ? 'over' : 'end'; G.dice = null;
    G.note = `${side ? AYAR.hey('Oyunu kazandın') : 'Oyunu motor kazandı'}${how || MULT[mult]}: ${pts} puan.${over ? (side ? ' Maç senin, tebrikler!' : ' Maçı motor aldı.') : G.m.crawford ? ' Sıradaki oyun Crawford: küp kullanılmaz.' : ''}`;
    AYAR.cal(side ? 'kazan' : 'kaybet'); if (over) G.t = finish();
  }
  const result = () => ({ t: Date.now(), len: G.m.len, level: G.level, me: G.m.score[1], op: G.m.score[0], n: G.n, loss: G.loss, ...(G.s || {}), errs: G.errs.slice(0, TOP), ...(G.by ? { by: G.by } : {}), ...(G.log ? { log: G.log } : {}), ...(G.mode ? { mode: G.mode } : {}), ...(G.clk ? { tl: Math.ceil(G.clk.left / 1000) } : {}), ...(G.to ? { to: 1 } : {}), ...(G.pq && G.pq.n ? { pn: G.pq.n, pk: G.pq.ok } : {}) });
  const trim = l => l.map((h, i) => { if (!(h.errs || h.log) || i >= l.length - KEEP) return h; const c = { ...h }; delete c.errs; delete c.log; return c; });
  function finish() { const h = result(); P.hist = trim(P.hist.concat(h)); return h.t; }

  /* ---------- maç saati: yalnızca insanın karar anında ve sayfa görünürken işler ---------- */
  let ticking = false, last = 0, saved = 0;
  const turn = () => { if (G.clk) G.clk.d = G.clk.dl != null ? G.clk.dl : 12000; }; // sıra insana geçince ek süre yenilenir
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
      rec('1D'); AYAR.cal('kup');
      const L = LEVELS[G.level], c = E.cube(G.b, L.ply, K.info(G.m, 1));
      if (c.dt + noise(L) / 2 <= c.dp) { rec('0T'); RAKIP.de('Take.'); G.m.cube *= 2; G.m.owner = 0; turn(); G.note = `Motor take dedi. Küp ${G.m.cube}, motorda.`; }
      else { rec('0P'); RAKIP.de('Pass.'); endGame(1, 1, ' (motor pass dedi)'); return go(r); }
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
    const step = (p, X = T) => {
      if (X && X.has(p - 1)) X.get(p - 1).forEach(s => { G.undo.push({ b: G.b, left: G.left }); const bar = G.b[0][24]; G.b = K.apply(G.b, s.f, s.t); G.left = K.without(G.left, s.d); AYAR.cal(G.b[0][24] > bar ? 'kir' : 'tas'); if (G.b[0][24] > bar) RAKIP.hal('uzul', 2600); });
      sel = null; go(r);
    };
    draw(n, T, p => {
      // otomatik oynanan taşa çift dokunuşun ikincisi ya da hedefe alışkanlıkla dokunuş ikinci bir taşı oynatmasın
      if (auto.p.includes(p) && performance.now() - auto.t < 500) return;
      if (T && T.has(p - 1)) { tap.p = -1; return step(p); }
      // aynı taşa art arda iki dokunuş: toplanabiliyorsa dışarı alınır
      const now = performance.now(), twice = (tap.p === p && now - tap.t < 600) || (sel === p - 1 && T && T.size === 1), X = twice ? K.targets(G.b, G.left, p - 1) : null; tap = { p, t: now };
      if (X && X.has(-1)) { tap.p = -1; return step(0, X); }
      if (sel !== p - 1 && AYAR.get().otoOyna) {
        const t = K.only(G.b, G.left, p - 1);
        if (t != null) { auto = { p: [p, t + 1], t: now }; tap.p = -1; return step(t + 1, K.targets(G.b, G.left, p - 1)); }
      }
      sel = sel === p - 1 ? null : p - 1; humanMove(r);
    });
    const off = T && T.has(-1) ? [{ t: 'Dışarı topla', pri: 1, f: () => step(0) }] : [];
    actions(off.concat(back), `${G.note && !started ? G.note + ' ' : ''}Kalan zar: ${G.left.join(' · ')}. ${sel == null ? (G.b[1][24] ? 'Önce bardaki taşı gir.' : n.some(s => s.t < 0) ? 'Oynayacağın taşı seç; toplamak için taşa çift dokun.' : 'Oynayacağın taşı seç.') : off.length && T.size === 1 ? 'Toplamak için aynı taşa yeniden dokun ya da düğmeye bas.' : 'Yeşil hanelerden birini seç.'}`);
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
    RAKIP.hal('dusun');
    const L = LEVELS[G.level], me = K.swap(G.b), inf = K.info(G.m, 0);
    if (!G.dice) {
      if (K.canDouble(G.m, 0) && !G.asked) {
        actions([], 'Motor düşünüyor…'); await wait(30); if (!alive(r)) return;
        const c = E.cube(me, L.ply, inf);
        if (c.cd !== 15 && Math.min(c.dt, c.dp) - c.nd + noise(L) / 2 > 1e-5) { rec('0D'); AYAR.cal('kup'); RAKIP.hal('sakin'); RAKIP.de('Double!'); G.phase = 'take'; turn(); return go(r); }
      }
      G.dice = [K.die(), K.die()]; G.asked = false; save(); draw();
    }
    actions([], `${G.note ? G.note + ' ' : ''}Motor ${G.dice.join('-')} attı.`);
    await wait(Math.max(400, 1100 * AYAR.hiz())); if (!alive(r)) return;
    const list = E.moves(me, G.dice[0], G.dice[1], L.ply, inf, L.noise ? 60 : 1);
    if (list.length) {
      const c = L.noise ? list.map(x => [x.eq + noise(L), x]).sort((a, b) => b[0] - a[0])[0][1] : list[0];
      let x = me; for (let i = 0; i < 8 && c.mv[i] >= 0; i += 2) x = K.apply(x, c.mv[i], c.mv[i + 1]);
      const txt = E.notation(me, c.mv), before = G.b, dice = G.dice.join('-');
      rec(MAC.move(0, G.dice, me, c.mv));
      // önce sonucu kaydet, sonra canlandır: sayfadan çıkılırsa oyun doğru yerden sürer
      G.b = K.swap(x); G.dice = null; G.note = `Motor ${dice}: ${txt}.`;
      const w = K.won(x); if (w) { const n = G.note; endGame(0, w); G.note = n + ' ' + G.note; } else toHuman();
      if (G.son == null) RAKIP.hal('sakin');
      save(); actions([], `Motor ${dice}: ${txt}`);
      await BG.animate($('#gb'), before, txt, Object.assign(look(), { side: 0 })); if (!alive(r)) return;
      if (G.son == null && txt.includes('*')) RAKIP.hal('sevin', 2600);
    } else { RAKIP.hal('sakin'); rec(MAC.move(0, G.dice)); G.note = `Motor ${G.dice.join('-')} attı, oynayamadı.`; G.dice = null; toHuman(); }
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
  // oyunu verme: motor, konumuna göre hak ettiği en az puanı ister; onaylanırsa oyun biter, sıradaki oyuna geçilir
  const canResign = () => !G.pr && !G.ask && (G.phase === 'roll' || G.phase === 'move');
  async function resign() {
    if (!E || !canResign()) return;
    const r = ++run; sel = null; if (!clock(r, false)) return; // süren değerlendirme durur, vazgeçilirse kaldığı yerden sürer
    draw(); $('#gr').hidden = true; actions([], 'Motor teklifini değerlendiriyor…'); await wait(30); if (!alive(r)) return;
    const b = G.phase === 'move' ? G.b0 : G.b, opt = c => Math.max(c.nd, Math.min(c.dt, c.dp));
    const l = G.phase === 'move' ? E.moves(b, G.dice[0], G.dice[1], TUTOR, K.info(G.m, 1), 1) : [];
    let eq, win; // motorun beklentisi, senin kazanma şansın
    if (l.length) { eq = -l[0].eq; win = l[0].p[0]; }
    else if (G.phase === 'move') { const c = E.cube(K.swap(b), TUTOR, K.info(G.m, 0)); eq = opt(c); win = 1 - c.p[0]; }
    else { const c = E.cube(b, TUTOR, K.info(G.m, 1)); eq = -opt(c); win = c.p[0]; }
    const k = K.resign(eq, G.m, 0, b, APP.mwc), pts = G.m.cube * k, last = G.m.len && G.m.score[0] + pts >= G.m.len;
    if (!clock(r, true)) return;
    actions([{ t: 'Evet, oyunu ver', pri: 1, f: () => {
      if (!clock(r, false)) return;
      G.b = b; G.undo = []; G.feed = ''; endGame(0, k, ` (oyunu verdin${k > 1 ? ',' + MULT[k].replace(/[()]/g, '') : ''})`); go(r);
    } }, { t: 'Vazgeç', f: () => go(r) }], `Oyunu verirsen motor ${pts} puan alır${k > 1 ? ` (${MULT[k].replace(/[ ()]/g, '')}; konumu daha azını kabul etmeyecek kadar iyi)` : ''}.${last ? ' Bu, maçı da kaybettirir.' : ''}${G.mode ? '' : ` Kazanma şansın %${(win * 100).toFixed(win < .1 ? 1 : 0).replace('.', ',')}.`}`);
  }
  function gameEnd(r) { actions([{ t: 'Sonraki oyun', pri: 1, f: () => { newGame(); go(r); } }], G.note); }
  function matchEnd() {
    actions([{ t: 'Yeni maç', pri: 1, f: () => { P.G = null; save(); view(); } }], G.note);
    $('#gf').innerHTML = ''; report($('#ge'), P.hist.find(h => h.t === G.t) || result());
  }

  function noise(L) { return L.noise ? L.noise * (Math.random() + Math.random() + Math.random() - 1.5) : 0; }

  /* ---------- değerlendirme ---------- */
  const grade = l => l < .005 ? ['good', '✓ En iyi karar'] : l < .02 ? ['good', '✓ Çok yakın'] : l < .05 ? ['bad', 'Küçük hata'] : l < .1 ? ['bad', 'Hata'] : ['bad', 'Büyük hata'];
  // kararı T'nin (süren maç ya da yüklenen maç) toplamlarına ekler; tür: hamlede tema, küpte D/ND/T/P
  function tally(T, loss, err) {
    T.n++; T.loss += loss;
    if (T.s) { const k = err.kind === 'move' ? 'm' : 'c'; T.s[k + 'n']++; T.s[k + 'l'] += loss; }
    if (T.by) { const k = err.kind === 'move' ? 'h-' + APP.themeOf(err.b) : err.a, x = T.by[k] = T.by[k] || [0, 0, 0]; x[0]++; x[1] += loss; if (loss >= .02) x[2]++; }
    const o = loss >= .02 && APP.toOwn(err);
    if (o) { T.errs.push({ loss, no: T.games, mine: err.mine, o }); T.errs.sort((a, b) => b.loss - a.loss); T.errs.length = Math.min(T.errs.length, 20); }
  }
  function note(loss, html, err) {
    const [c, t] = grade(loss); tally(G, loss, err);
    if (G.tutor) G.feed = `<div class="reveal ${c}"><h3>${t}${loss >= .005 ? ` (−${mE(loss)} mEMG)` : ''}</h3>${html}</div>`;
  }
  // b0'dan after'a götüren hamlenin değerlendirmesi; tek seçenek varsa karar sayılmaz (loss yok)
  function judgeMove(b0, dice, after, inf) {
    const all = E.moves(b0, dice[0], dice[1], TUTOR, inf, ALL), k = K.key(after), mine = all.find(x => { let y = b0; for (let i = 0; i < 8 && x.mv[i] >= 0; i += 2) y = K.apply(y, x.mv[i], x.mv[i + 1]); return K.key(y) === k; });
    if (!mine || all.length < 2) return mine ? { mv: mine.mv } : null;
    const f = x => ({ m: E.notation(b0, x.mv), eq: x.eq, p: x.p, ply: x.ply }), best = f(all[0]), me = f(mine), loss = Math.max(0, best.eq - me.eq);
    const list = all.slice(0, 5).map(f); if (all.indexOf(mine) > 4) list[4] = me;
    return { mv: mine.mv, loss, best, me, err: { kind: 'move', b: b0, dice: dice.slice(), list, m: inf, ply: TUTOR, mine: me.m } };
  }
  // b, inf: double hakkı olan tarafın gözünden; a: D/ND (kendi double kararı) ya da T/P (rakibin double'ına cevap). Karar sayılmıyorsa null
  function judgeCube(b, inf, a) {
    const c = E.cube(b, TUTOR, inf), dbl = Math.min(c.dt, c.dp), opt = Math.max(c.nd, dbl);
    if (c.cd === 15) return null;
    const loss = Math.max(0, a === 'D' ? opt - dbl : a === 'ND' ? opt - c.nd : a === 'T' ? c.dt - c.dp : c.dp - c.dt);
    if (a === 'ND' && loss < .005 && c.nd - dbl > .16) return null; // açık "double yok" kararları sayılmaz
    const txt = E.CD[c.cd] || '', nm = { D: 'Double', ND: 'No double', T: 'Take', P: 'Pass' }[a];
    return { loss, c, txt, nm, err: { kind: 'cube', a, b: b.map(x => x.slice()), c, txt, m: inf, ply: TUTOR, mine: nm } };
  }
  function moveFeed() {
    const r = judgeMove(G.b0, G.dice, G.b, K.info(G.m, 1));
    if (r) rec(MAC.move(1, G.dice, G.b0, r.mv)); else delete G.log; // eksik kayıtla dosya verilmez
    if (!r || r.loss == null) { G.feed = ''; return; }
    note(r.loss, `<p>${G.dice.join('-')}: sen <b>${esc(r.me.m)}</b> (${eqf(r.me.eq)})${r.loss >= .0005 ? `, motorun tercihi <b>${esc(r.best.m)}</b> (${eqf(r.best.eq)})` : ''}.</p>${G.tutor && r.loss >= .02 ? NEDEN.html(NEDEN.move(G.b0, r.me, r.best)) : ''}`, r.err);
  }
  function cubeFeed(b, side, a) {
    const r = judgeCube(b, K.info(G.m, side), a); if (!r) return;
    note(r.loss, `<p>Küp kararın: <b>${r.nm}</b>. Motor: <b>${esc(r.txt)}</b> (No double ${eqf(r.c.nd)}, Double/Take ${eqf(r.c.dt)}, Double/Pass ${eqf(r.c.dp)}).</p>`, r.err);
  }

  // maç kaydını adım adım yürütür: { no: oyun, me, k: atış ve hamle ya da D/T/P, b, m: o andaki maç durumu, last: oyunun son adımı }
  function* walk(x) {
    const m = K.newMatch(x.len); let no = 0;
    for (const g of x.log) {
      no++; m.score = g.s.slice(); m.cube = 1; m.owner = -1; m.crawford = MAC.crawford(x.len, g.s, m.crawfordDone); if (m.crawford) m.crawfordDone = true;
      let b = BG.START;
      for (let i = 0; i < g.a.length; i++) {
        const me = g.a[i][0] === '1', k = g.a[i].slice(1);
        yield { no, me, k, b, m: { ...m, score: m.score.slice() }, last: i === g.a.length - 1 };
        if (k === 'T') { m.cube *= 2; m.owner = me ? 1 : 0; }
        else if (k.length > 1) { const y = MAC.play(me ? b : K.swap(b), k); b = me ? y : K.swap(y); }
      }
    }
  }
  // kullanıcının o adımdaki kararları (hamleden önce verilmeyen double da bir karardır)
  function judge(q) {
    if (!q.me) return [];
    const { b, k, m } = q, i1 = K.info(m, 1);
    const l = k === 'D' ? [judgeCube(b, i1, 'D')] : k === 'T' || k === 'P' ? [judgeCube(K.swap(b), K.info(m, 0), k)]
      : [K.canDouble(m, 1) ? judgeCube(b, i1, 'ND') : null, k.length > 2 ? judgeMove(b, [+k[0], +k[1]], MAC.play(b, k), i1) : null];
    return l.filter(z => z && z.loss != null);
  }
  // hatanın ölçülebilen farkları; küpte market hesabı bir an sürer
  function why(o, mine) {
    const x = o.x; if (o.k === 'move') { const me = x.h.find(h => h.m === mine); return me ? NEDEN.html(NEDEN.move(x.b, me, x.h[0])) : ''; }
    const s = x.score, c = x.cube || { v: 1, owner: -1 }; let mk = null;
    if (E && (mine === 'Double' || mine === 'No double') && x.dt <= x.dp) mk = NEDEN.market(E, x.b, s ? { len: s.len, myScore: s.len - s.me, oppScore: s.len - s.opp, crawford: !!s.craw, cube: c.v, owner: c.owner } : { len: 0, cube: c.v, owner: c.owner });
    return NEDEN.html(NEDEN.cube(x, mine, APP.takeText(x), mk));
  }

  /* ---------- maçı izleme ---------- */
  async function replay(h) {
    const r = ++run, S = [...walk(h)], done = []; let i = -1, tok = 0; const rival = h.ext || 'Motor';
    window.scrollTo(0, 0);
    $('#main').innerHTML = `<section class="wrap play"><p class="crumb"><button class="link" id="rb">← Maç özeti</button></p><h1 class="sr">Maçı izle</h1><div class="gbar" id="gi"></div>
<div class="qboard"><div id="gb"></div><div class="dice" id="gd"></div></div>
<div class="gact"><p id="gm" role="status" aria-live="polite">Motor hazırlanıyor…</p><div class="row wrapr"><button class="btn" id="rp">‹ Geri</button><button class="btn pri" id="rn">İleri ›</button><button class="btn" id="re">Sonraki hatam</button><label>Oyun <select id="rg">${h.log.map((g, k) => g.a.length ? `<option value="${k + 1}">${k + 1}. oyun (${g.s[1]}–${g.s[0]})</option>` : '').join('')}</select></label></div></div>
<div id="gf"></div><p class="small muted">Klavyede sol ve sağ ok tuşları da çalışır. Değerlendirme ${TUTOR}-ply.</p></section>`;
    $('#rb').onclick = () => showMatch(h.t);
    try { E = await ANALIZ.engine(); } catch (e) { if (alive(r)) $('#gm').textContent = 'Motor yüklenemedi. Sayfayı yenileyip tekrar dene.'; return; }
    if (!alive(r)) return;
    const get = n => done[n] || (done[n] = judge(S[n])), NM = { D: 'double dedi', T: 'take dedi', P: 'pass dedi' };
    const feed = z => {
      const mv = z.err.kind === 'move', [c, t] = grade(z.loss);
      return `<div class="reveal ${c}"><h3>${t}${z.loss >= .005 ? ` (−${mE(z.loss)} mEMG)` : ''}</h3>${mv ? `<p>Sen <b>${esc(z.me.m)}</b> (${eqf(z.me.eq)})${z.loss >= .0005 ? `, motorun tercihi <b>${esc(z.best.m)}</b> (${eqf(z.best.eq)})` : ''}.</p>` : `<p>Küp kararın: <b>${z.nm}</b>. Motor: <b>${esc(z.txt)}</b> (No double ${eqf(z.c.nd)}, Double/Take ${eqf(z.c.dt)}, Double/Pass ${eqf(z.c.dp)}).</p>`}${z.why || ''}</div>`;
    };
    async function show(n, anim) {
      const q = S[n], w = ++tok, on = () => alive(r) && w === tok, m = q.m, who = q.me ? AYAR.sen() : rival, mv = q.k.length > 1, txt = q.k.slice(3); i = n;
      const o = { label: 'Maç tahtası', side: q.me ? 1 : 0, cube: { v: m.cube === 1 && m.owner === -1 ? 64 : m.cube, pos: m.owner === 1 ? 'me' : m.owner === 0 ? 'opp' : 'mid' } };
      $('#gi').innerHTML = `${card('l', AYAR.sen(), BG.pip(q.b[1]) + ' pip', m.score[1], q.me)}<div class="mid"><span>${q.no}. oyun${m.crawford ? ' · <b>Crawford</b>' : ''}</span><span>${n + 1} / ${S.length}</span></div>${card('d', rival, BG.pip(q.b[0]) + ' pip', m.score[0], !q.me)}`;
      const old = $('#gb'), host = old.cloneNode(false); old.replaceWith(host); // yarım kalan canlandırma eski düğümde biter
      host.innerHTML = BG.render(q.b, o);
      const d = $('#gd'); d.className = 'dice ' + (q.me ? 'onb' : 'onl'); d.innerHTML = ''; if (mv) BG.roll(d, [+q.k[0], +q.k[1]]);
      const g = h.log[q.no], e = q.last ? `${gave(q, g ? g.s : [h.op, h.me])} Oyun bitti: ${g ? `${g.s[1]}–${g.s[0]}` : `${h.me}–${h.op}`}.` : '';
      $('#gm').textContent = (mv ? `${who} ${q.k[0]}-${q.k[1]}: ${txt || 'oynayamadı'}.` : `${who} ${NM[q.k]}.`) + e;
      $('#rg').value = q.no; $('#rp').disabled = !n; $('#rn').disabled = n === S.length - 1; $('#gf').innerHTML = '';
      if (mv && txt && anim) BG.animate(host, q.b, txt, o); else if (mv && txt) host.innerHTML = BG.render(after(q), o);
      if (!q.me) return;
      await wait(anim ? 60 : 0); if (!on()) return;
      const l = get(n); if (!l.length) { $('#gf').innerHTML = `<p class="muted">${mv ? 'Tek seçenek ya da açık karar; değerlendirilmedi.' : 'Bu küp kararı değerlendirilmedi.'}</p>`; return; }
      const bad = l.filter(z => z.loss >= .02).sort((x, y) => y.loss - x.loss)[0], put = () => {
        $('#gf').innerHTML = l.map(feed).join('') + (bad ? `<div class="row">${bad.err.kind === 'move' ? '<button class="btn sm" id="rm">Motorun hamlesini oynat</button>' : ''}<button class="btn sm" id="rq">Buradan oyna</button><button class="btn sm ghost" id="rs">Soru olarak kaydet</button><span class="small muted" id="rt" role="status"></span></div>` : '');
        if (!bad) return; const rec = APP.toOwn(bad.err);
        if ($('#rm')) $('#rm').onclick = () => { const x = $('#gb'), y = x.cloneNode(false); x.replaceWith(y); BG.animate(y, q.b, bad.best.m, o); };
        $('#rq').onclick = () => { if (busy()) $('#rt').textContent = 'Süren bir maçın var; önce onu bitir ya da bırak.'; else practice({ o: rec, mine: bad.err.mine, t: h.t, level: Math.max(2, h.level) }); };
        $('#rs').onclick = () => { const ok = APP.addRec(rec); $('#rt').textContent = ok ? 'Kaydedildi: Sınavlar > Kendi pozisyonlarım.' : 'Kaydedilemedi.'; };
      };
      put();
      for (const z of l) if (z.loss >= .02 && z.why == null) { await wait(20); if (!on()) return; z.why = why(APP.toOwn(z.err), z.err.mine); put(); }
    }
    const after = q => { const y = MAC.play(q.me ? q.b : K.swap(q.b), q.k); return q.me ? y : K.swap(y); };
    // skor değiştiği halde taşlar bitmediyse ve pass yoksa oyun verilmiştir
    const gave = (q, s) => { const w = s[0] - q.m.score[0], y = q.k.length > 1 ? after(q) : q.b; return q.k === 'P' || K.won(y) || K.won(K.swap(y)) ? '' : w > 0 ? ' Oyunu verdin.' : s[1] > q.m.score[1] ? ` ${rival} oyunu verdi.` : ''; };
    const go2 = d => { const n = i + d; if (n >= 0 && n < S.length) show(n, d > 0); };
    $('#rn').onclick = () => go2(1); $('#rp').onclick = () => go2(-1);
    $('#rg').onchange = () => show(S.findIndex(q => q.no === +$('#rg').value), true);
    $('#re').onclick = async () => {
      const w = ++tok; $('#gf').innerHTML = '';
      for (let n = i + 1; n < S.length; n++) {
        if (S[n].me && !done[n]) { $('#gm').textContent = `Sonraki hatan aranıyor… (${n + 1} / ${S.length})`; await wait(0); if (!alive(r) || w !== tok) return; }
        if (get(n).some(z => z.loss >= .02)) return show(n, true);
      }
      show(i, false); $('#gm').textContent += ' Buradan sonra 20 mEMG ve üstü hatan yok.';
    };
    const key = e => { if (!alive(r)) return document.removeEventListener('keydown', key); if (e.target.closest && e.target.closest('select,input')) return; if (e.key === 'ArrowRight') go2(1); if (e.key === 'ArrowLeft') go2(-1); };
    document.addEventListener('keydown', key);
    show(0, true);
  }

  /* ---------- dışarıdan maç yükleme ---------- */
  const say = t => { const e = $('#ims'); if (e) e.textContent = t; };
  async function importFile(f) {
    $('#imw').innerHTML = ''; if (!f) return;
    let x; try { if (f.size > 2e6) throw new Error('Dosya çok büyük; bir .mat maç dosyası değil.'); x = MAC.parse(await f.text()); } catch (e) { return say(e instanceof TypeError || !e.message ? 'Dosya okunamadı.' : e.message); }
    if (!$('#imw')) return;
    say(`${x.len ? x.len + ' puanlık maç' : 'Para oyunu'}, ${x.log.length} oyun, ${x.final[0]}–${x.final[1]}. Hangi oyuncu sensin?`);
    $('#imw').innerHTML = [0, 1].map(i => `<button class="btn sm" data-me="${i}">${esc(x.names[i])}</button>`).join('');
    document.querySelectorAll('[data-me]').forEach(b => b.onclick = () => {
      const y = MAC.orient(x, +b.dataset.me), k = JSON.stringify(y.log), old = P.hist.find(h => h.log && JSON.stringify(h.log) === k);
      if (old) return say('Bu maç zaten kayıtlı; listeden Aç ile bakabilirsin.');
      analyse(y, x.date || Math.min(f.lastModified || Date.now(), Date.now()));
    });
  }
  // yüklenen maçta kullanıcının bütün kararlarını değerlendirir; sayfadan çıkılırsa yarıda bırakır, hiçbir şey kaydedilmez
  async function analyse(x, t) {
    const r = ++run, T = { n: 0, loss: 0, s: { mn: 0, ml: 0, cn: 0, cl: 0 }, errs: [], by: {}, games: 0 }, total = x.log.reduce((s, g) => s + g.a.length, 0); let i = 0;
    $('#main').innerHTML = `<section class="wrap"><h1>Maç değerlendiriliyor</h1><p id="ims" role="status">Motor hazırlanıyor…</p><div class="bar" style="grid-template-columns:1fr"><span class="bt"><i class="hi" id="imp" style="width:0"></i></span></div><div class="row"><button class="btn" id="imx">Vazgeç</button></div></section>`;
    $('#imx').onclick = view; window.scrollTo(0, 0);
    try {
      E = await ANALIZ.engine(); if (!alive(r)) return;
      for (const q of walk(x)) {
        T.games = q.no;
        if (i++ % 4 === 0) { say(`${T.games}. oyun, ${Math.round(i / total * 100)}% tamam`); $('#imp').style.width = i / total * 100 + '%'; await wait(0); if (!alive(r)) return; }
        judge(q).forEach(z => tally(T, z.loss, z.err));
      }
    } catch (e) { if (alive(r)) { say('Maç değerlendirilemedi. Hiçbir şey kaydedilmedi.'); $('#imx').textContent = 'Geri dön'; } return; }
    while (P.hist.some(h => h.t === t)) t++;
    const h = { t, len: x.len, level: 2, me: x.me, op: x.op, n: T.n, loss: T.loss, ...T.s, errs: T.errs.slice(0, TOP), by: T.by, log: x.log, ext: x.name || 'Rakip' }, old = P.hist;
    P.hist = trim(old.concat(h));
    try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { P.hist = old; say('Maç kaydedilemedi: depolama alanı dolu ya da kapalı.'); $('#imx').textContent = 'Geri dön'; return; }
    showMatch(t);
  }

  /* ---------- çizim ---------- */
  const look = () => ({ label: 'Oyun tahtası', cube: { v: G.m.cube === 1 && G.m.owner === -1 ? 64 : G.m.cube, pos: G.m.owner === 1 ? 'me' : G.m.owner === 0 ? 'opp' : 'mid' } });
  function shell() {
    $('#main').innerHTML = `<section class="wrap play"><h1 class="sr">Motora karşı oyna</h1><div class="gbar" id="gi"></div>
<div class="qboard" id="gs3"><div class="th"><div id="gb"></div><div class="dice" id="gd"></div></div></div>
<div class="gact"><p id="gm" role="status" aria-live="polite"></p><div class="row" id="ga"></div></div>
<div id="gf"></div><div id="ge"></div>
<div class="row end"><button class="btn sm" id="gr" hidden>Oyunu ver</button><button class="btn sm ghost" id="gq">${G.pr ? 'Alıştırmayı bitir' : 'Maçı bırak'}</button></div></section>`;
    RAKIP.kur($('#gs3')); if (G.son != null) RAKIP.hal(G.son ? 'uzul' : 'sevin');
    $('#gr').onclick = resign;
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
    $('#gi').innerHTML = `${card('l', AYAR.sen(), G.mode && G.phase !== 'over' ? 'pip gizli' : BG.pip(G.b[1]) + ' pip', m.score[1], ['roll', 'move', 'take'].includes(G.phase))}<div class="mid">${G.clk ? '<b class="clk" id="gk" role="timer"></b><span id="gkd"></span>' : ''}<span>${m.len ? m.len + ' puanlık maç' : 'Para oyunu'}${m.crawford ? ' · <b>Crawford</b>' : ''}</span><span>${LEVELS[G.level].t} · ${G.pr ? 'alıştırma' : G.games + '. oyun'}</span></div>${card('d', 'Motor', G.mode && G.phase !== 'over' ? 'pip gizli' : BG.pip(G.b[0]) + ' pip', m.score[0], G.phase === 'cpu')}`;
    drawClock(); $('#gr').hidden = !canResign();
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
    const l = h.errs || [], lg = !!h.log && h.log.some(g => g.a.length), tile = (v, t) => `<div><b>${v}</b><span>${t}</span></div>`, rival = h.ext ? 'rakip' : 'motor', avg = (n, x) => n ? mE(x / n) : '—';
    host.innerHTML = `<h2>${AYAR.hey('İşte maç özetin')}</h2>${h.n ? `<div class="stats big">${tile(`${h.me}–${h.op}`, h.to ? 'süre bitti, maç motorun' : `${AYAR.get().ad || 'sen'} – ${rival}`)}${tile(avg(h.n, h.loss), `mEMG / karar (${h.n} karar)`)}${h.mn != null ? tile(avg(h.mn, h.ml), `hamle (${h.mn})`) + tile(avg(h.cn, h.cl), `küp (${h.cn})`) : ''}${h.tl != null && !h.to ? tile(mmss(h.tl * 1000), 'kalan süre') : ''}${h.pn ? tile(`${h.pk}/${h.pn}`, 'pip sayımı') : ''}</div>
<p class="muted small">Karar başına ortalama kayıp; küçük olan iyidir. Zorunlu hamleler ve açık "double yok" kararları sayılmaz. Değerlendirme ${TUTOR}-ply.</p>` : '<p>Bu maçta değerlendirilen karar yok.</p>'}
${l.length ? `<div class="row"><button class="btn pri" id="gz">Hatalarımdan sınav (${l.length} soru)</button><span class="small muted" id="gzt" role="status"></span></div><p class="small muted">Sorular Kendi pozisyonlarım'a eklenir, cevapların Gelişim sayfasına işlenir.</p><h3>En büyük hataların</h3>${errList(l)}` : h.n ? '<p>Bu maç için saklanan hata yok (yalnızca 20 mEMG ve üstü saklanır).</p>' : ''}
${lg ? '<h3>Maçı izle</h3><p class="small muted">Bütün maçı hamle hamle izle; her kararının yanında motorun tercihi ve kaybın görünür.</p><div class="row"><button class="btn pri" id="grp">Baştan sona izle</button></div><h3>Bilgisayarda incele</h3><p class="small muted">Maçın bütün hamlelerini .mat dosyası olarak al; GNU Backgammon\'da Dosya > Aç ile açıp daha derin analiz yapabilirsin.</p><div class="row"><button class="btn" id="gmat">Maç dosyasını al</button><span class="small muted" id="gmatt" role="status"></span></div>' : ''}`;
    if (lg) $('#grp').onclick = () => replay(h);
    if (lg) $('#gmat').onclick = async () => { $('#gmatt').textContent = await APP.giveFile(new File([MAC.format(h)], MAC.name(h), { type: 'text/plain' }), 'Maç dosyası'); };
    bindErrs(l, P.hist.includes(h) ? h : null);
    if ($('#gz')) $('#gz').onclick = () => { if (!APP.quiz(l.map(e => e.o), 'Maç hataların')) $('#gzt').textContent = 'Sorular kaydedilemedi: depolama alanı dolu ya da kapalı.'; };
  }
  function showMatch(t) {
    const h = P.hist.find(x => x.t === t); if (!h) return view();
    run++; window.scrollTo(0, 0);
    $('#main').innerHTML = `<section class="wrap"><p class="crumb"><button class="link" id="gbk">← Oyna</button></p><h1>${new Date(h.t).toLocaleDateString('tr-TR')} · ${h.len ? h.len + ' puanlık maç' : 'Para oyunu'}</h1><p class="muted">${h.ext ? 'Rakip: ' + esc(h.ext) + ' · dosyadan yüklendi' : 'Rakip seviyesi: ' + LEVELS[h.level].t}${h.mode ? ' · Turnuva modu' : ''}</p><div id="ge"></div></section>`;
    $('#gbk').onclick = view; report($('#ge'), h);
  }
  function inspect(e, from) {
    const h = $('#gx1'), x = e.o.x, mv = e.o.k === 'move', c = x.cube || { v: 1, owner: -1 }, s = x.score;
    const o = { label: 'Hata pozisyonu', cube: { v: c.v === 1 && c.owner === -1 ? 64 : c.v, pos: c.owner === 1 ? 'me' : c.owner === 0 ? 'opp' : 'mid' } };
    const best = mv ? 0 : Math.max(x.nd, Math.min(x.dt, x.dp)), motor = e.mine === 'Take' || e.mine === 'Pass';
    h.innerHTML = `<div class="card"><h3>${mv ? `${x.dice.join('-')} atışı` : 'Küp kararı: ' + esc(e.mine)}</h3><p class="muted">${motor ? 'Tahta double diyen motorun gözünden: açık taşlar motorun. ' : ''}${s ? `Skor: ${motor ? 'motor' : 'sen'} ${s.me}-away, ${motor ? 'sen' : 'motor'} ${s.opp}-away${s.craw ? ' (Crawford)' : ''}.` : 'Para oyunu.'}</p>
<div id="gxb">${BG.render(x.b, o)}</div>
<div class="scroll"><table><thead><tr><th class="name">${mv ? 'Hamle' : 'Seçenek'}</th><th>Equity</th><th>Fark</th></tr></thead><tbody>${mv ? x.h.map((y, i) => `<tr class="${y.m === e.mine ? 'me' : ''}"><td class="name"><button class="link" data-mv="${i}">${esc(y.m)}</button></td><td>${eqf(y.eq)}</td><td>${i ? eqf(y.eq - x.h[0].eq) : '0'}</td></tr>`).join('') :
        [['No double', x.nd], ['Double / Take', x.dt], ['Double / Pass', x.dp]].map(([t, v]) => `<tr><td class="name">${t}</td><td>${eqf(v)}</td><td>${eqf(v - best)}</td></tr>`).join('')}</tbody></table></div><div id="gxw"></div>
<div class="row">${from ? '<button class="btn sm pri" id="gxp">Buradan oyna</button>' : ''}<button class="btn sm ${from ? '' : 'pri'}" id="gxs">Soru olarak kaydet</button><button class="btn sm ghost" id="gxc">Kapat</button><span class="small muted" id="gxt" role="status"></span></div></div>`;
    document.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => BG.animate($('#gxb'), x.b, x.h[+b.dataset.mv].m, o));
    $('#gxs').onclick = () => { const id = APP.addRec(e.o); $('#gxt').textContent = id ? 'Kaydedildi: Sınavlar > Kendi pozisyonlarım.' : 'Kaydedilemedi.'; if (id) $('#gxs').disabled = true; };
    if (from) $('#gxp').onclick = () => practice({ o: e.o, mine: e.mine, t: from.t, level: Math.max(2, from.level) }); // en az İleri: rakip bilerek hata yapmasın
    $('#gxc').onclick = () => { h.innerHTML = ''; };
    const gw = $('#gxw'); (E ? Promise.resolve() : ANALIZ.engine().then(x => { E = x; }).catch(() => { })).then(() => wait(30)).then(() => { if (gw.isConnected) gw.innerHTML = why(e.o, e.mine); });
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
  return { view, history, setHistory, practice, busy, score };
})();
