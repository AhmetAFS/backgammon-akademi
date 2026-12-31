/* Tahta çizimi: gerçekçi ahşap çerçeve, keçe zemin, fildişi/bordo taşlar.
   b = [rakip[25], ben[25]]; her dizi kendi bakış açısından (0 = kendi 1 numaralı hanesi, 24 = bar).
   Ekranda "ben" (sırası gelen oyuncu) açık renkli taşlarla oynar, 24'ten 1'e doğru ilerler; evi sağ alt. */
const BG = (() => {
  const W = 640, H = 480, PW = 45, R = 20;
  const NS = 'http://www.w3.org/2000/svg';
  let uid = 0;
  // renkler ayarlardan gelir; ayar dosyası olmadan (test sayfaları) klasik tahta çizilir
  const AY = typeof AYAR === 'undefined' ? null : AYAR;
  const BOARD0 = { fr: ['#8a5a33', '#6b4124', '#4a2a15'], fe: '#1f5a43', a: ['#e9dcc0', '#cdb88f'], b: ['#7a2b23', '#5a1a15'], ed: '#2b1609', tr: '#3c2414', no: '#f3e6cf', wood: 1 };
  const SET0 = { l: ['#fffdf6', '#efe6d2', '#c9b994', '#b7a57f', '#d8caa8', '#3b2416'], d: ['#5b5552', '#2a2624', '#0d0b0a', '#000', '#3a3532', '#f2e8d8'] };
  const TB = () => AY ? AY.tahta() : BOARD0, TS = () => AY ? AY.taslar() : SET0, play = s => { if (AY) AY.cal(s); };
  const still = () => AY ? AY.azHareket() : matchMedia('(prefers-reduced-motion: reduce)').matches, pace = () => AY ? AY.hiz() : 1;
  const egim = () => AY && typeof B3 !== 'undefined' ? AY.egim() : 0; // 0: düz tahta
  function px(p) { // roller point 1..24 -> {x, top}
    if (p <= 6) return { x: 600 - 22.5 - (p - 1) * PW, top: false };
    if (p <= 12) return { x: 290 - 22.5 - (p - 7) * PW, top: false };
    if (p <= 18) return { x: 20 + 22.5 + (p - 13) * PW, top: true };
    return { x: 330 + 22.5 + (p - 19) * PW, top: true };
  }
  function slot(p, i) { // i-th checker (0-based) on point p
    const q = px(p), k = Math.min(i, 4);
    return { x: q.x, y: q.top ? 20 + R + k * 2 * R : 460 - R - k * 2 * R };
  }
  function barSlot(me, i) { const k = Math.min(i, 3); return { x: 310, y: me ? 290 + R + k * 2 * R : 190 - R - k * 2 * R }; }
  // board in roller numbering: pts[p] = +n (mine) / -n (opponent's)
  // hava: taşı o an havada olan taraf (0 rakip, 1 ben); havadaki taş toplanmış sayılmaz
  function toPts(b, hava) {
    const pts = new Array(26).fill(0);
    for (let i = 0; i < 24; i++) { if (b[1][i]) pts[i + 1] += b[1][i]; if (b[0][i]) pts[24 - i] -= b[0][i]; }
    return { pts, myBar: b[1][24], opBar: b[0][24], myOff: 15 - b[1].reduce((a, c) => a + c, 0) - (hava === 1), opOff: 15 - b[0].reduce((a, c) => a + c, 0) - (hava === 0) };
  }
  function defs(id) {
    const T = TB(), C = TS(), g3 = c => `<stop offset="0" stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/>`, g2 = c => `<stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/>`;
    return `<defs>
<filter id="grain${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.35" numOctaves="3" seed="4" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0.30  0 0 0 0 0.17  0 0 0 0 0.08  0 0 0 0.55 0"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in="SourceGraphic" mode="multiply"/></filter>
<filter id="felt${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="9" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.18 0"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in="SourceGraphic" mode="multiply"/></filter>
<filter id="sh${id}" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="1.2" dy="2.2" stdDeviation="1.6" flood-color="#000" flood-opacity=".45"/></filter>
<linearGradient id="frame${id}" x1="0" y1="0" x2="1" y2="1">${g3(T.fr)}</linearGradient>
<linearGradient id="ptA${id}" x1="0" y1="0" x2="0" y2="1">${g2(T.a)}</linearGradient>
<linearGradient id="ptB${id}" x1="0" y1="0" x2="0" y2="1">${g2(T.b)}</linearGradient>
<radialGradient id="ckL${id}" cx=".38" cy=".32" r=".75">${g3(C.l)}</radialGradient>
<radialGradient id="ckD${id}" cx=".38" cy=".32" r=".75">${g3(C.d)}</radialGradient>
<marker id="ah${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ffd34d"/></marker>
</defs>`;
  }
  function checker(id, x, y, mine, extra = '') {
    const g = mine ? `ckL${id}` : `ckD${id}`, c = TS()[mine ? 'l' : 'd'], rim = c[3];
    return `<g class="ck" ${extra} transform="translate(${x} ${y})" filter="url(#sh${id})"><circle r="${R - 0.5}" fill="url(#${g})" stroke="${rim}" stroke-width="1.2"/><circle r="${R - 6}" fill="none" stroke="${c[4]}" stroke-width="1.6"/><circle r="${R - 9}" fill="none" stroke="${mine ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.08)'}" stroke-width="1"/></g>`;
  }
  function render(b, o = {}) {
    const eg = egim(); if (eg) return B3.render(b, o, eg);
    const T = TB(), C = TS(), id = 'b' + (++uid), S = toPts(b, o.hava), out = [], GF = o.lite || !T.wood ? '' : `filter="url(#grain${id})"`, FF = o.lite ? '' : `filter="url(#felt${id})"`;
    out.push(`<svg class="board" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.label || 'Tavla tahtası'}" xmlns="${NS}">${defs(id)}`);
    out.push(`<rect x="0" y="0" width="${W}" height="${H}" rx="14" fill="url(#frame${id})" ${GF}/>`);
    out.push(`<rect x="20" y="20" width="270" height="440" fill="${T.fe}" ${FF}/><rect x="330" y="20" width="270" height="440" fill="${T.fe}" ${FF}/>`);
    out.push(`<rect x="290" y="14" width="40" height="452" fill="url(#frame${id})" ${GF}/><rect x="604" y="20" width="30" height="440" rx="4" fill="${T.tr}"/>`);
    out.push(`<rect x="18" y="18" width="274" height="444" fill="none" stroke="${T.ed}" stroke-width="3"/><rect x="328" y="18" width="274" height="444" fill="none" stroke="${T.ed}" stroke-width="3"/>`);
    const hl = {}; (o.hl || []).forEach(h => hl[h.p] = h.c || '#ffd34d');
    for (let p = 1; p <= 24; p++) {
      const q = px(p), x0 = q.x - PW / 2 + 2, x1 = q.x + PW / 2 - 2, yb = q.top ? 20 : 460, yt = q.top ? 205 : 275;
      const alt = (p % 2 === 0) ? `ptA${id}` : `ptB${id}`;
      out.push(`<path d="M${x0} ${yb}L${x1} ${yb}L${q.x} ${yt}Z" fill="url(#${alt})" stroke="rgba(0,0,0,.25)"/>`);
      if (hl[p]) out.push(`<path d="M${x0} ${yb}L${x1} ${yb}L${q.x} ${yt}Z" fill="${hl[p]}" fill-opacity=".38" stroke="${hl[p]}" stroke-width="2.5"/>`);
      const ly = q.top ? 12 : 474;
      if (o.numbers !== false && !(AY && !AY.get().numara && !o.edit)) out.push(`<text x="${q.x}" y="${ly}" text-anchor="middle" font-size="11" font-weight="700" fill="${T.no}" font-family="system-ui,sans-serif">${p}</text>`);
    }
    for (let p = 1; p <= 24; p++) {
      const n = Math.abs(S.pts[p]); if (!n) continue; const mine = S.pts[p] > 0;
      for (let i = 0; i < Math.min(n, 5); i++) { const s = slot(p, i); out.push(checker(id, s.x, s.y, mine, `data-p="${p}" data-i="${i}"`)); }
      if (n > 5) { const s = slot(p, 4); out.push(`<text x="${s.x}" y="${s.y + 5}" text-anchor="middle" font-size="15" font-weight="800" fill="${C[mine ? 'l' : 'd'][5]}" font-family="system-ui,sans-serif">${n}</text>`); }
    }
    for (let i = 0; i < Math.min(S.myBar, 4); i++) { const s = barSlot(true, i); out.push(checker(id, s.x, s.y, true, `data-p="25" data-i="${i}"`)); }
    for (let i = 0; i < Math.min(S.opBar, 4); i++) { const s = barSlot(false, i); out.push(checker(id, s.x, s.y, false, `data-p="0" data-i="${i}"`)); }
    if (S.myBar > 4) out.push(`<text x="310" y="${barSlot(true, 3).y + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="${C.l[5]}">${S.myBar}</text>`);
    if (S.opBar > 4) out.push(`<text x="310" y="${barSlot(false, 3).y + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="${C.d[5]}">${S.opBar}</text>`);
    for (let i = 0; i < S.myOff; i++) out.push(`<rect x="607" y="${454 - i * 9}" width="24" height="7" rx="2" fill="url(#ckL${id})" stroke="#9c8a63" stroke-width=".8"/>`);
    for (let i = 0; i < S.opOff; i++) out.push(`<rect x="607" y="${23 + i * 9}" width="24" height="7" rx="2" fill="url(#ckD${id})" stroke="#000" stroke-width=".8"/>`);
    if (o.cube) { const cy = o.cube.pos === 'me' ? 420 : o.cube.pos === 'opp' ? 60 : 240; out.push(`<g transform="translate(619 ${cy})" filter="url(#sh${id})"><rect x="-15" y="-15" width="30" height="30" rx="5" fill="#fbf8f1" stroke="#8a7a5a"/><text y="6" text-anchor="middle" font-size="15" font-weight="800" fill="#1f1a14" font-family="system-ui,sans-serif">${o.cube.v || 64}</text></g>`); }
    (o.arr || []).forEach(([f, t]) => {
      const a = f === 25 ? { x: 310, y: 300 } : slot(f, Math.max(0, Math.abs(S.pts[f]) - 1)), z = t === 0 ? { x: 619, y: 440 } : slot(t, Math.max(0, Math.abs(S.pts[t])));
      const mx = (a.x + z.x) / 2, my = Math.min(a.y, z.y) - 40 + (px(t || 1).top ? 80 : 0);
      out.push(`<path d="M${a.x} ${a.y}Q${mx} ${my} ${z.x} ${z.y}" fill="none" stroke="#ffd34d" stroke-width="3.5" stroke-dasharray="7 5" marker-end="url(#ah${id})"/>`);
    });
    (o.lab || []).forEach(l => {
      const q = l.p === 25 ? { x: 310, top: false } : px(l.p), y = q.top ? 232 : 248, w = Math.max(40, l.t.length * 7.4 + 14);
      const x = Math.min(Math.max(q.x, 20 + w / 2), 600 - w / 2);
      out.push(`<g><rect x="${x - w / 2}" y="${y - 13}" width="${w}" height="22" rx="11" fill="#13201a" fill-opacity=".88" stroke="#ffd34d"/><text x="${x}" y="${y + 3}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff3cf" font-family="system-ui,sans-serif">${l.t}</text></g>`);
    });
    if (o.edit) {
      for (let p = 1; p <= 24; p++) { const q = px(p); out.push(`<rect data-pt="${p}" x="${q.x - PW / 2}" y="${q.top ? 20 : 250}" width="${PW}" height="210" fill="transparent" style="cursor:pointer"><title>${p}</title></rect>`); }
      out.push(`<rect data-pt="0" x="290" y="20" width="40" height="215" fill="transparent" style="cursor:pointer"><title>Rakibin barı</title></rect><rect data-pt="25" x="290" y="245" width="40" height="215" fill="transparent" style="cursor:pointer"><title>Senin barın</title></rect>`);
    }
    (o.hit || []).forEach(({ p, l }) => { // oyunda seçilebilen haneler (0 = dışarı, 25 = bar)
      const q = p >= 1 && p <= 24 ? px(p) : null, x = q ? q.x - PW / 2 : p === 25 ? 290 : 602, y = q && q.top ? 20 : 250;
      out.push(`<rect class="hit" data-hit="${p}" x="${x}" y="${y}" width="${q ? PW : p === 25 ? 40 : 38}" height="210" rx="4" fill="transparent" role="button" tabindex="0" aria-label="${l}"/>`);
    });
    out.push('</svg>');
    return out.join('');
  }
  // Pozisyon kurucu (ders görselleri için): me/opp sözlükleri sırası gelen oyuncunun numaralandırmasıyla verilir
  function P(me = {}, opp = {}, myBar = 0, opBar = 0) {
    const m = new Array(25).fill(0), o = new Array(25).fill(0);
    for (const k in me) m[k - 1] = me[k];
    for (const k in opp) o[24 - k] = opp[k];
    m[24] = myBar; o[24] = opBar; return [o, m];
  }
  const START = P({ 24: 2, 13: 5, 8: 3, 6: 5 }, { 1: 2, 12: 5, 17: 3, 19: 5 });
  function pip(side) { let s = 0; for (let i = 0; i < 25; i++) s += (i + 1) * side[i]; return s; }
  // gnubg hamle notasyonu -> tek adımlar [{f,t,hit}]
  function parseMove(s) {
    const steps = [];
    s.trim().split(/\s+/).forEach(tok => {
      let rep = 1; const m = tok.match(/\((\d)\)$/); if (m) { rep = +m[1]; tok = tok.replace(/\(\d\)$/, ''); }
      const parts = tok.split('/');
      for (let r = 0; r < rep; r++) for (let i = 0; i < parts.length - 1; i++) {
        const f = parts[i].replace('*', ''), t = parts[i + 1];
        steps.push({ f: f === 'bar' ? 25 : +f, t: t.startsWith('off') ? 0 : +t.replace('*', ''), hit: t.includes('*') });
      }
    });
    return steps;
  }
  function applyStep(b, st) {
    const o = b[0].slice(), m = b[1].slice();
    m[st.f === 25 ? 24 : st.f - 1]--;
    if (st.t > 0) { m[st.t - 1]++; const oi = 24 - st.t; if (o[oi] === 1) { o[oi] = 0; o[24]++; } }
    return [o, m];
  }
  function applyMove(b, s) { let x = b; parseMove(s).forEach(st => x = applyStep(x, st)); return x; }
  // Hamle animasyonu: host içindeki tahtayı adım adım yeniden çizer, kayan taşı rAF ile hareket ettirir
  // o.side = 0: hamleyi rakip (koyu taşlar) yapar; b yine "ben" gözünden, notasyon rakibin numaralarıyla verilir
  async function animate(host, b, move, o = {}) {
    const op = o.side === 0, sw = x => op ? [x[1], x[0]] : x, pos = p => op ? 25 - p : p, cnt = (S, p) => Math.abs(S.pts[p]);
    const reduce = still(), eg = egim();
    let cur = b; host.innerHTML = render(cur, o);
    for (const st of parseMove(move)) {
      const S = toPts(cur);
      const from = st.f === 25 ? barSlot(!op, Math.max(0, (op ? S.opBar : S.myBar) - 1)) : slot(pos(st.f), Math.min(cnt(S, pos(st.f)) - 1, 4));
      const nb = sw(applyStep(sw(cur), st)), S2 = toPts(nb);
      const to = st.t === 0 ? { x: 619, y: op ? 40 : 440 } : slot(pos(st.t), Math.min(cnt(S2, pos(st.t)) - 1, 4));
      if (!reduce && eg) await B3.fly(host, cur, sw(applyStepRemoveOnly(sw(cur), st)), nb, st, o, eg, 560 * pace());
      else if (!reduce) {
        host.innerHTML = render(sw(applyStepRemoveOnly(sw(cur), st)), { ...o, hava: op ? 0 : 1 });
        const svg = host.querySelector('svg'), id = svg.querySelector('filter').id.replace('grain', '');
        const g = document.createElementNS(NS, 'g'); g.innerHTML = checker(id, 0, 0, !op); svg.appendChild(g);
        await new Promise(res => { const t0 = performance.now(), d = 520 * pace(); (function fr(t) { const k = Math.min(1, (t - t0) / d), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; const x = from.x + (to.x - from.x) * e, y = from.y + (to.y - from.y) * e - Math.sin(Math.PI * e) * 46; g.setAttribute('transform', `translate(${x} ${y}) scale(${1 + .12 * Math.sin(Math.PI * e)})`); k < 1 ? requestAnimationFrame(fr) : res(); })(t0); });
      }
      if (host.isConnected) play(st.hit ? 'kir' : 'tas');
      cur = nb; host.innerHTML = render(cur, o);
      if (!reduce) await new Promise(r => setTimeout(r, 120 * pace()));
    }
    return cur;
  }
  function applyStepRemoveOnly(b, st) { const o = b[0].slice(), m = b[1].slice(); m[st.f === 25 ? 24 : st.f - 1]--; return [o, m]; }
  // 3B zar ve küp
  const FACE = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
  const ROT = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [180, 0] };
  function dieHTML() {
    const faces = [[1, 'f1'], [2, 'f2'], [3, 'f3'], [4, 'f4'], [5, 'f5'], [6, 'f6']].map(([v, c]) => `<div class="face ${c}">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<i class="${FACE[v].includes(i) ? 'pp' : ''}"></i>`).join('')}</div>`).join('');
    return `<div class="die"><div class="cubebox">${faces}</div></div>`;
  }
  // quiet: süs olarak duran zarlar ses çıkarmaz
  function roll(host, d, quiet) {
    if (!quiet) play('zar');
    host.innerHTML = d.map(() => dieHTML()).join('');
    const reduce = still(), eg = egim();
    host.querySelectorAll('.cubebox').forEach((c, k) => {
      if (eg) B3.zar(c, ROT[d[k]], eg);
      const [rx, ry] = ROT[d[k]], sx = reduce ? 0 : 720 + 360 * k, sy = reduce ? 0 : 1080 - 360 * k;
      c.style.transition = 'none'; c.style.transform = `rotateX(${rx + 37}deg) rotateY(${ry - 63}deg)`;
      requestAnimationFrame(() => requestAnimationFrame(() => { c.style.transition = reduce ? 'none' : `transform ${(1 + k * .18) * pace()}s cubic-bezier(.2,.75,.25,1)`; c.style.transform = `rotateX(${rx + sx}deg) rotateY(${ry + sy}deg)`; }));
    });
  }
  function cubeHTML() { return `<div class="dcube"><div class="cubebox">${[64, 2, 4, 8, 16, 32].map((v, i) => `<div class="face c${i}">${v}</div>`).join('')}</div></div>`; }
  function turnCube(host, to) { // 64 (ortada) -> 2,4...
    play('kup');
    host.innerHTML = cubeHTML(); const c = host.querySelector('.cubebox');
    const R = { 64: [0, 0], 2: [0, -90], 4: [-90, 0], 8: [90, 0], 16: [0, 90], 32: [180, 0] }[to] || [0, 0];
    const reduce = still();
    c.style.transform = 'rotateX(-20deg) rotateY(25deg)';
    requestAnimationFrame(() => requestAnimationFrame(() => { c.style.transition = reduce ? 'none' : 'transform 1.1s cubic-bezier(.3,.8,.3,1)'; c.style.transform = `rotateX(${R[0] - 20}deg) rotateY(${R[1] + 25 + (reduce ? 0 : 360)}deg)`; }));
  }
  return { render, P, START, pip, parseMove, applyMove, animate, roll, turnCube, toPts };
})();
