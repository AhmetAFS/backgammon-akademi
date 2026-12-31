/* 3 boyutlu tahta: bütün noktalar gerçek bir kamera izdüşümünden geçer. Ayarlarda 3B seçilince board.js çizimi ve canlandırmayı buraya verir;
   seçenekler (hl, hit, arr, lab, edit, cube, lite) düz tahtayla aynıdır. */
const B3 = (() => {
  const R = 19.4, HC = 11, RAIL = 13, BASE = -20, D = 1150; let uid = 0;
  const cam = tilt => { const t = tilt * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
    const f = (x, y, z = 0) => { const X = x - 320, Y = y - 240, k = D / (D - (Y * s + z * c)); return [X * k, (Y * c - z * s) * k, k]; }; f.c = c; f.s = s; f.tilt = tilt; return f; };
  const n = v => v.toFixed(1), pts = a => a.map(p => n(p[0]) + ' ' + n(p[1])).join('L'), poly = (f, a, attr) => `<path d="M${pts(a.map(p => f(...p)))}Z" ${attr}/>`;
  const quad = (f, x0, y0, x1, y1, z, attr) => poly(f, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], attr);
  const mix = (a, b, k) => { const h = c => [1, 3, 5].map(i => parseInt((c.length === 4 ? '#' + [...c.slice(1)].map(x => x + x).join('') : c).slice(i, i + 2), 16)), p = h(a), q = h(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const px = p => p <= 6 ? { x: 577.5 - (p - 1) * 45 } : p <= 12 ? { x: 267.5 - (p - 7) * 45 } : p <= 18 ? { x: 42.5 + (p - 13) * 45, top: 1 } : { x: 352.5 + (p - 19) * 45, top: 1 };
  // 5'ten çok taş ikinci kata çıkar
  const slot = (p, i) => { const q = px(p), l = Math.floor(i / 5), k = i % 5; return { x: q.x, y: q.top ? 41 + k * 40 + l * 3 : 439 - k * 40 - l * 3, z: l * HC }; };
  const bar = (me, i) => ({ x: 310, y: me ? 300 + i * 40 : 180 - i * 40, z: RAIL });
  function defs(id, T, C) {
    const lg = (n, a, v = '0 0 1 0') => { const [x1, y1, x2, y2] = v.split(' '); return `<linearGradient id="${n}${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${a.map(([o, c, q]) => `<stop offset="${o}" stop-color="${c}"${q != null ? ` stop-opacity="${q}"` : ''}/>`).join('')}</linearGradient>`; };
    const ck = (k, c) => lg('sd' + k, [[0, mix(c[1], c[2], .55)], [.24, mix(c[0], c[1], .5)], [.55, mix(c[1], c[2], .75)], [1, mix(c[2], '#000000', .38)]]) + lg('tp' + k, [[0, c[0]], [.5, c[1]], [1, mix(c[1], c[2], .85)]], '.15 0 .85 1') + lg('in' + k, [[0, mix(c[2], c[3], .35)], [.45, c[1]], [1, c[0]]], '.15 0 .85 1');
    return `<defs>${ck('L', C.l)}${ck('D', C.d)}
${lg('fr', [[0, mix(T.fr[0], '#ffffff', .1)], [.5, T.fr[1]], [1, T.fr[2]]], '0 0 1 1')}${lg('ff', [[0, mix(T.fr[1], '#ffffff', .06)], [.25, T.fr[1]], [1, mix(T.fr[2], '#000000', .45)]], '0 0 0 1')}
${lg('pa', [[0, T.a[0]], [1, T.a[1]]], '0 0 0 1')}${lg('pb', [[0, T.b[0]], [1, T.b[1]]], '0 0 0 1')}${lg('wt', [[0, '#000', .5], [1, '#000', 0]], '0 0 0 1')}${lg('wl', [[0, '#000', .42], [1, '#000', 0]])}
<radialGradient id="sw${id}"><stop offset=".62" stop-opacity=".5"/><stop offset=".8" stop-opacity=".26"/><stop offset="1" stop-opacity="0"/></radialGradient>
<radialGradient id="lt${id}" cx=".3" cy=".15" r="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient>
<marker id="ah${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ffd34d"/></marker>
<filter id="gr${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.35" numOctaves="3" seed="4" result="n"/><feColorMatrix in="n" values="0 0 0 0 .3 0 0 0 0 .17 0 0 0 0 .08 0 0 0 .5 0"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in="SourceGraphic" mode="multiply"/></filter>
<filter id="fe${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="9" result="n"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .18 0"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in="SourceGraphic" mode="multiply"/></filter></defs>`;
  }
  const el = (f, x, y, z, r, attr) => { const [a, b, k] = f(x, y, z); return `<ellipse cx="${n(a)}" cy="${n(b)}" rx="${n(r * k)}" ry="${n(r * k * f.c)}" ${attr}/>`; };
  const shadow = (f, id, x, y, z, up = 0) => el(f, x + 4 + up * .35, y + 4 + up * .25, z, R * (1.24 + up * .004), `fill="url(#sw${id})" opacity="${(1 - Math.min(.55, up / 130)).toFixed(2)}"`);
  // yan yüzü olan silindir taş
  function disc(f, id, C, x, y, z, mine, txt) {
    const k = mine ? 'L' : 'D', c = C[mine ? 'l' : 'd'], a = f(x, y, z), b = f(x, y, z + HC), ra = R * a[2], rb = R * b[2], ya = ra * f.c, yb = rb * f.c;
    let ux = (b[0] - a[0]) / ra, uy = (b[1] - a[1]) / ya; const l = Math.hypot(ux, uy) || 1; ux /= l; uy /= l;
    const q = (c, rx, ry, s) => `${n(c[0] - uy * rx * s)} ${n(c[1] + ux * ry * s)}`;
    const line = mine ? 'rgba(60,45,20,.55)' : 'rgba(0,0,0,.75)';
    return `<path d="M${q(b, rb, yb, 1)}L${q(a, ra, ya, 1)}A${n(ra)} ${n(ya)} 0 0 1 ${q(a, ra, ya, -1)}L${q(b, rb, yb, -1)}Z" fill="url(#sd${k}${id})" stroke="${line}" stroke-width=".7"/>`
      + el(f, x, y, z + HC, R, `fill="url(#tp${k}${id})" stroke="${line}" stroke-width=".5"`) + el(f, x, y, z + HC, R - 1.2, `fill="none" stroke="#fff" stroke-opacity="${mine ? .75 : .28}" stroke-width=".9"`)
      + el(f, x, y, z + HC, R - 5.6, `fill="url(#in${k}${id})" stroke="${mix(c[2], c[3], .4)}" stroke-opacity=".6" stroke-width=".8"`) + el(f, x, y, z + HC - .6, R - 8, `fill="url(#tp${k}${id})"`)
      + (txt ? flat(f, x, y, z + HC, `<text y="5.5" text-anchor="middle" font-size="16" font-weight="800" fill="${c[5]}" font-family="system-ui,sans-serif">${txt}</text>`) : '');
  }
  const flat = (f, x, y, z, inner) => { const [a, b, k] = f(x, y, z); return `<g transform="matrix(${k.toFixed(3)} 0 0 ${(k * f.c).toFixed(3)} ${n(a)} ${n(b)})">${inner}</g>`; };
  function box(f, x, y, z, w, d, h, top, front, side, r, inner) {
    const x0 = x - w / 2, x1 = x + w / 2, y0 = y - d / 2, y1 = y + d / 2, sx = x > 320 ? x0 : x1;
    return poly(f, [[sx, y0, z], [sx, y0, z + h], [sx, y1, z + h], [sx, y1, z]], `fill="${side}"`) + poly(f, [[x0, y1, z], [x1, y1, z], [x1, y1, z + h], [x0, y1, z + h]], `fill="${front}" stroke="${front}" stroke-width="1" stroke-linejoin="round"`) + quad(f, x0, y0, x1, y1, z + h, `fill="${top}" stroke="${r}" stroke-width="1" stroke-linejoin="round"`) + (inner ? flat(f, x, y, z + h, inner) : '');
  }
  function render(b, o, tilt) {
    const f = cam(tilt), T = AYAR.tahta(), C = AYAR.taslar(), id = '3b' + (++uid), S = BG.toPts(b, o.hava), z = RAIL, out = [], FE = o.lite ? '' : `filter="url(#fe${id})"`, hl = {}, G = T.wood && !o.lite ? `filter="url(#gr${id})"` : '';
    const L = f(0, 480, BASE)[0], L2 = f(0, 480, z)[0], top = f(0, 0, z)[1], bot = f(0, 480, BASE)[1], x0 = Math.min(L, L2) - 6, y0 = top - 5;
    out.push(`<svg class="board b3" viewBox="${n(x0)} ${n(y0)} ${n(-2 * x0)} ${n(bot - y0 + 12)}" role="img" aria-label="${o.label || 'Tavla tahtası'}" xmlns="http://www.w3.org/2000/svg">${defs(id, T, C)}`);
    const wells = [[20, 290], [330, 600], [604, 634]];
    (o.hl || []).forEach(h => hl[h.p] = h.c || '#ffd34d');
    // zemin ve haneler
    out.push(quad(f, 0, 0, 640, 480, 0, `fill="${T.tr}"`));
    wells.slice(0, 2).forEach(([a, c]) => out.push(quad(f, a, 20, c, 460, 0, `fill="${T.fe}" ${FE}`)));
    for (let p = 1; p <= 24; p++) { const q = px(p), y = q.top ? 20 : 460, t = q.top ? 208 : 272; out.push(poly(f, [[q.x - 20.5, y], [q.x + 20.5, y], [q.x, t]], `fill="url(#p${p % 2 ? 'b' : 'a'}${id})" stroke="#000" stroke-opacity=".3" stroke-width=".8"`)); if (hl[p]) out.push(poly(f, [[q.x - 20.5, y], [q.x + 20.5, y], [q.x, t]], `fill="${hl[p]}" fill-opacity=".45" stroke="${hl[p]}" stroke-width="2.5"`)); }
    wells.slice(0, 2).forEach(([a, c]) => out.push(quad(f, a, 20, c, 460, 0, `fill="url(#lt${id})"`)));
    // iç duvarlar ve duvar gölgeleri
    wells.forEach(([a, c]) => { out.push(quad(f, a, 20, c, 36, 0, `fill="url(#wt${id})"`), quad(f, a, 20, a + 14, 460, 0, `fill="url(#wl${id})"`), poly(f, [[a, 20, 0], [c, 20, 0], [c, 20, z], [a, 20, z]], `fill="${mix(T.fr[2], '#000000', .25)}"`));
      if (a < 320) out.push(poly(f, [[a, 20, 0], [a, 460, 0], [a, 460, z], [a, 20, z]], `fill="${mix(T.fr[2], '#000000', .4)}"`)); else out.push(poly(f, [[c, 20, 0], [c, 460, 0], [c, 460, z], [c, 20, z]], `fill="${T.fr[1]}"`)); });
    // kenarlar: arka, yanlar, orta bar
    const rail = (a, y, c, d) => out.push(quad(f, a, y, c, d, z, `fill="url(#fr${id})" ${G}`));
    rail(0, 0, 640, 20); rail(0, 19.5, 20, 480); rail(634, 19.5, 640, 480); rail(600, 19.5, 604, 480);
    // toplanan taşlar (kenar üstünde dik durur)
    for (let i = 0; i < S.opOff; i++) out.push(box(f, 619, 28 + i * 9.5, 0, 27, 8.4, 17, C.d[1], C.d[2], C.d[2], C.d[4]));
    const mine = []; for (let i = S.myOff - 1; i >= 0; i--) mine.push(box(f, 619, 452 - i * 9.5, 0, 27, 8.4, 17, C.l[1], C.l[2], C.l[2], C.l[3]));
    const list = [];
    for (let p = 1; p <= 24; p++) { const c = Math.abs(S.pts[p]); for (let i = 0; i < c; i++) list.push({ ...slot(p, i), m: S.pts[p] > 0, t: c > 5 && i === c - 1 ? c : '' }); }
    list.sort((a, c) => a.z - c.z || a.y - c.y);
    list.filter(c => !c.z).forEach(c => out.push(shadow(f, id, c.x, c.y, 0)));
    list.forEach(c => out.push(c.z ? el(f, c.x + 3, c.y + 3, c.z, R * 1.02, 'fill="#000" opacity=".28"') : '', disc(f, id, C, c.x, c.y, c.z, c.m, c.t)));
    rail(290, 19.5, 330, 480);
    out.push(poly(f, [[310, 20, z + .1], [310, 460, z + .1]], 'stroke="#000" stroke-opacity=".45" stroke-width="1.6" fill="none"'));
    [90, 390].forEach(y => out.push(quad(f, 303, y - 17, 317, y + 17, z + .5, 'fill="#c9a14a" stroke="#6e5118" stroke-width=".8"')));
    for (const [me, c] of [[0, S.opBar], [1, S.myBar]]) for (let i = 0; i < Math.min(4, c); i++) { const s = bar(me, i); out.push(shadow(f, id, s.x, s.y, s.z), disc(f, id, C, s.x, s.y, s.z, !!me, c > 4 && i === 3 ? c : '')); }
    const cube = () => { if (!o.cube) return; const y = o.cube.pos === 'me' ? 420 : o.cube.pos === 'opp' ? 60 : 240; out.push(quad(f, 603, y - 16, 640, y + 22, 1, 'fill="#000" opacity=".3"'), box(f, 619, y, 0, 29, 29, 27, '#fdfaf3', '#d9cfba', '#e9e1cf', '#fff', `<text y="6" text-anchor="middle" font-size="16" font-weight="800" fill="#1f1a14" font-family="system-ui,sans-serif">${o.cube.v || 64}</text>`)); };
    if (o.cube && o.cube.pos === 'me') { out.push(mine.join('')); cube(); } else { cube(); out.push(mine.join('')); }
    // ön kenar ve tahtanın ön yüzü
    rail(0, 460, 640, 480);
    out.push(poly(f, [[0, 480, z], [640, 480, z], [640, 480, BASE], [0, 480, BASE]], `fill="url(#ff${id})" ${G}`));
    out.push(poly(f, [[0, 480, z], [640, 480, z]], 'stroke="#fff" stroke-opacity=".3" stroke-width="1.4"'));
    wells.forEach(([a, c]) => out.push(`<path d="M${pts([f(a, 460, z), f(c, 460, z)])}" stroke="${mix(T.fr[0], '#ffffff', .3)}" stroke-opacity=".7" stroke-width="1.2"/>`));
    if (o.numbers !== false && (AYAR.get().numara || o.edit)) for (let p = 1; p <= 24; p++) { const q = px(p); out.push(flat(f, q.x, q.top ? 10 : 470, z, `<text y="4" text-anchor="middle" font-size="12.5" font-weight="700" fill="${T.no}" font-family="system-ui,sans-serif">${p}</text>`)); }
    // oklar havadan kavis çizer, etiketler tahtaya değil ekrana dönük durur
    (o.arr || []).forEach(([p, t]) => {
      const n0 = Math.abs(S.pts[p] || 0), a = p === 25 ? bar(true, 0) : slot(p, Math.max(0, n0 - 1)), c = t === 0 ? { x: 619, y: 440, z: 17 } : slot(t, Math.abs(S.pts[t])), P = [];
      for (let i = 0; i <= 16; i++) { const e = i / 16; P.push(f(a.x + (c.x - a.x) * e, a.y + (c.y - a.y) * e, HC + a.z + (c.z - a.z) * e + Math.sin(Math.PI * e) * 90)); }
      out.push(`<path d="M${pts(P)}" fill="none" stroke="#ffd34d" stroke-width="3.5" stroke-dasharray="7 5" marker-end="url(#ah${id})"/>`);
    });
    (o.lab || []).forEach(l => {
      const q = l.p === 25 ? { x: 310 } : px(l.p), [x1, y] = f(q.x, q.top ? 228 : 252), w = Math.max(40, l.t.length * 7.4 + 14), x = Math.min(Math.max(x1, f(20, 240)[0] + w / 2), f(600, 240)[0] - w / 2);
      out.push(`<g><rect x="${n(x - w / 2)}" y="${n(y - 11)}" width="${n(w)}" height="22" rx="11" fill="#13201a" fill-opacity=".88" stroke="#ffd34d"/><text x="${n(x)}" y="${n(y + 4)}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff3cf" font-family="system-ui,sans-serif">${l.t}</text></g>`);
    });
    // dokunma alanları: hane sütununun ekrandaki izdüşümü
    const alan = (x0, y0, x1, y1, attr, ic = '') => `<path d="M${pts([[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => f(p[0], p[1], HC / 2)))}Z" fill="transparent" ${attr}>${ic}</path>`;
    if (o.edit) {
      for (let p = 1; p <= 24; p++) { const q = px(p); out.push(alan(q.x - 22.5, q.top ? 16 : 250, q.x + 22.5, q.top ? 230 : 464, `data-pt="${p}" style="cursor:pointer"`, `<title>${p}</title>`)); }
      out.push(alan(290, 16, 330, 235, 'data-pt="0" style="cursor:pointer"', '<title>Rakibin barı</title>'), alan(290, 245, 330, 464, 'data-pt="25" style="cursor:pointer"', '<title>Senin barın</title>'));
    }
    (o.hit || []).forEach(({ p, l }) => {
      const q = p >= 1 && p <= 24 ? px(p) : null, x = q ? q.x - 22.5 : p === 25 ? 290 : 602;
      out.push(alan(x, q && q.top ? 16 : 250, x + (q ? 45 : p === 25 ? 40 : 38), q && q.top ? 230 : 464, `class="hit" data-hit="${p}" role="button" tabindex="0" aria-label="${l}"`));
    });
    out.push(`<g class="fly" data-id="${id}"></g></svg>`); return out.join('');
  }
  // bir adım: taş havaya kalkıp hanesine iner. cur: hamleden önce, ara: taş kalkmışken, son: hamleden sonra
  async function fly(host, cur, ara, son, st, o, tilt, ms) {
    const op = o.side === 0, me = op ? 0 : 1, P = p => op ? 25 - p : p, son1 = (b, i) => b[me][i] - 1, off = b => 15 - b[me].reduce((x, y) => x + y, 0);
    const a = st.f === 25 ? bar(!op, Math.min(3, son1(cur, 24))) : slot(P(st.f), son1(cur, st.f - 1)), k = off(son) - 1;
    const c = st.t === 0 ? { x: 619, y: op ? 28 + k * 9.5 : 452 - k * 9.5, z: 17 } : slot(P(st.t), son1(son, st.t - 1));
    host.innerHTML = render(ara, { ...o, hava: me }, tilt); const g = host.querySelector('.fly'), f = cam(tilt), id = g.dataset.id, C = AYAR.taslar(), t0 = performance.now();
    await new Promise(r => (function fr(t) { const q = Math.min(1, Math.max(0, (t - t0) / ms)), e = q < .5 ? 2 * q * q : 1 - (2 - 2 * q) ** 2 / 2, up = Math.sin(Math.PI * e) * 62, x = a.x + (c.x - a.x) * e, y = a.y + (c.y - a.y) * e, z = a.z + (c.z - a.z) * e; g.innerHTML = shadow(f, id, x, y, z, up) + disc(f, id, C, x, y, z + up, !op); q < 1 ? requestAnimationFrame(fr) : r(); })(t0));
  }
  // zarlar da tahtayla aynı açıdan görünür; bize bakan yan yüz gölgede kalır
  const YUZ = { 1: '', 6: 'rotateY(180deg)', 2: 'rotateY(90deg)', 5: 'rotateY(-90deg)', 3: 'rotateX(90deg)', 4: 'rotateX(-90deg)' };
  function zar(c, [a, b], tilt) {
    const w = document.createElement('div'); w.style.cssText = `width:100%;height:100%;transform-style:preserve-3d;transform:rotateX(${tilt}deg)`; c.replaceWith(w); w.append(c);
    for (const k in YUZ) if (new DOMMatrix(`rotateX(${a}deg) rotateY(${b}deg) ${YUZ[k]}`).transformPoint(new DOMPoint(0, 0, 1)).y > .9) c.querySelector('.f' + k).style.filter = 'brightness(.7)';
  }
  return { render, fly, zar };
})();
