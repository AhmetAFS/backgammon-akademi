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
  const MULT = { 1: '', 2: ' (gammon)', 3: ' (backgammon)' };
  let P = { G: null, hist: [], set: { len: 5, level: 2, tutor: true } };
  try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.set) P = Object.assign(P, x); } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { } };
  let run = 0, sel = null, E = null;
  let G = P.G; // sürmekte olan maç
  const alive = r => r === run && location.hash === '#oyna';

  /* ---------- görünüm girişi ---------- */
  async function view() {
    const r = ++run; sel = null; G = P.G;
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
<label>Rakip seviyesi <select id="gv">${LEVELS.map((l, i) => `<option value="${i}" ${s.level === i ? 'selected' : ''}>${l.t}: ${l.s}</option>`).join('')}</select></label></div>
<label class="chk"><input type="checkbox" id="gt" ${s.tutor ? 'checked' : ''}> Hatamı maç sırasında, her kararımdan sonra göster</label>
<div class="row"><button class="btn pri" id="gs">Oyunu başlat</button></div></div>
${h.length ? `<h2>Son maçların</h2><div class="scroll"><table class="stack"><thead><tr><th>Tarih</th><th>Oyun</th><th>Seviye</th><th>Sonuç</th><th>Ortalama kayıp</th><th>Analiz</th></tr></thead><tbody>${h.map(x => `<tr><td>${new Date(x.t).toLocaleDateString('tr-TR')}</td><td>${ln(x.len)}</td><td>${LEVELS[x.level].t}</td><td><b class="${x.me > x.op ? 'pos' : x.me < x.op ? 'neg' : ''}">${x.me}–${x.op}</b></td><td>${x.n ? mE(x.loss / x.n) + ' mEMG / karar' : '—'}</td><td>${x.n ? `<button class="btn sm" data-h="${x.t}">Aç</button>` : '—'}</td></tr>`).join('')}</tbody></table></div>` : ''}</section>`;
    document.querySelectorAll('[data-h]').forEach(b => b.onclick = () => showMatch(+b.dataset.h));
    $('#gs').onclick = () => {
      P.set = { len: +$('#gl').value, level: +$('#gv').value, tutor: $('#gt').checked };
      P.G = { m: K.newMatch(P.set.len), level: P.set.level, tutor: P.set.tutor, n: 0, loss: 0, s: { mn: 0, ml: 0, cn: 0, cl: 0 }, errs: [], games: 0 };
      G = P.G; newGame(); save(); view();
    };
  }

  /* ---------- durum ---------- */
  // phase: roll (insan zar öncesi) | move (insan oynuyor) | cpu (motorun sırası) | take (motor double dedi) | end (oyun bitti) | over (maç bitti)
  function newGame() {
    let d; do d = [K.die(), K.die()]; while (d[0] === d[1]); // d[0] motorun, d[1] insanın açılış zarı
    G.b = BG.START.map(a => a.slice()); G.dice = d; G.feed = ''; G.games++;
    const me = d[1] > d[0];
    G.note = `Açılış zarı: sen ${d[1]}, motor ${d[0]}. ${me ? 'Sen başlıyorsun.' : 'Motor başlıyor.'}`;
    if (me) begin(); else G.phase = 'cpu';
  }
  function begin() { G.phase = 'move'; G.b0 = G.b; G.left = K.expand(G.dice); G.undo = []; sel = null; }
  function endGame(side, mult, how) {
    const pts = G.m.cube * mult, over = K.settle(G.m, side, mult);
    G.phase = over ? 'over' : 'end'; G.dice = null;
    G.note = `${side ? 'Oyunu kazandın' : 'Oyunu motor kazandı'}${how || MULT[mult]}: ${pts} puan.${over ? (side ? ' Maç senin!' : ' Maçı motor aldı.') : G.m.crawford ? ' Sıradaki oyun Crawford: küp kullanılmaz.' : ''}`;
    if (over) G.t = finish();
  }
  const result = () => ({ t: Date.now(), len: G.m.len, level: G.level, me: G.m.score[1], op: G.m.score[0], n: G.n, loss: G.loss, ...(G.s || {}), errs: G.errs.slice(0, TOP) });
  const trim = l => l.map((h, i) => { if (!h.errs || i >= l.length - KEEP) return h; const c = { ...h }; delete c.errs; return c; });
  function finish() { const h = result(); P.hist = trim(P.hist.concat(h)); return h.t; }

  /* ---------- akış ---------- */
  function go(r) {
    save(); draw();
    const c = { roll: humanRoll, move: humanMove, cpu: cpuTurn, take: humanTake, end: gameEnd, over: matchEnd }[G.phase];
    return c(r);
  }
  function humanRoll(r) {
    const cd = K.canDouble(G.m, 1);
    actions([{ t: 'Zar at', pri: 1, f: () => decide(r, false) }].concat(cd ? [{ t: `Double (${G.m.cube * 2})`, f: () => decide(r, true) }] : []), G.note || 'Sıra sende.');
  }
  async function decide(r, dbl) {
    const can = K.canDouble(G.m, 1);
    if (can) {
      actions([], dbl ? 'Motor double teklifini düşünüyor…' : 'Küp kararın değerlendiriliyor…'); await wait(30); if (!alive(r)) return;
    }
    if (can) cubeFeed(G.b, 1, dbl ? 'D' : 'ND');
    if (dbl) {
      const L = LEVELS[G.level], c = E.cube(G.b, L.ply, K.info(G.m, 1));
      if (c.dt + noise(L) / 2 <= c.dp) { G.m.cube *= 2; G.m.owner = 0; G.note = `Motor take dedi. Küp ${G.m.cube}, motorda.`; }
      else { endGame(1, 1, ' (motor pass dedi)'); return go(r); }
      return go(r); // take sonrası double eden zar atar
    }
    G.dice = [K.die(), K.die()]; G.note = ''; begin(); go(r);
  }
  function humanMove(r) {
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
    if (G.undo.length) {
      actions([], 'Hamlen değerlendiriliyor…'); await wait(30); if (!alive(r)) return;
      moveFeed();
    }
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
        if (c.cd !== 15 && Math.min(c.dt, c.dp) - c.nd + noise(L) / 2 > 1e-5) { G.phase = 'take'; return go(r); }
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
      // önce sonucu kaydet, sonra canlandır: sayfadan çıkılırsa oyun doğru yerden sürer
      G.b = K.swap(x); G.dice = null; G.note = `Motor ${dice}: ${txt}.`;
      const w = K.won(x); if (w) { const n = G.note; endGame(0, w); G.note = n + ' ' + G.note; } else G.phase = 'roll';
      save(); actions([], `Motor ${dice}: ${txt}`);
      await BG.animate($('#gb'), before, txt, Object.assign(look(), { side: 0 })); if (!alive(r)) return;
    } else { G.note = `Motor ${G.dice.join('-')} attı, oynayamadı.`; G.dice = null; G.phase = 'roll'; }
    go(r);
  }
  function humanTake(r) {
    const act = async take => {
      actions([], 'Kararın değerlendiriliyor…'); await wait(30); if (!alive(r)) return; cubeFeed(K.swap(G.b), 0, take ? 'T' : 'P');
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
    if (all.length < 2) { G.feed = ''; return; } // zorunlu hamle karar sayılmaz
    const k = K.key(G.b), mine = all.find(x => { let y = G.b0; for (let i = 0; i < 8 && x.mv[i] >= 0; i += 2) y = K.apply(y, x.mv[i], x.mv[i + 1]); return K.key(y) === k; });
    if (!mine) { G.feed = ''; return; }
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
<div class="row end"><button class="btn sm ghost" id="gq">Maçı bırak</button></div></section>`;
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
    $('#gi').innerHTML = `<div><b>Sen ${m.score[1]}</b><span>${BG.pip(G.b[1])} pip</span></div><div class="mid"><span>${m.len ? m.len + ' puanlık maç' : 'Para oyunu'}${m.crawford ? ' · <b>Crawford</b>' : ''}</span><span>${LEVELS[G.level].t} · ${G.games}. oyun</span></div><div class="r"><b>Motor ${m.score[0]}</b><span>${BG.pip(G.b[0])} pip</span></div>`;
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
  const errList = l => `<ul class="errs">${l.map((e, i) => `<li><span>${e.no}. oyun · ${e.o.k === 'move' ? `${e.o.x.dice.join('-')}: ${esc(e.mine)}` : `Küp: ${esc(e.mine)}`}</span><span class="neg">−${mE(e.loss)}</span><button class="btn sm" data-err="${i}">İncele</button></li>`).join('')}</ul><div id="gx1"></div>`;
  const bindErrs = l => document.querySelectorAll('[data-err]').forEach(b => b.onclick = () => inspect(l[+b.dataset.err]));
  function drawErrs() {
    if (G.phase === 'over') return; // yerini maç özeti alır
    const k = G.errs.length + '/' + G.n; if (feedShown === k && $('#ge').innerHTML) return; feedShown = k;
    $('#ge').innerHTML = G.tutor && G.n ? `<h2>Bu maçtaki kararların</h2><p class="muted">${G.n} karar, ortalama kayıp <b>${mE(G.loss / G.n)} mEMG</b>.${G.errs.length ? ' En büyük hataların:' : ' Henüz hata yok.'}</p>${errList(G.errs)}` : '';
    bindErrs(G.errs);
  }

  /* ---------- maç özeti ---------- */
  function report(host, h) {
    const l = h.errs || [], tile = (v, t) => `<div><b>${v}</b><span>${t}</span></div>`, avg = (n, x) => n ? mE(x / n) : '—';
    host.innerHTML = `<h2>Maç özeti</h2>${h.n ? `<div class="stats big">${tile(`${h.me}–${h.op}`, 'sen – motor')}${tile(avg(h.n, h.loss), `mEMG / karar (${h.n} karar)`)}${h.mn != null ? tile(avg(h.mn, h.ml), `hamle (${h.mn})`) + tile(avg(h.cn, h.cl), `küp (${h.cn})`) : ''}</div>
<p class="muted small">Karar başına ortalama kayıp; küçük olan iyidir. Zorunlu hamleler ve açık "double yok" kararları sayılmaz. Değerlendirme ${TUTOR}-ply.</p>` : '<p>Bu maçta değerlendirilen karar yok.</p>'}
${l.length ? `<div class="row"><button class="btn pri" id="gz">Hatalarımdan sınav (${l.length} soru)</button><span class="small muted" id="gzt" role="status"></span></div><p class="small muted">Sorular Kendi pozisyonlarım'a eklenir, cevapların Gelişim sayfasına işlenir.</p><h3>En büyük hataların</h3>${errList(l)}` : h.n ? '<p>Bu maç için saklanan hata yok (yalnızca 20 mEMG ve üstü saklanır).</p>' : ''}`;
    bindErrs(l);
    if ($('#gz')) $('#gz').onclick = () => { if (!APP.quiz(l.map(e => e.o), 'Maç hataların')) $('#gzt').textContent = 'Sorular kaydedilemedi: depolama alanı dolu ya da kapalı.'; };
  }
  function showMatch(t) {
    const h = P.hist.find(x => x.t === t); if (!h) return view();
    run++; window.scrollTo(0, 0);
    $('#main').innerHTML = `<section class="wrap"><p class="crumb"><button class="link" id="gbk">← Oyna</button></p><h1>${new Date(h.t).toLocaleDateString('tr-TR')} · ${h.len ? h.len + ' puanlık maç' : 'Para oyunu'}</h1><p class="muted">Rakip seviyesi: ${LEVELS[h.level].t}</p><div id="ge"></div></section>`;
    $('#gbk').onclick = view; report($('#ge'), h);
  }
  function inspect(e) {
    const h = $('#gx1'), x = e.o.x, mv = e.o.k === 'move', c = x.cube || { v: 1, owner: -1 }, s = x.score;
    const o = { label: 'Hata pozisyonu', cube: { v: c.v === 1 && c.owner === -1 ? 64 : c.v, pos: c.owner === 1 ? 'me' : c.owner === 0 ? 'opp' : 'mid' } };
    const best = mv ? 0 : Math.max(x.nd, Math.min(x.dt, x.dp)), motor = e.mine === 'Take' || e.mine === 'Pass';
    h.innerHTML = `<div class="card"><h3>${mv ? `${x.dice.join('-')} atışı` : 'Küp kararı: ' + esc(e.mine)}</h3><p class="muted">${motor ? 'Tahta double diyen motorun gözünden: açık taşlar motorun. ' : ''}${s ? `Skor: ${motor ? 'motor' : 'sen'} ${s.me}-away, ${motor ? 'sen' : 'motor'} ${s.opp}-away${s.craw ? ' (Crawford)' : ''}.` : 'Para oyunu.'}</p>
<div id="gxb">${BG.render(x.b, o)}</div>
<div class="scroll"><table><thead><tr><th class="name">${mv ? 'Hamle' : 'Seçenek'}</th><th>Equity</th><th>Fark</th></tr></thead><tbody>${mv ? x.h.map((y, i) => `<tr class="${y.m === e.mine ? 'me' : ''}"><td class="name"><button class="link" data-mv="${i}">${esc(y.m)}</button></td><td>${eqf(y.eq)}</td><td>${i ? eqf(y.eq - x.h[0].eq) : '0'}</td></tr>`).join('') :
        [['No double', x.nd], ['Double / Take', x.dt], ['Double / Pass', x.dp]].map(([t, v]) => `<tr><td class="name">${t}</td><td>${eqf(v)}</td><td>${eqf(v - best)}</td></tr>`).join('')}</tbody></table></div>
<div class="row"><button class="btn sm pri" id="gxs">Soru olarak kaydet</button><button class="btn sm ghost" id="gxc">Kapat</button><span class="small muted" id="gxt" role="status"></span></div></div>`;
    document.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => BG.animate($('#gxb'), x.b, x.h[+b.dataset.mv].m, o));
    $('#gxs').onclick = () => { const id = APP.addRec(e.o); $('#gxt').textContent = id ? 'Kaydedildi: Sınavlar > Kendi pozisyonlarım.' : 'Kaydedilemedi.'; if (id) $('#gxs').disabled = true; };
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
