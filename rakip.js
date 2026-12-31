/* Motora karşı oyunda masanın karşısında oturan hayalî rakip, arkasındaki oda ve arada gelen izleyiciler.
   Ayarlarda kapalıyken hiçbir şey çizmez. Resimler kisi/ klasöründen gelir (üreten: kisi/kaynak).
   Rakibin hâli yalnızca herkesin gördüğü olaylardan gelir (sıra, taş kırma, oyun sonu); konum hakkında ipucu vermez. */
const RAKIP = (() => {
  const HAL = { sakin: 'sakin', dusun: 'düşünüyor', sevin: 'seviniyor', uzul: 'üzgün' }, bekle = ms => new Promise(r => setTimeout(r, ms));
  const yol = (k, h) => `kisi/${k}-${h}.webp`, hazir = {};
  const yukle = (k, l) => hazir[k] = hazir[k] || Promise.all(l.map(h => { const i = new Image(); i.src = yol(k, h); return i.decode().catch(() => { }); }));
  let S = null, simdi = 'sakin', don = 0, sus = 0; // S: ekrandaki sahne { host, kisi, kar, balon, izl, yan }
  const var_ = () => !!S && S.host.isConnected;

  function kur(host) {
    S = null; clearTimeout(don); clearTimeout(sus); simdi = 'sakin'; const kisi = AYAR.kisi(); if (!kisi) return;
    host.classList.add('oda');
    host.insertAdjacentHTML('afterbegin', `<div class="duv" aria-hidden="true"><svg viewBox="0 0 1350 600" preserveAspectRatio="xMidYMid slice"><image href="kisi/oda.webp" width="1350" height="600"/><g stroke="#2a1c12" stroke-linecap="round" transform="translate(972 188)"><path class="akr" d="M0 7V-33" stroke-width="7"/><path class="yel" d="M0 9V-47" stroke-width="4.5"/><circle r="5" fill="#2a1c12" stroke="none"/></g></svg></div><div class="izl" aria-hidden="true"></div><div class="kar"></div><div class="balon" aria-hidden="true"></div>`);
    const q = c => host.querySelector(c); S = { host, kisi, kar: q('.kar'), balon: q('.balon'), izl: q('.izl'), yan: { s: null, g: null } };
    yukle(kisi, [...Object.keys(HAL), 'kirp']); ciz(); saat(); olc();
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(olc).observe(host);
  }
  // duvarla masanın birleştiği çizgi, rakibin ellerinin hizasına gelir
  function olc() { if (!var_()) return; const r = S.kar.querySelector('.rk'); S.host.style.setProperty('--ust', (r.offsetTop + S.kar.offsetTop + r.offsetHeight * .9) + 'px'); }
  function saat() { if (!var_()) return; const t = new Date(), m = t.getMinutes(); S.host.querySelector('.yel').setAttribute('transform', `rotate(${m * 6})`); S.host.querySelector('.akr').setAttribute('transform', `rotate(${t.getHours() % 12 * 30 + m / 2})`); }
  setInterval(saat, 20000);
  // yeni hâl altta hazır durur, eskisi üstte kısa sürede solar
  function ciz() {
    const eski = S.kar.querySelector('.rk>img'), e = document.createElement('div'); e.className = 'rk'; e.dataset.h = simdi; e.innerHTML = `<img src="${yol(S.kisi, simdi)}" alt="Rakibin: ${HAL[simdi]}">`; S.kar.replaceChildren(e);
    if (eski && !AYAR.azHareket()) { eski.alt = ''; e.append(eski); eski.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220 }).finished.then(() => eski.remove(), () => { }); }
  }
  // sure verilirse sonra sakin hâline döner
  function hal(h, sure) {
    if (!var_()) return; clearTimeout(don); if (sure) don = setTimeout(() => hal('sakin'), sure); if (h === simdi) return;
    simdi = h; ciz(); clearTimeout(sus); S.balon.textContent = h === 'dusun' ? 'Düşünüyor…' : '';
    if (h === 'sevin' || h === 'uzul') Object.values(S.yan).forEach(z => { if (z) z.gul = 1; });
  }
  function de(t) { if (!var_()) return; S.balon.textContent = t; clearTimeout(sus); const s = S; sus = setTimeout(() => { s.balon.textContent = ''; }, 2600); }
  (async () => { for (; ;) { await bekle(2600 + Math.random() * 3200); if (!var_() || simdi !== 'sakin' || AYAR.azHareket() || document.hidden) continue; const i = S.kar.querySelector('.rk>img'), e = i.src; i.src = yol(S.kisi, 'kirp'); await bekle(130); if (i.isConnected) i.src = e; } })();

  /* ---------- izleyiciler ---------- */
  const IZ = { cemil: ['Kolay gelsin!', 'Merhabalar!'], zeynep: ['Merhaba!', 'Kolay gelsin!'], deniz: ['Selam!', 'İyi oyunlar!'], hasan: ['Çaylar geldi!', 'Çay isteyen?'] }, sec = l => l[Math.floor(Math.random() * l.length)];
  let son = '';
  async function gel() {
    if (!var_()) return false; const s = S, bos = ['s', 'g'].filter(x => !s.yan[x]); if (!bos.length) return false;
    const burada = Object.values(s.yan).filter(Boolean).map(z => z.k), k = sec(Object.keys(IZ).filter(x => !burada.includes(x) && x !== son)), y = sec(bos), z = s.yan[y] = { k, gul: 0 }; son = k;
    const e = document.createElement('div'); e.className = 'izk'; e.innerHTML = '<div class="yr"><img alt=""></div><span class="soz"></span>';
    const yr = e.firstChild, im = yr.firstChild, soz = e.lastChild, sag = y === 'g', dur = sag ? .82 : .18, var2 = () => e.isConnected;
    const h = x => { im.src = yol(k, x); }, yon = t => { yr.style.transform = t ? 'scaleX(-1)' : ''; }, W = () => s.izl.clientWidth || 1, en = () => e.offsetWidth, X = p => `translateX(${p * W() - en() / 2}px)`, dis = t => t ? 1 + en() / 2 / W() : -en() / 2 / W();
    const sol = async (a, b) => { await e.animate([{ opacity: a }, { opacity: b }], 400).finished.catch(() => { }); };
    async function yuru(a, b) {
      e.style.transform = X(b); const ms = Math.max(900, Math.abs(b - a) * W() / (en() || 1) * 1500);
      const adim = im.animate([{ transform: 'none' }, { transform: 'translateY(-2.2%) rotate(.8deg)' }, { transform: 'none' }, { transform: 'translateY(-2.2%) rotate(-.8deg)' }, { transform: 'none' }], { duration: 940, iterations: Infinity, easing: 'ease-in-out' });
      await e.animate([{ transform: X(a) }, { transform: X(b) }], { duration: ms, easing: 'cubic-bezier(.3,0,.6,1)' }).finished.catch(() => { }); adim.cancel();
    }
    try {
      await yukle(k, ['yuru', 'don', 'izle', 'izkirp', 'gul']); if (!s.host.isConnected) return false;
      h('yuru'); yon(sag); s.izl.append(e);
      if (AYAR.azHareket()) { e.style.transform = X(dur); h('izle'); await sol(0, 1); } else { await yuru(dis(sag), dur); h('don'); await bekle(150); h('izle'); }
      await bekle(500); if (var2() && Math.random() < .7) { soz.textContent = sec(IZ[k]); if (Math.random() < .6) h('gul'); await bekle(1900); soz.textContent = ''; h('izle'); }
      const bitis = performance.now() + 6000 + Math.random() * 9000;
      while (performance.now() < bitis && var2()) { await bekle(900 + Math.random() * 1600); if (z.gul) { h('gul'); await bekle(1900); z.gul = 0; h('izle'); } else if (!AYAR.azHareket()) { h('izkirp'); await bekle(130); h('izle'); } }
      if (!var2()) return false;
      if (AYAR.azHareket()) await sol(1, 0); else { const gec = Math.random() < .5; if (!gec) yon(!sag); h('don'); await bekle(150); h('yuru'); await yuru(dur, dis(gec ? !sag : sag)); } // yarısı arkadan geçip öbür taraftan çıkar
      return true;
    } finally { e.remove(); s.yan[y] = null; }
  }
  (async () => { for (; ;) { await bekle(7000 + Math.random() * 9000); while (!var_() || !AYAR.get().izleyici || document.hidden) await bekle(1500); gel(); await bekle(4000 + Math.random() * 14000); } })();
  return { kur, hal, de, gel, hali: () => simdi };
})();
