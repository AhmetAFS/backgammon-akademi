/* Pozisyon analizi: fotoğraftan tanıma (çevrimiçi, Claude), elle düzenleme, GNU Backgammon motoruyla analiz (çevrimdışı), soru üretme. */
const ANALIZ = (() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const pct = x => '%' + (x * 100).toFixed(1).replace('.', ',');
  const eqf = x => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(3).replace('.', ',');
  const KEY = 'bgAkademi.analiz.v1';
  let st = { b: BG.START.map(a => a.slice()), dice: [0, 0], cube: 1, owner: -1, len: 0, myScore: 0, oppScore: 0, crawford: false, ply: 2, tool: 'me' };
  try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.b) st = Object.assign(st, x); } catch (e) { }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } };
  let enginePromise = null, sample = null, lastResult = null;

  /* ---------- motor yükleme (ilk analizde) ---------- */
  function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error(src)); document.head.appendChild(s); }); }
  const b64 = s => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; };
  function engine() {
    if (!enginePromise) enginePromise = (async () => {
      if (!window.BG_BIN) await loadScript('engine-bin.js');
      const B = window.BG_BIN;
      await BGEngine.init(b64(B.wasm), b64(B.wd), b64(B.os), B.met);
      return BGEngine;
    })().catch(e => { enginePromise = null; throw e; });
    return enginePromise;
  }

  /* ---------- GNU Backgammon Position ID ---------- */
  const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  function toID(b) {
    const k = new Uint8Array(10); let bit = 0;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 25; j++) { for (let c = 0; c < b[i][j]; c++) { k[bit >> 3] |= 1 << (bit & 7); bit++; } bit++; }
    let s = ''; for (let i = 0; i < 9; i += 3) s += A64[k[i] >> 2] + A64[((k[i] & 3) << 4) | (k[i + 1] >> 4)] + A64[((k[i + 1] & 15) << 2) | (k[i + 2] >> 6)] + A64[k[i + 2] & 63];
    return s + A64[k[9] >> 2] + A64[(k[9] & 3) << 4];
  }
  function fromID(id) {
    id = id.trim().split(':')[0]; if (!/^[A-Za-z0-9+/]{14}$/.test(id)) return null;
    const v = [...id].map(c => A64.indexOf(c)), k = new Uint8Array(10);
    for (let i = 0, j = 0; i < 3; i++, j += 4) { k[i * 3] = (v[j] << 2) | (v[j + 1] >> 4); k[i * 3 + 1] = ((v[j + 1] & 15) << 4) | (v[j + 2] >> 2); k[i * 3 + 2] = ((v[j + 2] & 3) << 6) | v[j + 3]; }
    k[9] = (v[12] << 2) | (v[13] >> 4);
    const b = [new Array(25).fill(0), new Array(25).fill(0)]; let i = 0, j = 0;
    for (let bit = 0; bit < 80 && i < 2; bit++) { if (k[bit >> 3] & (1 << (bit & 7))) b[i][j]++; else if (++j === 25) { i++; j = 0; } }
    return valid(b) ? null : b;
  }
  function valid(b) {
    const s0 = b[0].reduce((a, c) => a + c, 0), s1 = b[1].reduce((a, c) => a + c, 0), errs = [];
    if (s1 > 15) errs.push(`Senin taşların ${s1} (en fazla 15).`); if (s0 > 15) errs.push(`Rakibin taşları ${s0} (en fazla 15).`);
    for (let p = 1; p <= 24; p++) if (b[1][p - 1] && b[0][24 - p]) errs.push(`${p} numaralı hanede iki rengin taşı var.`);
    if (!s0 || !s1) errs.push('İki tarafın da tahtada en az bir taşı olmalı.');
    return errs.length ? errs : null;
  }

  /* ---------- fotoğraftan tanıma (Claude, çevrimiçi) ---------- */
  const PROMPT = `You are reading a photo of a backgammon board for a training app. Count every checker carefully.
Return ONLY a JSON object, no prose:
{"ok":true,"top":[12 items],"bottom":[12 items],"bar":{"light":0,"dark":0},"off":{"light":0,"dark":0},"dice":[],"cube":{"value":1,"side":"middle"},"confidence":"high|medium|low","note":"short note in Turkish about anything uncertain"}
- "top": the 12 triangles along the edge of the board that is at the TOP of the image, listed from LEFT to RIGHT as seen in the image.
- "bottom": the 12 triangles along the BOTTOM edge of the image, listed from LEFT to RIGHT.
- Each item is {"c":"light"|"dark"|null,"n":number_of_checkers}. Use the lighter checker colour as "light".
- "bar": checkers sitting on the central bar, by colour. "off": checkers already borne off (in trays), by colour, if visible; else 0.
- "dice": the two dice values if dice are visible on the playing surface, else [].
- "cube": doubling cube value (1 if it shows 64 or is not visible) and "side": "top", "bottom" or "middle".
- Each colour has 15 checkers in total including bar and borne-off. If you cannot read the board, return {"ok":false,"note":"reason in Turkish"}.`;
  async function shrink(file) {
    const img = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return await new Promise(r => c.toBlob(r, 'image/jpeg', 0.88));
  }
  // görüntü düzeni -> b; mine: 'light'|'dark'; home: 'br'|'bl' (senin evin alt sağ / alt sol)
  function fromPhoto(r, mine, home) {
    if (home === 'tr' || home === 'tl') { r = Object.assign({}, r, { top: r.bottom.slice().reverse(), bottom: r.top.slice().reverse() }); home = home === 'tr' ? 'bl' : 'br'; }
    const b = [new Array(25).fill(0), new Array(25).fill(0)];
    const pts = {}; // senin numaralandırmanla
    r.bottom.forEach((x, i) => { const p = home === 'br' ? 12 - i : i + 1; pts[p] = x; });
    r.top.forEach((x, i) => { const p = home === 'br' ? 13 + i : 24 - i; pts[p] = x; });
    for (let p = 1; p <= 24; p++) { const x = pts[p]; if (!x || !x.c || !x.n) continue; if (x.c === mine) b[1][p - 1] = Math.min(15, x.n | 0); else b[0][24 - p] = Math.min(15, x.n | 0); }
    const opp = mine === 'light' ? 'dark' : 'light';
    b[1][24] = (r.bar && r.bar[mine]) | 0; b[0][24] = (r.bar && r.bar[opp]) | 0;
    return b;
  }

  /* ---------- görünüm ---------- */
  function view() {
    const errs = valid(st.b);
    const m = document.getElementById('main');
    m.innerHTML = `<section class="wrap"><h1>Pozisyon analizi</h1>
<p class="lead">Bir tahta fotoğrafı yükle ya da pozisyonu elle kur. Analiz cihazında çalışan GNU Backgammon motoruyla yapılır ve internet gerektirmez. Fotoğraftan tanıma ve Claude'a soru sorma internet ister.</p>
<div class="card"><h3>1. Fotoğraftan tanı</h3>
<div class="row"><label class="btn">Fotoğraf seç<input type="file" id="ph" accept="image/*" hidden></label>
<label>Fotoğrafta benim taşlarım <select id="mine"><option value="light">açık</option><option value="dark">koyu</option></select></label>
<label>Fotoğrafta benim evim <select id="home"><option value="br">sağ alt</option><option value="bl">sol alt</option><option value="tr">sağ üst</option><option value="tl">sol üst</option></select></label></div>
<p class="small muted" id="phs">${sample === false ? 'Bu görünümde fotoğraftan tanıma kullanılamıyor (internet ya da Claude bağlantısı yok). Pozisyonu aşağıda elle kurabilirsin.' : 'Tanıma Claude ile yapılır ve hata yapabilir; sonucu aşağıdaki tahtada kontrol edip düzelt.'}</p><div id="phprev"></div></div>
<div class="card"><h3>2. Pozisyonu kontrol et ve düzelt</h3>
<p class="small muted">Bir araç seç, sonra tahtada haneye dokun. Barı da dokunarak düzenleyebilirsin. Sen alttasın ve 24'ten 1'e oynuyorsun.</p>
<div class="row wrapr tools">${[['me', 'Benim taşım +'], ['opp', 'Rakip taşı +'], ['del', 'Taş sil']].map(([k, t]) => `<button class="btn sm ${st.tool === k ? 'pri' : ''}" data-tool="${k}">${t}</button>`).join('')}
<button class="btn sm ghost" id="pstart">Başlangıç</button><button class="btn sm ghost" id="pclear">Boşalt</button><button class="btn sm ghost" id="pswap">Tarafları değiştir</button></div>
<div id="ed">${BG.render(st.b, { edit: true, label: 'Düzenlenebilir tahta', cube: { v: st.cube === 1 && st.owner === -1 ? 64 : st.cube, pos: st.owner === 1 ? 'me' : st.owner === 0 ? 'opp' : 'mid' } })}</div>
<p class="small">Pip: sen <b>${BG.pip(st.b[1])}</b> · rakip <b>${BG.pip(st.b[0])}</b> · tahtadaki taş: sen ${st.b[1].reduce((a, c) => a + c, 0)}, rakip ${st.b[0].reduce((a, c) => a + c, 0)}</p>
${errs ? `<p class="neg">${errs.map(esc).join(' ')}</p>` : ''}
<div class="grid2">
<label>Zar 1 <select id="d0">${[0, 1, 2, 3, 4, 5, 6].map(v => `<option value="${v}" ${st.dice[0] === v ? 'selected' : ''}>${v || '—'}</option>`).join('')}</select></label>
<label>Zar 2 <select id="d1">${[0, 1, 2, 3, 4, 5, 6].map(v => `<option value="${v}" ${st.dice[1] === v ? 'selected' : ''}>${v || '—'}</option>`).join('')}</select></label>
<label>Küp değeri <select id="cv">${[1, 2, 4, 8, 16, 32, 64].map(v => `<option ${st.cube === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
<label>Küp kimde <select id="co"><option value="-1" ${st.owner === -1 ? 'selected' : ''}>ortada</option><option value="1" ${st.owner === 1 ? 'selected' : ''}>bende</option><option value="0" ${st.owner === 0 ? 'selected' : ''}>rakipte</option></select></label>
<label>Oyun <select id="ln"><option value="0">para oyunu</option>${[3, 5, 7, 9, 11, 13, 15, 17, 21, 25].map(v => `<option value="${v}" ${st.len === v ? 'selected' : ''}>${v} puanlık maç</option>`).join('')}</select></label>
${st.len ? `<label>Benim puanım <input id="ms" type="number" min="0" max="${st.len - 1}" value="${st.myScore}"></label><label>Rakibin puanı <input id="os" type="number" min="0" max="${st.len - 1}" value="${st.oppScore}"></label><label class="chk"><input type="checkbox" id="cr" ${st.crawford ? 'checked' : ''}> Crawford oyunu</label>` : ''}
<label>Derinlik <select id="ply">${[[0, '0-ply (hızlı)'], [1, '1-ply'], [2, '2-ply (önerilen)'], [3, '3-ply (yavaş)']].map(([v, t]) => `<option value="${v}" ${st.ply === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
</div>
<div class="row"><label>GNU Position ID <input id="pid" value="${toID(st.b)}" spellcheck="false" style="width:13em"></label><button class="btn sm ghost" id="pidb">Uygula</button></div></div>
<div class="row"><button class="btn pri" id="go" ${errs ? 'disabled' : ''}>${st.dice[0] && st.dice[1] ? 'En iyi hamleleri bul' : 'Küp kararını analiz et'}</button><button class="btn" id="play" ${errs ? 'disabled' : ''}>Buradan oyna</button><span class="small muted" id="plays" role="status"></span></div>
<div id="res"></div></section>`;
    bind();
  }
  function setB(b) { st.b = b; keep(); view(); }
  function bind() {
    document.querySelectorAll('[data-tool]').forEach(x => x.onclick = () => { st.tool = x.dataset.tool; keep(); view(); });
    $('#ed').onclick = e => {
      const t = e.target.closest('[data-pt]'); if (!t) return;
      const p = +t.dataset.pt, b = st.b.map(a => a.slice());
      if (p === 25 || p === 0) { const side = p === 25 ? 1 : 0; if (st.tool === 'del') b[side][24] = Math.max(0, b[side][24] - 1); else if ((st.tool === 'me') === (side === 1)) b[side][24]++; else return; }
      else {
        const mi = p - 1, oi = 24 - p;
        if (st.tool === 'del') { if (b[1][mi]) b[1][mi]--; else if (b[0][oi]) b[0][oi]--; }
        else if (st.tool === 'me') { if (b[0][oi]) return; b[1][mi]++; }
        else { if (b[1][mi]) return; b[0][oi]++; }
      }
      setB(b);
    };
    $('#pstart').onclick = () => setB(BG.START.map(a => a.slice()));
    $('#pclear').onclick = () => setB([new Array(25).fill(0), new Array(25).fill(0)]);
    $('#pswap').onclick = () => setB([st.b[1].slice(), st.b[0].slice()]);
    $('#pidb').onclick = () => { const b = fromID($('#pid').value); if (b) setB(b); else $('#pid').setCustomValidity('Geçersiz ID'), $('#pid').reportValidity(); };
    const num = (id, k, f = Number) => { const el = $(id); if (el) el.onchange = () => { st[k] = f(el.value); keep(); view(); }; };
    $('#d0').onchange = () => { st.dice = [+$('#d0').value, st.dice[1]]; keep(); view(); };
    $('#d1').onchange = () => { st.dice = [st.dice[0], +$('#d1').value]; keep(); view(); };
    num('#cv', 'cube'); num('#co', 'owner'); num('#ln', 'len'); num('#ms', 'myScore'); num('#os', 'oppScore'); num('#ply', 'ply');
    const cr = $('#cr'); if (cr) cr.onchange = () => { st.crawford = cr.checked; keep(); };
    $('#go').onclick = analyse;
    $('#play').onclick = () => {
      if (OYUN.busy()) { $('#plays').textContent = 'Oyna sayfasında süren bir maçın var; önce onu bitir ya da bırak.'; return; }
      const m = match(), d = st.dice[0] && st.dice[1], x = { b: st.b.map(a => a.slice()) }; if (d) x.dice = st.dice.slice();
      if (m.cube !== 1 || m.owner !== -1) x.cube = { v: m.cube, owner: m.owner };
      if (m.len) { const me = m.len - m.myScore, opp = m.len - m.oppScore; x.score = { me, opp, len: m.len, post: !m.crawford && (me === 1 || opp === 1) }; if (m.crawford) x.score.craw = true; }
      OYUN.practice({ o: { k: d ? 'move' : 'cube', x }, mine: '', t: 0, level: 2 });
    };
    const ph = $('#ph');
    ph.onchange = async () => {
      const f = ph.files[0]; if (!f) return;
      const url = URL.createObjectURL(f); $('#phprev').innerHTML = `<img src="${url}" alt="Yüklenen tahta fotoğrafı" class="phimg">`;
      if (!sample || !canImg) { $('#phs').textContent = 'Fotoğraftan tanıma şu an kullanılamıyor (internet ya da Claude bağlantısı yok). Fotoğrafa bakarak pozisyonu elle kurabilirsin.'; return; }
      $('#phs').textContent = 'Fotoğraf Claude ile okunuyor…';
      try {
        const blob = await shrink(f);
        const r = await sample.json(PROMPT, { images: [blob], modelTier: 'complex' });
        if (!r || !r.ok || !Array.isArray(r.top) || !Array.isArray(r.bottom) || r.top.length !== 12 || r.bottom.length !== 12) { $('#phs').textContent = 'Tahta okunamadı' + (r && r.note ? ': ' + String(r.note) : '.') + ' Elle kurabilirsin.'; return; }
        const b = fromPhoto(r, $('#mine').value, $('#home').value);
        if (Array.isArray(r.dice) && r.dice.length === 2) st.dice = r.dice.map(v => Math.max(0, Math.min(6, v | 0)));
        if (r.cube && r.cube.value > 1) { st.cube = r.cube.value | 0; st.owner = r.cube.side === 'bottom' ? 1 : r.cube.side === 'top' ? 0 : -1; }
        st.b = b; keep(); view();
        $('#phs').textContent = `Tanındı (güven: ${String(r.confidence || '?')}). ${r.note ? String(r.note) + ' ' : ''}Lütfen tahtayı fotoğrafla karşılaştırıp düzelt; taş sayıları ve renk/yön seçimi önemli.`;
        $('#phprev').innerHTML = `<img src="${url}" alt="Yüklenen tahta fotoğrafı" class="phimg">`;
      } catch (e) { $('#phs').textContent = 'Tanıma yapılamadı (' + (e && e.code ? e.code : 'hata') + '). Pozisyonu elle kurabilirsin.'; }
    };
  }
  function match() { return st.len ? { len: st.len, myScore: Math.min(st.myScore, st.len - 1), oppScore: Math.min(st.oppScore, st.len - 1), crawford: st.crawford, cube: st.cube, owner: st.owner } : { len: 0, cube: st.cube, owner: st.owner }; }
  async function analyse() {
    const res = $('#res'); res.innerHTML = '<p class="muted">Motor hazırlanıyor ve hesaplıyor…</p>';
    let E; try { E = await engine(); } catch (e) { res.innerHTML = '<p class="neg">Motor yüklenemedi. Sayfayı yenileyip tekrar dene.</p>'; return; }
    await new Promise(r => setTimeout(r, 30));
    const b = st.b.map(a => a.slice()), m = match(), t0 = performance.now();
    if (st.dice[0] && st.dice[1]) {
      const ms = E.moves(b, st.dice[0], st.dice[1], st.ply, m, 12);
      if (!ms.length) { res.innerHTML = '<p>Bu zarla oynanabilecek hamle yok.</p>'; return; }
      const list = ms.map(x => ({ m: E.notation(b, x.mv), eq: x.eq, p: x.p, ply: x.ply }));
      lastResult = { kind: 'move', b, dice: st.dice.slice(), list, m, ply: st.ply };
      const best = list[0].eq;
      res.innerHTML = `<div class="reveal good"><h3>En iyi hamle: ${esc(list[0].m)}</h3>
<div class="scroll"><table><thead><tr><th class="name">Hamle</th><th>Equity</th><th>Fark</th><th>Kazanma</th><th>Gammon</th><th>Derinlik</th></tr></thead><tbody>${list.map((h, i) => `<tr><td class="name"><button class="link" data-play="${i}">${esc(h.m)}</button></td><td>${eqf(h.eq)}</td><td>${i ? eqf(h.eq - best) : '0'}</td><td>${pct(h.p[0])}</td><td>${pct(h.p[1])}</td><td>${h.ply}-ply</td></tr>`).join('')}</tbody></table></div>
<div id="pv">${BG.render(b, { label: 'Analiz tahtası' })}</div>
<p class="small muted">GNU Backgammon 1.07 sinir ağı, cihazında ${Math.round(performance.now() - t0)} ms. ${m.len ? 'Equity normalize maç equity\'sidir (EMG). ' : ''}Düşük derinlikte filtrelenen adaylar daha sığ derinlikte kalır.</p></div>${tail()}`;
      document.querySelectorAll('[data-play]').forEach(x => x.onclick = () => BG.animate($('#pv'), b, list[+x.dataset.play].m, { label: 'Hamle' }));
      BG.animate($('#pv'), b, list[0].m, { label: 'Hamle' });
    } else {
      const c = E.cube(b, st.ply, m);
      const txt = E.CD[c.cd] || '—', dbl = Math.min(c.dt, c.dp), opt = Math.max(c.nd, dbl);
      lastResult = { kind: 'cube', b, c, txt, m, ply: st.ply };
      res.innerHTML = `<div class="reveal good"><h3>Motor: ${esc(txt)}</h3>
${c.cd === 15 ? '<p>Küp bu durumda kullanılamıyor (küp rakipte ya da Crawford oyunu).</p>' : `<div class="scroll"><table><thead><tr><th class="name">Seçenek</th><th>Equity</th><th>Fark</th></tr></thead><tbody>
<tr><td class="name">No double</td><td>${eqf(c.nd)}</td><td>${eqf(c.nd - opt)}</td></tr><tr><td class="name">Double / Take</td><td>${eqf(c.dt)}</td><td>${eqf(c.dt - opt)}</td></tr><tr><td class="name">Double / Pass</td><td>${eqf(c.dp)}</td><td>${eqf(c.dp - opt)}</td></tr></tbody></table></div>`}
<p>Sırası gelen (sen): kazanma ${pct(c.p[0])}, gammon ${pct(c.p[1])}, backgammon ${pct(c.p[2])}; kayıpta gammon ${pct(c.p[3])}. Kübsüz equity ${eqf(c.eq)}.</p>
<p class="small muted">GNU Backgammon 1.07, ${st.ply}-ply cubeful, cihazında ${Math.round(performance.now() - t0)} ms. ${m.len ? 'Equity normalize maç equity\'sidir (EMG), Kazaross-XG2.' : 'Para oyunu, Jacoby ve beaver kapalı.'}</p></div>${m.owner === 0 ? '' : '<div class="card"><h3>Skora göre küp kararı</h3><p class="small muted">Aynı pozisyonda double ve take kararının maç skoruna göre nasıl değiştiğini gör.</p><div class="row"><button class="btn sm pri" id="stb">Tabloyu hesapla</button><span class="small muted" id="sts" role="status"></span></div><div id="stt"></div></div>'}${tail()}`;
      if ($('#stb')) $('#stb').onclick = () => scoreTable(E, b, m);
    }
    bindTail();
  }
  // küp kararının kısa adı: [yazı, renk sınıfı]; küp kullanılamıyorsa ya da etkisizse null
  function act(E, c) {
    const t = E.CD[c.cd] || ''; if (c.cd === 15 || t.includes('dead')) return null;
    const take = c.dt <= c.dp;
    return /^Too good/.test(t) ? ['TG / ' + (take ? 'take' : 'pass'), 'tg'] : /^No/.test(t) ? ['ND / ' + (take ? 'take' : 'pass'), 'nd'] : take ? ['D / take', 'dt'] : ['D / pass', 'dp'];
  }
  const AWAY = [2, 3, 4, 5, 6, 7], OPP = [1, 2, 3, 4, 5, 6, 7];
  async function scoreTable(E, b, m) {
    const btn = $('#stb'), host = $('#stt'), ply = Math.min(2, st.ply), cells = {}; btn.disabled = true; let n = 0;
    const one = inf => { const c = E.cube(b, ply, inf), a = act(E, c); return a ? `<td class="st-${a[1]}"><b>${a[0]}</b><small>${eqf(Math.min(c.dt, c.dp) - c.nd)}</small></td>` : '<td class="muted">—</td>'; };
    for (const a of AWAY) for (const o of OPP) {
      const len = Math.max(a, o); cells[a + '-' + o] = one({ len, myScore: len - a, oppScore: len - o, crawford: false, cube: m.cube, owner: m.owner });
      if (++n % 3 === 0) { $('#sts').textContent = `${n} / ${AWAY.length * OPP.length}`; await new Promise(r => setTimeout(r, 0)); if (!host.isConnected) return; }
    }
    const money = one({ len: 0, cube: m.cube, owner: m.owner });
    $('#sts').textContent = '';
    host.innerHTML = `<div class="scroll"><table class="stab"><thead><tr><th class="name">Sen \\ Rakip</th>${OPP.map(o => `<th>${o}-away${o === 1 ? '*' : ''}</th>`).join('')}</tr></thead><tbody>${AWAY.map(a => `<tr><td class="name"><b>${a}-away</b></td>${OPP.map(o => cells[a + '-' + o]).join('')}</tr>`).join('')}<tr><td class="name"><b>Para</b></td>${money}</tr></tbody></table></div>
<p class="small muted">D: double, ND: henüz double yok, TG: too good (gammon için oyna). Alttaki sayı double'ın double etmemeye göre kazandırdığı equity. — : küp kullanılamıyor ya da etkisiz. * Crawford oyunundan sonrası. ${ply}-ply.</p>`;
    btn.remove();
  }
  function tail() {
    return `<div class="card"><h3>Bu pozisyon üzerinden çalış</h3><div class="row"><button class="btn sm pri" id="mkq">Soru olarak kaydet</button><span class="small muted" id="mkqs"></span></div>
${sample ? `<h3>Claude'a sor</h3><p class="small muted">Sayısal değerler motordan gelir; Claude yalnızca yorumlar. İnternet gerekir.</p><textarea id="ask" rows="3" placeholder="Örneğin: Neden 13/7 8/7 yerine bu hamle daha iyi? Rakip neden take edebiliyor?"></textarea><div class="row"><button class="btn sm" id="askb">Sor</button></div><div id="ans" class="ans"></div>` : '<p class="small muted">Claude\'a soru sorma bu görünümde kullanılamıyor (internet ya da Claude bağlantısı yok).</p>'}</div>`;
  }
  function describe(r) {
    const b = r.b, me = [], op = [];
    for (let p = 1; p <= 24; p++) { if (b[1][p - 1]) me.push(`${p}:${b[1][p - 1]}`); if (b[0][24 - p]) op.push(`${p}:${b[0][24 - p]}`); }
    let s = `Backgammon position from the viewpoint of the player on roll (moving from point 24 to 1, home board = points 1-6). Points use the roller's numbering for both sides.\nRoller checkers (point:count): ${me.join(' ')}; on bar: ${b[1][24]}; borne off: ${15 - b[1].reduce((a, c) => a + c, 0)}.\nOpponent checkers (point:count, roller numbering): ${op.join(' ')}; on bar: ${b[0][24]}; borne off: ${15 - b[0].reduce((a, c) => a + c, 0)}.\nPip counts: roller ${BG.pip(b[1])}, opponent ${BG.pip(b[0])}. GNU Position ID ${toID(b)}.\n`;
    s += r.m.len ? `Match to ${r.m.len}: roller ${r.m.myScore}, opponent ${r.m.oppScore}${r.m.crawford ? ', Crawford game' : ''}. ` : 'Money game, Jacoby off. ';
    s += `Cube ${r.m.cube}, ${r.m.owner === -1 ? 'centered' : r.m.owner === 1 ? 'owned by roller' : 'owned by opponent'}.\n`;
    if (r.kind === 'move') s += `Dice ${r.dice[0]}-${r.dice[1]}. GNU Backgammon 1.07 ${r.ply}-ply ranking (cubeful equity, win%, gammon%):\n` + r.list.slice(0, 8).map((h, i) => `${i + 1}. ${h.m} eq ${h.eq.toFixed(3)} win ${(h.p[0] * 100).toFixed(1)} gammon ${(h.p[1] * 100).toFixed(1)}`).join('\n');
    else s += `No dice (cube decision). GNU Backgammon 1.07 ${r.ply}-ply: ${r.txt}. No double ${r.c.nd.toFixed(3)}, Double/Take ${r.c.dt.toFixed(3)}, Double/Pass ${r.c.dp.toFixed(3)}. Roller win ${(r.c.p[0] * 100).toFixed(1)}%, gammon ${(r.c.p[1] * 100).toFixed(1)}%, backgammon ${(r.c.p[2] * 100).toFixed(1)}%, loses gammon ${(r.c.p[3] * 100).toFixed(1)}%.`;
    return s;
  }
  function bindTail() {
    $('#mkq').onclick = () => { const id = APP.addOwn(lastResult); $('#mkqs').textContent = id ? 'Kaydedildi. Sınavlar > Kendi pozisyonlarım altında çözebilirsin.' : 'Kaydedilemedi.'; };
    const ab = $('#askb'); if (!ab) return;
    ab.onclick = async () => {
      const q = $('#ask').value.trim(); if (!q) return;
      const out = $('#ans'); out.textContent = 'Claude düşünüyor…'; ab.disabled = true;
      const prompt = `You are a backgammon coach for a tournament player who wants to become an expert. Answer in Turkish, keeping standard backgammon terms in English. Be precise and honest. Use ONLY the engine numbers below for any equity or probability; never invent numbers. If the engine numbers do not settle the question, say so. Keep it under 220 words.\n\n${describe(lastResult)}\n\nQuestion: ${q}`;
      try { await sample(prompt, { modelTier: 'complex', onText: ({ text }) => { out.textContent = text; } }); }
      catch (e) { out.textContent = 'Cevap alınamadı (' + (e && e.code ? e.code : 'hata') + ').'; }
      ab.disabled = false;
    };
  }
  let canImg = false;
  async function detect() {
    try { if (window.claude && window.claude.use) { const s = await window.claude.use('sample'); if (s) { sample = s; try { const lim = await s.limits(); canImg = !!(lim && lim.images); } catch (e) { } return; } } } catch (e) { }
    sample = false;
  }
  detect();
  return { view, engine, toID, fromID, describe, fromPhoto };
})();
