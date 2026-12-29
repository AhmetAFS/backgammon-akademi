/* Gelişim grafiği: maçtan maça karar başına kayıp, hamle ve küp ayrı panellerde.
   Nokta tek maç, çizgi son WIN maçın bütün kararlarının ortalaması. */
const GELISIM = (() => {
  const WIN = 5, SHOW = 50;
  const KIND = [{ k: 'm', name: 'Hamle', cls: 'gm' }, { k: 'c', name: 'Küp', cls: 'gc' }];

  // hamle/küp ayrımı olmayan eski maçlar ve hiç kararı olmayanlar grafiğe girmez
  const usable = hist => hist.filter(h => h.mn != null && h.mn + h.cn > 0).sort((a, b) => a.t - b.t);
  // l'deki maçların karar sayısıyla ağırlıklı ortalaması; karar yoksa null
  const mean = (l, k) => { const n = l.reduce((s, h) => s + h[k + 'n'], 0); return n ? l.reduce((s, h) => s + h[k + 'l'], 0) / n : null; };
  // her maç için { v: o maçın ortalaması, avg: o tür kararı olan son WIN maçın ortalaması }; kararı yoksa null
  function series(l, k) {
    const seen = [];
    return l.map(h => { if (!h[k + 'n']) return null; seen.push(h); return { v: h[k + 'l'] / h[k + 'n'], avg: mean(seen.slice(-WIN), k) }; });
  }
  // son WIN maç ile ondan önceki WIN maç; ikisi de dolu değilse null
  function change(l, k) {
    const u = l.filter(h => h[k + 'n']); if (u.length < 2 * WIN) return null;
    return { now: mean(u.slice(-WIN), k), before: mean(u.slice(-2 * WIN, -WIN), k) };
  }
  // %10'dan küçük fark maçlar arası oynamadan ayırt edilemez
  const verdict = (now, before) => Math.abs(now - before) <= before * .1 ? 'benzer' : now < before ? '▼ daha iyi' : '▲ daha kötü';
  // 0'dan başlayan, yuvarlak adımlı eksen
  function axis(max) {
    const raw = Math.max(max, 10) / 3, p = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 5, 10].map(x => x * p).find(x => x >= raw);
    const r = []; for (let v = 0; ; v += step) { r.push(v); if (v >= max && r.length > 2) return r; }
  }

  const mE = x => Math.round(x * 1000), day = t => new Date(t).toLocaleDateString('tr-TR'), len = h => h.len ? h.len + ' puanlık maç' : 'Para oyunu';
  function html(hist) {
    const l = usable(hist), old = hist.filter(h => h.n && h.mn == null).length;
    if (l.length < 2) return hist.length ? `<h2>Maçlardaki gelişimin</h2><p class="muted">Grafik için ${l.length ? 'bir maç daha' : 'en az iki maç'} bitirmen gerekiyor.${old ? ' Eski sürümde oynanan maçlarda hamle ve küp ayrımı saklanmadığı için sayılmıyor.' : ''}</p>` : '';
    const say = KIND.map(({ k, name }) => {
      const c = change(l, k); if (!c) return '';
      const a = mE(c.now), b = mE(c.before), t = verdict(c.now, c.before);
      return `<div><b>${a}</b><span>${name}, son ${WIN} maç</span><span>önceki ${WIN}: ${b} · ${t}</span></div>`;
    }).join('');
    const last = l.slice(-SHOW), cell = (h, k) => h[k + 'n'] ? `${mE(h[k + 'l'] / h[k + 'n'])} (${h[k + 'n']})` : '—';
    return `<h2>Maçlardaki gelişimin</h2><p class="muted">Karar başına kayıp (mEMG); aşağı inmesi iyidir. Nokta tek maç, çizgi son ${WIN} maçın ortalaması. Tek maç şansa bağlı oynar, çizgiye bak.</p>
${say ? `<div class="stats">${say}</div>` : `<p class="small muted">Dönem karşılaştırması ${2 * WIN} maçtan sonra görünür.</p>`}
<div class="gchart" id="gch" tabindex="0" role="group" aria-label="Maç başına hamle ve küp kaybı grafiği. Sağ ve sol okla maçlar arasında gez; aynı değerler aşağıdaki tabloda."></div>
<p class="sr" id="gcs" aria-live="polite"></p>
<details><summary>Tablo olarak göster</summary><div class="scroll"><table><thead><tr><th>Tarih</th><th>Oyun</th><th>Hamle (karar)</th><th>Küp (karar)</th></tr></thead><tbody>${last.slice().reverse().map(h => `<tr><td>${day(h.t)}</td><td>${len(h)}${h.mode ? ' · turnuva' : ''}</td><td>${cell(h, 'm')}</td><td>${cell(h, 'c')}</td></tr>`).join('')}</tbody></table></div></details>
${old ? `<p class="small muted">Eski sürümde oynanan ${old} maç, hamle ve küp ayrımı saklanmadığı için grafikte yok.</p>` : ''}${l.length > SHOW ? `<p class="small muted">Son ${SHOW} maç gösteriliyor.</p>` : ''}`;
  }

  /* ---------- hata türü raporu ---------- */
  const NEED = 3, LAST = 30, CUBE = { ND: ['Küp: double etmeden atma', 'kupD'], D: ['Küp: double etme', 'kupD'], T: ['Küp: take', 'kupT'], P: ['Küp: pass', 'kupT'] };
  // son LAST maçın tür toplamları, kaybı büyük olan önce: [[tür, karar, kayıp, hata]]
  function totals(hist) {
    const t = {}; hist.filter(h => h.by).sort((a, b) => a.t - b.t).slice(-LAST).forEach(h => Object.entries(h.by).forEach(([k, v]) => { const x = t[k] = t[k] || [0, 0, 0]; v.forEach((y, i) => x[i] += y); }));
    return Object.entries(t).map(([k, v]) => [k, ...v]).sort((a, b) => b[2] - a[2]);
  }
  // küpte tek yöne yatkınlık: en az 4 hatanın üçte ikisi aynı yönde ve kaybı da büyükse
  function tilt(tot) {
    const g = k => tot.find(x => x[0] === k) || [k, 0, 0, 0], one = (a, b, ta, tb) => { const x = g(a), y = g(b), n = x[3] + y[3]; return n < 4 ? '' : x[3] * 3 >= n * 2 && x[2] > y[2] ? ta : y[3] * 3 >= n * 2 && y[2] > x[2] ? tb : ''; };
    return [one('ND', 'D', 'Double\'da geç kalıyorsun: kaçırdığın double\'lar, erken double\'larından belirgin biçimde fazla.', 'Double\'da acele ediyorsun: erken double\'ların, kaçırdıklarından belirgin biçimde fazla.'),
      one('P', 'T', 'Çok pass diyorsun: take etmen gereken küpleri bırakıyorsun.', 'Çok take diyorsun: bırakman gereken küpleri alıyorsun.')].filter(Boolean);
  }
  function report(hist, areas) {
    const n = hist.filter(h => h.by).length; if (!hist.length) return '';
    if (n < NEED) return `<h2>${AYAR.hey('Maçlarda nerede kaybediyorsun?')}</h2><p class="muted">Bu rapor, yeni sürümde biten ya da yüklediğin ${NEED} maçtan sonra açılır (şu an ${n}).</p>`;
    const tot = totals(hist), sum = tot.reduce((s, x) => s + x[2], 0); if (!sum) return '';
    const name = k => CUBE[k] ? CUBE[k][0] : areas[k] ? areas[k][0] : k, top = tot[0], tips = tilt(tot), pc = x => '%' + Math.round(x * 100);
    return `<h2>${AYAR.hey('Maçlarda nerede kaybediyorsun?')}</h2><p>Son ${Math.min(n, LAST)} maçta toplam kaybının ${pc(top[2] / sum)} kadarı <b>${name(top[0])}</b> kararlarından geldi (${top[1]} karar, ${top[3]} hata).</p>${tips.map(t => `<p><b>${t}</b></p>`).join('')}
<div class="bars">${tot.filter(x => x[2] > 0).map(([k, c, l]) => `<div class="bar"><span class="bl">${name(k)}</span><span class="bt"><i class="gshare" style="width:${(l / tot[0][2] * 100).toFixed(0)}%"></i></span><span class="bv">${pc(l / sum)} · ${c} karar · ${mE(l / c)} mEMG</span></div>`).join('')}</div>
<p class="small muted">Yüzde: toplam kayıptaki payı. mEMG: o türde karar başına kayıp. Az kararlı türlerde sayı kolay oynar.</p>
<div class="row wrapr">${[...new Map(tot.slice(0, 3).filter(x => x[3]).map(([k]) => [CUBE[k] ? CUBE[k][1] : k, CUBE[k] ? (CUBE[k][1] === 'kupD' ? 'Double kararları' : 'Take kararları') : name(k)])).entries()].filter(([a]) => areas[a]).map(([a, t]) => `<button class="btn sm" data-rev="${a}">Çalış: ${t}</button>`).join('')}</div>`;
  }

  let ro = null;
  function mount(hist) {
    if (ro) { ro.disconnect(); ro = null; }
    const el = document.querySelector('#gch'); if (!el) return;
    const all = usable(hist), l = all.slice(-SHOW), S = KIND.map(({ k }) => series(all, k).slice(-SHOW));
    let sel = -1, w = 0, X = null;
    const L = 40, R = 44, H = 150, T = 30, GAP = 26;
    function draw() {
      w = el.clientWidth; if (!w) return;
      X = i => L + 8 + (l.length > 1 ? i * (w - L - R - 16) / (l.length - 1) : 0);
      let g = '';
      KIND.forEach(({ name, cls }, j) => {
        const s = S[j], top = j * (T + H + GAP) + T, pts = s.map((p, i) => p && { ...p, i }).filter(Boolean), ax = axis(Math.max(0, ...pts.map(p => p.v * 1000))), Y = v => top + H - v * 1000 / ax[ax.length - 1] * H;
        g += `<text class="gt" x="0" y="${top - 13}">${name}</text>`;
        ax.forEach(v => { const y = Math.round(Y(v / 1000)) + .5; g += `<line class="gg" x1="${L}" x2="${w - R}" y1="${y}" y2="${y}"/><text class="ga" x="${L - 7}" y="${y + 4}" text-anchor="end">${v}</text>`; });
        if (!pts.length) { g += `<text class="ga" x="${(w - R + L) / 2}" y="${top + H / 2}" text-anchor="middle">Henüz küp kararı yok</text>`; return; }
        g += pts.map(p => `<circle class="${cls} dot" cx="${X(p.i).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="4"/>`).join('');
        g += `<path class="${cls} ln" d="${pts.map((p, i) => (i ? 'L' : 'M') + X(p.i).toFixed(1) + ' ' + Y(p.avg).toFixed(1)).join('')}"/>`;
        const e = pts[pts.length - 1]; g += `<circle class="${cls} end" cx="${X(e.i).toFixed(1)}" cy="${Y(e.avg).toFixed(1)}" r="5"/><text class="ge" x="${(X(e.i) + 10).toFixed(1)}" y="${(Y(e.avg) + 5).toFixed(1)}">${mE(e.avg)}</text>`;
      });
      const h = 2 * (T + H) + GAP + 22, a = day(l[0].t), b = day(l[l.length - 1].t);
      g += `<text class="ga" x="${L}" y="${h - 4}">${a}</text>${a !== b ? `<text class="ga" x="${w - R}" y="${h - 4}" text-anchor="end">${b}</text>` : ''}`;
      el.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><line class="cross" y1="${T - 6}" y2="${h - 22}" visibility="hidden"/>${g}</svg><div class="gtip" hidden></div>`;
      if (sel >= 0) show(sel);
    }
    function show(i) {
      sel = i; const tip = el.querySelector('.gtip'), c = el.querySelector('.cross');
      tip.hidden = i < 0; c.setAttribute('visibility', i < 0 ? 'hidden' : 'visible'); if (i < 0) return;
      const h = l[i], x = X(i); c.setAttribute('x1', x); c.setAttribute('x2', x);
      const row = (j) => { const { k, name, cls } = KIND[j], p = S[j][i]; return `<div><i class="${cls}"></i><b>${p ? mE(p.v) : '—'}</b> ${name}${p ? ` (${h[k + 'n']} karar) · ort. ${mE(p.avg)}` : ', karar yok'}</div>`; };
      tip.innerHTML = `<div class="muted">${day(h.t)} · ${len(h)}, ${h.me}–${h.op}</div>${row(0)}${row(1)}`;
      tip.style.left = Math.max(0, Math.min(w - tip.offsetWidth, x < w / 2 ? x + 12 : x - 12 - tip.offsetWidth)) + 'px';
    }
    const near = e => { const x = e.clientX - el.getBoundingClientRect().left; let b = 0; l.forEach((_, i) => { if (Math.abs(X(i) - x) < Math.abs(X(b) - x)) b = i; }); return b; };
    el.onpointermove = el.onpointerdown = e => { if (X) show(near(e)); };
    el.onpointerleave = e => { if (e.pointerType === 'mouse') show(-1); }; // dokunmada bilgi ekranda kalır
    el.onblur = () => show(-1);
    el.onkeydown = e => {
      const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (e.key === 'Escape') return show(-1); if (!d) return;
      e.preventDefault(); show(sel < 0 ? l.length - 1 : Math.max(0, Math.min(l.length - 1, sel + d)));
      document.querySelector('#gcs').textContent = [...el.querySelectorAll('.gtip > div')].map(x => x.textContent).join('. ');
    };
    draw(); ro = new ResizeObserver(() => { if (el.clientWidth !== w) draw(); }); ro.observe(el);
  }
  return { usable, series, change, verdict, axis, html, mount, totals, tilt, report };
})();
