/* Yarışta küp yöntemleri: 8-9-12, Thorp, Keith, Kleinman. Her hesap adım adım üretilir; ders, hesap makinesi ve sınav aynı adımları gösterir.
   Tanımlar: Tom Keith, "Cube Handling in Noncontact Positions"; Kleinman tablosu: Douglas Zare; şans eşikleri (%68, %71, %78): Lamford, Keith'in makalesinde.
   b = [rakip[25], sen[25]]; dizin 0 = kendi 1 numaralı hanesi. Sıra hep sende. */
const YARIS = (() => {
  const sum = a => a.reduce((x, y) => x + y, 0), pip = s => s.reduce((a, c, i) => a + c * (i + 1), 0);
  const n1 = (x, k = 1) => (Math.round(x * 10 ** k) / 10 ** k).toFixed(k).replace('.', ',').replace(/,0+$/, '');
  const plus = x => x > 0 ? '+' + x : x < 0 ? '−' + -x : '0';
  const spell = s => s.map((c, i) => c ? `${i + 1}×${c}` : '').filter(Boolean).reverse().join(' + ');
  // işaretlenecek haneler: benim n. hanem n, rakibin n. hanesi 25 − n
  const mark = (b, pts, all) => [1, 0].flatMap(k => pts.filter(p => all || b[k][p - 1]).map(p => ({ p: k ? p : 25 - p, c: k ? '#ffd34d' : '#6ee7ff' })));
  const occ = s => s.map((c, i) => c && i < 24 ? i + 1 : 0).filter(Boolean);
  const phi = z => { // standart normal dağılım
    const t = 1 / (1 + .2316419 * Math.abs(z)), q = Math.exp(-z * z / 2) * .3989423 * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z >= 0 ? 1 - q : q;
  };
  const ZONE = ['No double', 'Double / take', 'Double / pass'];
  const NAMES = { oran: '8-9-12', thorp: 'Thorp', keith: 'Keith', kleinman: 'Kleinman' };

  const pipStep = b => ({ t: 'Pipleri say', x: `Her hanede: <b>hane numarası × taş sayısı</b>. Hepsini topla.<br>Sen: ${spell(b[1])} = <b>${pip(b[1])}</b><br>Rakip: ${spell(b[0])} = <b>${pip(b[0])}</b>`, r: [['Pip', pip(b[1]), pip(b[0])]], hl: [...occ(b[1]).map(p => ({ p, c: '#ffd34d' })), ...occ(b[0]).map(p => ({ p: 25 - p, c: '#6ee7ff' }))] });

  function oran(b) {
    const m = pip(b[1]), o = pip(b[0]), f = o - m, y = f / m * 100, i = f * 100 < 8 * m ? 0 : f * 100 <= 12 * m ? 1 : 2, re = f * 100 >= 9 * m;
    return { steps: [pipStep(b),
      { t: 'Farkı bul', x: `Rakibin pipi − senin pipin: ${o} − ${m} = <b>${f}</b>. ${f > 0 ? `${f} pip öndesin.` : f ? `${-f} pip geridesin; bu kuralda geride olan double etmez.` : 'Eşitsiniz.'}`, r: [['Fark (rakip − sen)', plus(f), '']] },
      { t: 'Farkı yüzdeye çevir', x: `Farkı kendi pipine böl, 100 ile çarp: ${f} ÷ ${m} × 100 = <b>%${n1(y)}</b>.<br>Masada kısa yolu: kendi pipinin onda biri ${n1(m / 10)}. Bunun biraz altı %8 (${n1(m * .08)}), biraz üstü %12 (${n1(m * .12)}). Farkın bu iki sayının neresinde, ona bak.`, r: [['Farkın oranı', '%' + n1(y), '']] }],
      zone: { i, lab: ['%8', '%12'], val: `%${n1(y)}` }, re, why: i === 0 ? `Fark %8'e ulaşmıyor.` : i === 1 ? `Fark %8 ile %12 arasında: double edersin, rakip kabul eder.` : `Fark %12'yi geçiyor: double edersin, rakip bırakır.`, reT: 'fark en az %9 olmalı' };
  }

  function thorp(b) {
    const S = [1, 0].map(k => { const s = b[k], n = sum(s), d = s.slice(0, 6).filter(Boolean).length; return { p: pip(s), n, a: s[0], d, t: pip(s) + 2 * n + s[0] - d }; }), [m, o] = S;
    const up = m.t > 30, my = up ? Math.round(m.t * 11) / 10 : m.t, f = Math.round((my - o.t) * 10) / 10, i = f > 2 ? 0 : f >= -2 ? 1 : 2;
    return { steps: [pipStep(b),
      { t: 'Taş sayısını ekle', x: `Tahtada kalan <b>her taş için 2</b> ekle. Çok taşı olan daha çok atışa ihtiyaç duyar.<br>Sen: 2 × ${m.n} = ${2 * m.n}. Rakip: 2 × ${o.n} = ${2 * o.n}.`, r: [['Taşlar (2 × adet)', plus(2 * m.n), plus(2 * o.n)]] },
      { t: '1 numaralı haneye bak', x: `1 numaralı hanedeki <b>her taş için 1</b> ekle. O taşı toplarken zarın çoğu boşa gider.<br>Sen: ${m.a} taş. Rakip: ${o.a} taş.`, r: [['1. hanedeki taşlar', plus(m.a), plus(o.a)]], hl: mark(b, [1], true) },
      { t: 'Dolu haneleri düş', x: `Evinde (1–6) taş bulunan <b>her hane için 1</b> çıkar. Taşlar yayılmışsa daha az zar boşa gider.<br>Sen: ${m.d} dolu hane. Rakip: ${o.d} dolu hane.`, r: [['Dolu haneler', plus(-m.d), plus(-o.d)], ['Toplam', m.t, o.t]], hl: mark(b, [1, 2, 3, 4, 5, 6]) },
      { t: 'Kendi sayına %10 ekle', x: up ? `Sayın 30'dan büyük, bu yüzden onda birini ekle: ${m.t} + ${n1(m.t / 10)} = <b>${n1(my)}</b>. Bu, double etmek için ne kadar önde olman gerektiğini hesaba katar. Rakibe eklenmez.` : `Sayın 30 ya da daha küçük; bu durumda <b>ekleme yapılmaz</b>. ${m.t} olarak kalır.`, r: [['%10 eklenince', n1(my), o.t]] },
      { t: 'Karşılaştır', x: `Senin sayın − rakibinki: ${n1(my)} − ${o.t} = <b>${f < 0 ? '−' : ''}${n1(Math.abs(f))}</b>. Bu yöntemde sayının küçük olması iyidir.`, r: [['Fark (sen − rakip)', (f < 0 ? '−' : '') + n1(Math.abs(f)), '']] }],
      zone: { i, lab: ['+2', '−2'], val: `${f < 0 ? '−' : f > 0 ? '+' : ''}${n1(Math.abs(f))}` }, re: f <= 1, why: i === 0 ? `Sayın rakibinkini 2'den fazla aşıyor.` : i === 1 ? `Sayın rakibinkinden en fazla 2 büyük, rakibinki de seninkinden en fazla 2 büyük: double edersin, rakip kabul eder.` : `Rakibin sayısı seninkinden 2'den fazla büyük: double edersin, rakip bırakır.`, reT: 'sayın rakibinkini en fazla 1 aşmalı' };
  }

  function keith(b) {
    const S = [1, 0].map(k => { const s = b[k], e1 = Math.max(0, s[0] - 1) * 2, e2 = Math.max(0, s[1] - 1), e3 = Math.max(0, s[2] - 3), g = [4, 5, 6].filter(p => !s[p - 1]); return { s, p: pip(s), e1, e2, e3, g, t: pip(s) + e1 + e2 + e3 + g.length }; }), [m, o] = S;
    const sv = Math.floor(m.t / 7), my = m.t + sv, f = my - o.t, i = f > 4 ? 0 : f >= 2 ? 1 : 2;
    const extra = (x, k, free, w) => x.s[k] > free ? `${x.s[k]} taş, ${x.s[k] - free} fazla${w > 1 ? ` × ${w}` : ''} = +${(x.s[k] - free) * w}` : `${x.s[k] || 'hiç'} taş${x.s[k] ? '' : ' yok'}, ekleme yok`;
    const gap = x => x.g.length ? `boş: ${x.g.join(', ')} = +${x.g.length}` : 'boş hane yok, ekleme yok';
    return { steps: [pipStep(b),
      { t: '1 numaralı hane', x: `İlk taş serbest. <b>1'den fazla her taş için 2</b> ekle. Buraya yığılan taşlar en çok zar israf eder.<br>Sen: ${extra(m, 0, 1, 2)}.<br>Rakip: ${extra(o, 0, 1, 2)}.`, r: [['1. hane fazlası × 2', plus(m.e1), plus(o.e1)]], hl: mark(b, [1], true) },
      { t: '2 numaralı hane', x: `İlk taş serbest. <b>1'den fazla her taş için 1</b> ekle.<br>Sen: ${extra(m, 1, 1, 1)}.<br>Rakip: ${extra(o, 1, 1, 1)}.`, r: [['2. hane fazlası', plus(m.e2), plus(o.e2)]], hl: mark(b, [2], true) },
      { t: '3 numaralı hane', x: `İlk üç taş serbest. <b>3'ten fazla her taş için 1</b> ekle.<br>Sen: ${extra(m, 2, 3, 1)}.<br>Rakip: ${extra(o, 2, 3, 1)}.`, r: [['3. hane fazlası', plus(m.e3), plus(o.e3)]], hl: mark(b, [3], true) },
      { t: '4, 5 ve 6 numaralı haneler', x: `Bu üç haneden <b>boş olan her biri için 1</b> ekle. Boşluk varsa 4, 5, 6 atınca taş toplamak yerine kaydırman gerekebilir.<br>Sen: ${gap(m)}.<br>Rakip: ${gap(o)}.`, r: [['Boş haneler (4–5–6)', plus(m.g.length), plus(o.g.length)], ['Toplam', m.t, o.t]], hl: mark(b, [4, 5, 6], true) },
      { t: 'Kendi sayına yedide birini ekle', x: `Yalnızca sırası gelen ekler; küsurat atılır: ${m.t} ÷ 7 = ${n1(m.t / 7, 2)} → ${sv}. ${m.t} + ${sv} = <b>${my}</b>.`, r: [['Yedide bir eklenince', my, o.t]] },
      { t: 'Karşılaştır', x: `Senin sayın − rakibinki: ${my} − ${o.t} = <b>${plus(f)}</b>. Bu yöntemde sayının küçük olması iyidir.`, r: [['Fark (sen − rakip)', plus(f), '']] }],
      zone: { i, lab: ['+4', '+2'], val: plus(f) }, re: f <= 3, why: i === 0 ? `Sayın rakibinkini 4'ten fazla aşıyor.` : i === 1 ? `Fark 2 ile 4 arasında: double edersin, rakip kabul eder.` : `Fark 2'den küçük: double edersin, rakip bırakır.`, reT: 'fark en fazla 3 olmalı' };
  }

  // K değerinden önde olanın şansı; 1–8 arası Zare'nin tablosuyla aynı eğri
  const kWin = K => phi(Math.sqrt(K / 2));
  function kleinman(b) {
    const m = pip(b[1]), o = pip(b[0]), D = Math.abs(o - m), S = m + o, lead = o >= m, top = lead ? D + 4 : D - 4, bot = Math.max(1, lead ? S - 4 : S + 4), K = top * top / bot;
    const w0 = kWin(K), mine = lead || top <= 0, win = mine ? w0 : 1 - w0, i = win < .68 ? 0 : win <= .78 ? 1 : 2, P = x => n1(x * 100, 0), sg = lead ? '+' : '−', sg2 = lead ? '−' : '+';
    return { win, K, steps: [pipStep(b),
      { t: 'Farkı ve toplamı bul', x: `D = iki pipin farkı: ${Math.max(m, o)} − ${Math.min(m, o)} = <b>${D}</b>.<br>S = iki pipin toplamı: ${m} + ${o} = <b>${S}</b>.`, r: [['D (fark)', D, ''], ['S (toplam)', S, '']] },
      { t: 'Sıranın değerini kat', x: `Zar atma sırası yaklaşık 4 pip değerindedir. ${lead ? (D ? 'Sen öndesin ve sıra sende, avantajın büyür' : 'Pipler eşit, sıra sende') : 'Sen geridesin ama sıra sende, rakibin avantajı küçülür'}: ${lead ? 'farka 4 ekle, toplamdan 4 çıkar' : 'farktan 4 çıkar, toplama 4 ekle'}.<br>D ${sg} 4 = <b>${n1(top).replace('-', '−')}</b> ve S ${sg2} 4 = <b>${bot}</b>.`, r: [[`D ${sg} 4`, String(top).replace('-', '−'), ''], [`S ${sg2} 4`, bot, '']] },
      { t: 'K sayısını hesapla', x: `Üstteki sayıyı kendisiyle çarp, alttakine böl:<br>K = ${Math.abs(top)} × ${Math.abs(top)} ÷ ${bot} = ${top * top} ÷ ${bot} = <b>${n1(K, 2)}</b>.`, r: [['K', n1(K, 2), '']] },
      { t: 'K sayısını şansa çevir', x: `${kTable(K)}K = ${n1(K, 2)} için avantajlı tarafın şansı yaklaşık %${P(w0)}. ${mine ? 'Avantajlı taraf sensin' : 'Avantajlı taraf rakip'}; <b>senin kazanma şansın yaklaşık %${P(win)}</b>, rakibinki %${P(1 - win)}.`, r: [['Kazanma şansı', '%' + P(win), '%' + P(1 - win)]] }],
      zone: { i, lab: ['%68', '%78'], val: `%${P(win)}` }, re: win >= .71, why: i === 0 ? `Kazanma şansın %68'in altında.` : i === 1 ? `Şansın %68 ile %78 arasında: double edersin; rakibin en az %22 şansı var, kabul eder.` : `Rakibin şansı %22'nin altında: double edersin, rakip bırakır.`, reT: 'şansın en az %71 olmalı' };
  }
  const kTable = K => { const l = [0, .25, .5, 1, 1.2, 2, 3, 4, 5, 6, 8]; let j = l.length - 1; while (j && l[j] > K) j--; if (j < l.length - 1 && l[j + 1] - K < K - l[j]) j++; return `<span class="ktab">${l.map((k, i) => `<span class="${i === j ? 'on' : ''}"><i>K ${n1(k, 2)}</i><b>%${n1(kWin(k) * 100, 0)}</b></span>`).join('')}</span>`; };

  const ALL = { oran, thorp, keith, kleinman };
  // bütün yöntemler: d double, t take (rakibin kararı), re redouble
  const methods = b => Object.keys(ALL).map(id => { const m = ALL[id](b); return { id, n: NAMES[id], ...m, d: m.zone.i > 0, t: m.zone.i < 2 }; });

  /* ---------- çizim ---------- */
  const table = rows => `<table class="led"><thead><tr><th></th><th>Sen</th><th>Rakip</th></tr></thead><tbody>${rows.map(([l, a, c, now]) => `<tr class="${/^(Toplam|Fark|K$|Kazanma)/.test(l) ? 'tot' : ''} ${now ? 'now' : ''}"><td>${l}</td><td>${a}</td><td>${c}</td></tr>`).join('')}</tbody></table>`;
  const zone = z => `<div class="zone" role="img" aria-label="Sonuç ${z.val}: ${ZONE[z.i]}">${ZONE.map((t, i) => `<span class="${i === z.i ? 'on' : ''}">${i === z.i ? `<b>${z.val}</b>` : ''}${t}</span>`).join('')}<em style="left:33.33%">${z.lab[0]}</em><em style="left:66.67%">${z.lab[1]}</em></div>`;
  const verdict = m => `<div class="ver">${zone(m.zone)}<p><b>${ZONE[m.zone.i]}.</b> ${m.why}${m.zone.i ? ` Küp zaten sendeyse (redouble) ${m.reT}; burada ${m.re ? 'redouble da olur' : 'redouble için erken'}.` : ''}</p></div>`;
  const same = (m, ref) => (m.zone.i > 0) === ref.dbl && (!ref.dbl || (m.zone.i < 2) === ref.take);
  // hesap makinesi ve sınav: yöntemin bütün adımları alt alta
  const full = m => `<ol class="stp">${m.steps.map(s => `<li><h4>${s.t}</h4><p>${s.x}</p>${table(s.r)}</li>`).join('')}<li><h4>Karar</h4>${verdict(m)}</li></ol>`;
  const list = (b, ref, open) => methods(b).map((m, i) => { const ok = ref && same(m, ref); return `<details class="meth" ${open && !i ? 'open' : ''}><summary><b>${m.n}</b><span>${m.zone.val} · ${ZONE[m.zone.i]}</span>${ref ? `<em class="${ok ? 'pos' : 'neg'}">${ok ? 'motorla aynı ✓' : 'motordan farklı ✗'}</em>` : ''}</summary>${full(m)}</details>`; }).join('');

  // derste: tek örnek üzerinde ileri geri gidilen adımlar
  function player(host, id, L, k0) {
    let k = k0, n = 0;
    const draw = focus => {
      const b = L[k].b, m = ALL[id](b), N = m.steps.length + 1, s = m.steps[n], rows = m.steps.slice(0, n + 1).flatMap((q, i) => q.r.map(r => [...r, i === n]));
      host.innerHTML = `<div class="plyr"><div>${BG.render(b, { label: `${NAMES[id]} örneği`, lite: true, hl: s && s.hl || [] })}<p class="small muted"><i class="dot" style="background:#ffd34d"></i>senin hanelerin <i class="dot" style="background:#6ee7ff"></i>rakibin haneleri. Rakip kendi hanelerini karşı taraftan sayar.</p></div>
<div><p class="stn">Adım ${n + 1} / ${N}</p><div aria-live="polite">${s ? `<h4>${s.t}</h4><p>${s.x}</p>${table(rows)}` : `<h4>Karar</h4>${verdict(m)}<p>Motorun kararı: <b>${L[k].txt}</b>. ${same(m, { dbl: L[k].act === 'D', take: L[k].take }) ? 'Yöntem doğru sonucu verdi.' : 'Yöntem burada motordan ayrılıyor. Formüller yaklaşıktır, bazen yanılır.'}</p>`}</div>
<div class="row"><button class="btn sm" data-a="-1" ${n ? '' : 'disabled'}>‹ Geri</button><button class="btn sm pri" data-a="1" ${n < N - 1 ? '' : 'disabled'}>İleri ›</button><button class="btn sm ghost" data-a="0">Başka örnek</button></div></div></div>`;
      host.querySelectorAll('[data-a]').forEach(x => x.onclick = () => { const a = +x.dataset.a; if (a) n += a; else { n = 0; let j; do j = Math.floor(Math.random() * L.length); while (j === k && L.length > 1); k = j; } draw(a); });
      if (focus != null) { const e = host.querySelector(`[data-a="${focus}"]:not([disabled])`) || host.querySelector('[data-a="-1"]'); if (e) e.focus({ preventScroll: true }); }
    };
    draw();
  }

  /* ---------- zarla deneme: motor iki tarafı da oynar ---------- */
  async function race(E, b, N, tick) {
    let w = 0;
    for (let g = 1; g <= N; g++) {
      let x = b, side = 1;
      for (; ;) {
        const v = E.moves(x, KURAL.die(), KURAL.die(), 0, null, 1); if (v.length) for (let i = 0; i < 8 && v[0].mv[i] >= 0; i += 2) x = KURAL.apply(x, v[0].mv[i], v[0].mv[i + 1]);
        if (!sum(x[1])) { w += side; break; }
        x = KURAL.swap(x); side = 1 - side;
      }
      if (g % 5 === 0 || g === N) { if (tick(g, w) === false) return null; await new Promise(r => setTimeout(r, 0)); }
    }
    return w;
  }
  function sim(host, x) {
    const N = 400;
    host.innerHTML = `<div class="card"><h3>Zarla dene</h3><p>Formüller bir tahmindir. Motor bu yarışı iki taraf için de ${N} kez oynasın; kaçını kazandığına bak.</p><div class="row"><button class="btn sm pri" id="smb">${N} kez oynat</button></div><div id="smr" role="status"></div></div>`;
    $1(host, '#smb').onclick = async () => {
      const btn = $1(host, '#smb'), out = $1(host, '#smr'); btn.disabled = true; out.innerHTML = '<p class="muted">Motor hazırlanıyor…</p>';
      let E; try { E = await ANALIZ.engine(); } catch (e) { out.innerHTML = '<p class="neg">Motor yüklenemedi. Sayfayı yenileyip tekrar dene.</p>'; btn.disabled = false; return; }
      const bar = (g, w) => `<div class="simb"><i style="width:${w / N * 100}%"></i><u style="width:${(g - w) / N * 100}%"></u></div><p>${g} oyun: sen <b>${w}</b>, rakip <b>${g - w}</b>.</p>`;
      const w = await race(E, x.b, N, (g, w) => { if (!out.isConnected) return false; out.innerHTML = bar(g, w); }); if (w == null) return;
      const p = w / N, e = 1.96 * Math.sqrt(p * (1 - p) / N), P = v => '%' + n1(v * 100, 0), kl = kleinman(x.b).win;
      out.innerHTML = `${bar(N, w)}<p>Bu denemede kazanma şansın <b>${P(p)}</b> çıktı (zar şansı yüzünden ${n1(e * 100, 0)} puan oynayabilir). Kleinman tahmini ${P(kl)}, motorun hesabı ${P(x.p[0])}.</p><p class="small muted">Uzunca bir yarışta double için yaklaşık %68 gerekir; rakip %22 ve üstü şansla kabul eder. Çok kısa yarışlarda bu sınırlar kayar.</p>`;
      btn.disabled = false; btn.textContent = 'Yeniden oynat';
    };
  }
  const $1 = (h, s) => h.querySelector(s);
  return { methods, list, player, sim, race, kWin, pip, ZONE, NAMES };
})();
