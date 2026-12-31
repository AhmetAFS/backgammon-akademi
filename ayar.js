/* Kişisel ayarlar: takma ad, renkler, tahta, düğmeler, sesler, hız. Sayfa çizilmeden önce yüklenir ki renkler sonradan değişmesin. */
const AYAR = (() => {
  const KEY = 'bgAkademi.ayar.v1';
  const SECIM = {
    tema: { oto: 'Otomatik', acik: 'Açık', koyu: 'Koyu' },
    renk: { mavi: 'Mavi', petrol: 'Petrol', bordo: 'Bordo', kiremit: 'Kiremit', mor: 'Mor', grafit: 'Grafit' },
    tahta: { ceviz: 'Ceviz', mese: 'Meşe', lacivert: 'Lacivert', zumrut: 'Zümrüt', kirmizi: 'Kırmızı-siyah', gece: 'Gece' },
    tas: { fildisi: 'Fildişi – siyah', kirmizi: 'Beyaz – kırmızı', lacivert: 'Krem – lacivert', bordo: 'Altın – bordo', yesil: 'Beyaz – yeşil' },
    boyut: { duz: 'Düz', egik: '3B hafif eğik', masa: '3B masadan bakış' },
    rakip: { yok: 'Görünmesin', kadin: 'Kadın', erkek: 'Erkek' },
    kadin: { elif: 'Elif', defne: 'Defne', nermin: 'Nermin' },
    erkek: { kerem: 'Kerem', mert: 'Mert', orhan: 'Orhan' },
    sekil: { yuvarlak: 'Yuvarlak', hap: 'Hap', kose: 'Köşeli' },
    dugme: { duz: 'Düz', kabartma: 'Kabartma', yumusak: 'Yumuşak' },
    menu: { yazili: 'İkon ve yazı', ikon: 'Yalnızca ikon' },
    yazi: { normal: 'Normal', buyuk: 'Büyük' },
    hiz: { yavas: 'Yavaş', normal: 'Normal', hizli: 'Hızlı', yok: 'Kapalı' }
  };
  const VARS = { ad: '', tema: 'oto', renk: 'mavi', tahta: 'ceviz', tas: 'fildisi', boyut: 'duz', rakip: 'yok', kadin: 'elif', erkek: 'kerem', izleyici: false, sekil: 'yuvarlak', dugme: 'duz', menu: 'yazili', yazi: 'normal', hiz: 'normal', numara: true, zar: true, tasSes: true, cevapSes: true, titre: true, otoOyna: true, ses: 60 };
  // çerçeve, keçe, açık hane, koyu hane, kenar ve numara renkleri
  const TAHTA = {
    ceviz: { fr: ['#8a5a33', '#6b4124', '#4a2a15'], fe: '#1f5a43', a: ['#e9dcc0', '#cdb88f'], b: ['#7a2b23', '#5a1a15'], ed: '#2b1609', tr: '#3c2414', no: '#f3e6cf', wood: 1 },
    mese: { fr: ['#dcaa6c', '#cc9455', '#b98046'], fe: '#e9cfa0', a: ['#c78b4e', '#b0733a'], b: ['#7d4a25', '#643818'], ed: '#7a4a20', tr: '#8c5a2b', no: '#241203', wood: 1 },
    lacivert: { fr: ['#33415c', '#26324a', '#1a2336'], fe: '#dfe5ee', a: ['#a9bad4', '#8fa4c4'], b: ['#2f4a7d', '#233a66'], ed: '#121a2a', tr: '#151d2d', no: '#e6ecf6' },
    zumrut: { fr: ['#5c3a22', '#472b18', '#321c0e'], fe: '#2f7a5e', a: ['#cfe3d5', '#abcbb6'], b: ['#134535', '#0d3427'], ed: '#1d0f06', tr: '#26150a', no: '#f1e6d2', wood: 1 },
    kirmizi: { fr: ['#3a3d43', '#2a2d32', '#1c1e22'], fe: '#4a4f57', a: ['#f0dfbf', '#dcc69c'], b: ['#c0342b', '#98241d'], ed: '#101114', tr: '#17191c', no: '#eceef1' },
    gece: { fr: ['#2b2f4a', '#212540', '#171a30'], fe: '#343a5e', a: ['#8f97c9', '#757eb4'], b: ['#e2a33c', '#bd8226'], ed: '#0c0e1c', tr: '#10132a', no: '#dfe2f7' }
  };
  // her takımda sen açık, rakip koyu: sorulardaki "açık taşlar / koyu taşlar" hep doğru kalır. [açık, orta, koyu, kenar, halka, yazı]
  const TAS = {
    fildisi: { l: ['#fffdf6', '#efe6d2', '#c9b994', '#b7a57f', '#d8caa8', '#3b2416'], d: ['#5b5552', '#2a2624', '#0d0b0a', '#000', '#4a4440', '#f2e8d8'] },
    kirmizi: { l: ['#ffffff', '#f0f1f3', '#c8ccd3', '#a4aab4', '#d5d9df', '#22262d'], d: ['#d4483f', '#a3221b', '#651009', '#4a0a05', '#c4574f', '#ffffff'] },
    lacivert: { l: ['#fffaf0', '#f1e6cf', '#cbb88f', '#ad986c', '#dccca5', '#332711'], d: ['#4668b0', '#22407f', '#0f2150', '#0a1738', '#4e6cab', '#ffffff'] },
    bordo: { l: ['#ffe9ac', '#e9c25c', '#b0852a', '#8d681b', '#f1d684', '#3b2a05'], d: ['#8d3148', '#5c1429', '#300812', '#22050c', '#8a3f54', '#ffffff'] },
    yesil: { l: ['#ffffff', '#eef2ee', '#c3cdc4', '#9dab9f', '#d3dcd4', '#1d2a20'], d: ['#2f7d5a', '#13533a', '#06291b', '#041c12', '#3f8566', '#ffffff'] }
  };
  const temizAd = s => String(s == null ? '' : s).normalize('NFC').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 20).trim();
  // yalnızca bilinen anahtar ve değerler alınır
  function temizle(x) {
    const r = { ...VARS }; if (!x || typeof x !== 'object') return r;
    for (const k in SECIM) if (typeof x[k] === 'string' && Object.prototype.hasOwnProperty.call(SECIM[k], x[k])) r[k] = x[k];
    for (const k of ['numara', 'zar', 'tasSes', 'cevapSes', 'titre', 'otoOyna', 'izleyici']) if (typeof x[k] === 'boolean') r[k] = x[k];
    if (Number.isInteger(x.ses) && x.ses >= 0 && x.ses <= 100) r.ses = x.ses;
    r.ad = temizAd(x.ad); return r;
  }
  let A = { ...VARS }, kayitli = false;
  try { const s = localStorage.getItem(KEY); if (s) { A = temizle(JSON.parse(s)); kayitli = true; } } catch (e) { }
  function uygula() {
    if (typeof document === 'undefined') return;
    const d = document.documentElement;
    if (A.tema === 'oto') delete d.dataset.theme; else d.dataset.theme = A.tema === 'koyu' ? 'dark' : 'light';
    for (const k of ['renk', 'sekil', 'dugme', 'menu', 'yazi', 'boyut']) d.dataset[k] = A[k];
    const koyu = A.tema === 'koyu' || (A.tema === 'oto' && matchMedia('(prefers-color-scheme: dark)').matches), m = document.querySelector('meta[name=theme-color]'); if (m) m.content = koyu ? '#151a21' : '#ffffff';
  }
  const kaydet = () => { try { localStorage.setItem(KEY, JSON.stringify(A)); kayitli = true; return true; } catch (e) { return false; } };
  function set(k, v) { A = temizle({ ...A, [k]: v }); uygula(); return kaydet(); }
  uygula();
  if (typeof matchMedia !== 'undefined') matchMedia('(prefers-color-scheme: dark)').addEventListener('change', uygula);

  /* ---------- ad ---------- */
  const sen = () => A.ad || 'Sen';
  const hey = t => A.ad ? `${A.ad}, ${t[0].toLocaleLowerCase('tr')}${t.slice(1)}` : t; // "Maç bitti" -> "Ahmet, maç bitti"

  /* ---------- hareket ---------- */
  const azHareket = () => A.hiz === 'yok' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hiz = () => ({ yavas: 1.6, normal: 1, hizli: .5, yok: .3 })[A.hiz];

  /* ---------- sesler: dosya yok, tarayıcıda üretilir ---------- */
  let ctx = null, gurultu = null;
  const uyan = () => { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); } catch (e) { } };
  if (typeof addEventListener !== 'undefined') ['pointerdown', 'keydown'].forEach(e => addEventListener(e, uyan, { capture: true, passive: true })); // tarayıcı ilk dokunuştan önce ses çaldırmaz
  function tik(t, sure, f, q, g) { // süzgeçten geçmiş kısa gürültü: taşın ve zarın tahtaya çarpması
    if (!gurultu) { gurultu = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate); const d = gurultu.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), v = ctx.createGain(); s.buffer = gurultu; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q;
    v.gain.setValueAtTime(g * A.ses / 100, t); v.gain.exponentialRampToValueAtTime(.0001, t + sure); s.connect(b).connect(v).connect(ctx.destination); s.start(t, Math.random() * .3, sure);
  }
  function nota(t, sure, f, g, tur = 'sine') {
    const o = ctx.createOscillator(), v = ctx.createGain(); o.type = tur; o.frequency.value = f; v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(g * A.ses / 100, t + .012); v.gain.exponentialRampToValueAtTime(.0001, t + sure);
    o.connect(v).connect(ctx.destination); o.start(t); o.stop(t + sure + .02);
  }
  const SES = {
    zar: ['zar', t => { let x = 0; for (let i = 0; i < 9; i++) { tik(t + x, .05, 1500 + Math.random() * 1700, 3, 1.5 * (1 - i * .08)); x += .03 + i * .011 + Math.random() * .02; } }],
    tas: ['tasSes', t => { tik(t, .06, 950, 2, 1.3); nota(t, .07, 170, .3); }],
    kir: ['tasSes', t => { tik(t, .07, 700, 2, 1.8); nota(t, .12, 120, .45); tik(t + .09, .06, 1300, 3, 1); }],
    kup: ['tasSes', t => { nota(t, .16, 392, .18, 'triangle'); nota(t + .11, .24, 523, .18, 'triangle'); }],
    dogru: ['cevapSes', t => { nota(t, .14, 660, .2); nota(t + .1, .24, 880, .2); }],
    yanlis: ['cevapSes', t => { nota(t, .16, 247, .22, 'triangle'); nota(t + .13, .26, 196, .22, 'triangle'); }],
    kazan: ['cevapSes', t => [523, 659, 784, 1047].forEach((f, i) => nota(t + i * .11, .3, f, .18))],
    kaybet: ['cevapSes', t => [392, 330, 262].forEach((f, i) => nota(t + i * .15, .3, f, .18, 'triangle'))]
  };
  let sayac = {}; // sınama için: çalınan sesler
  function cal(ad) {
    const s = SES[ad]; if (!s || !A[s[0]]) return;
    if (A.titre && ctx && (ad === 'zar' || ad === 'kir') && navigator.vibrate) try { navigator.vibrate(ad === 'kir' ? 35 : 15); } catch (e) { }
    if (!A.ses || !ctx || ctx.state !== 'running' || document.hidden) return;
    sayac[ad] = (sayac[ad] || 0) + 1; try { s[1](ctx.currentTime + .01); } catch (e) { }
  }

  /* ---------- ayar sayfası ---------- */
  const $ = s => document.querySelector(s);
  const taslar = () => TAS[A.tas], tahta = () => TAHTA[A.tahta], egim = () => ({ duz: 0, egik: 15, masa: 36 })[A.boyut];
  const kisi = () => A.rakip === 'yok' ? null : A[A.rakip]; // karşıda oturan kişi
  function view() {
    const secim = (k, tur = 'seg') => `<div class="${tur}" role="group" aria-label="${ETIKET[k]}">${Object.entries(SECIM[k]).map(([v, t]) => `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${A[k] === v}">${tur === 'swatch' ? `<i data-renk="${v}"></i>` : tur === 'boards' ? mini(v) : tur === 'sets' ? `<span class="two"><i style="background:radial-gradient(circle at 38% 32%,${TAS[v].l.slice(0, 3)})"></i><i style="background:radial-gradient(circle at 38% 32%,${TAS[v].d.slice(0, 3)})"></i></span>` : tur === 'kisiler' ? `<i><img src="kisi/${v}-sakin.webp" alt="" loading="lazy"></i>` : ''}<span>${t}</span></button>`).join('')}</div>`;
    const satir = (k, tur) => `<div class="set"><b>${ETIKET[k]}</b>${secim(k, tur)}</div>`;
    const anahtar = (k, t, n) => `<label class="sw"><span><b>${t}</b>${n ? `<small>${n}</small>` : ''}</span><input type="checkbox" role="switch" data-c="${k}" ${A[k] ? 'checked' : ''}></label>`;
    $('#main').innerHTML = `<section class="wrap narrow"><h1>Ayarlar</h1>
<div class="card"><h2>Profil</h2><div class="who"><span class="av big" id="sav"></span><label>Takma adın<input id="sad" maxlength="20" autocomplete="nickname" placeholder="Örneğin: Usta" value="${A.ad}"></label></div><p class="small muted">Ana sayfada, maçlarda ve raporlarda bu ad kullanılır; maç dosyasına da yazılır. Yalnızca bu cihazda saklanır. Boş bırakırsan "Sen" yazar.</p></div>
<div class="card"><h2>Görünüm</h2>${satir('tema')}${satir('renk', 'swatch')}${satir('sekil')}${satir('dugme')}<div class="row" aria-hidden="true"><span class="btn pri">Örnek düğme</span><span class="btn">İkinci düğme</span></div>${satir('menu')}${satir('yazi')}</div>
<div class="card"><h2>Tahta</h2><div id="spv" class="spv"></div>${satir('boyut')}${satir('tahta', 'boards')}${satir('tas', 'sets')}${anahtar('numara', 'Hane numaraları', 'Tahtanın kenarında 1–24 yazar')}</div>
<div class="card"><h2>Oyun</h2>${anahtar('otoOyna', 'Tek seçenekte otomatik oyna', 'Seçtiğin taş yalnızca bir yere gidebiliyorsa hemen oynanır. Hamleyi onaylamadan önce geri alabilirsin.')}${satir('rakip')}<p class="small muted">Motora karşı oynarken masanın karşısında oturur. Oyun hakkında ipucu vermez. Kişiler hayalîdir.</p><div id="rkk">${satir('kadin', 'kisiler')}${satir('erkek', 'kisiler')}${anahtar('izleyici', 'İzleyiciler', 'Arada birileri gelip oyunu izler, sonra gider')}</div></div>
<div class="card"><h2>Ses ve hareket</h2>${anahtar('zar', 'Zar sesi')}${anahtar('tasSes', 'Taş ve küp sesi')}${anahtar('cevapSes', 'Doğru, yanlış ve maç sonu sesleri')}
<label class="vol"><b>Ses düzeyi</b><input type="range" id="ssv" min="0" max="100" step="5" value="${A.ses}"><output id="sso">${A.ses}</output></label>
${navigator.vibrate ? anahtar('titre', 'Titreşim', 'Zar atınca ve taş kırılınca') : ''}<div class="row"><button class="btn sm" id="ssd">Sesi dene</button></div><p class="small muted">Telefon sessizdeyse sesler duyulmayabilir.</p>${satir('hiz')}</div>
<div class="row"><a class="btn" href="#gelisim">Yedek al ya da yükle</a><a class="btn" href="#yenilikler">Yenilikler</a><button class="btn ghost" id="srs">Varsayılan ayarlara dön</button></div><p class="small muted" id="sms" role="status"></p></section>`;
    const kisiler = () => { $('#rkk').hidden = A.rakip === 'yok'; ['kadin', 'erkek'].forEach(k => $(`#rkk [data-k=${k}]`).closest('.set').hidden = A.rakip !== k); };
    ciz(); kisiler();
    const degis = (k, v) => {
      if (!set(k, v)) $('#sms').textContent = 'Ayar bu oturumda geçerli; depolama alanı kapalı ya da dolu olduğu için saklanamadı.';
      document.querySelectorAll(`[data-k="${k}"]`).forEach(b => b.setAttribute('aria-pressed', A[k] === b.dataset.v));
      if (k === 'ad' || k === 'tahta' || k === 'tas' || k === 'numara' || k === 'boyut') ciz(); if (k === 'rakip') kisiler();
    };
    document.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { degis(b.dataset.k, b.dataset.v); if (b.dataset.k === 'hiz') BG.roll($('#sdz'), [6, 5]); });
    document.querySelectorAll('[data-c]').forEach(c => c.onchange = () => { degis(c.dataset.c, c.checked); if (c.checked) cal({ zar: 'zar', tasSes: 'tas', cevapSes: 'dogru', titre: 'zar' }[c.dataset.c]); });
    $('#sad').oninput = () => degis('ad', $('#sad').value); $('#sad').onchange = () => { $('#sad').value = A.ad; };
    $('#ssv').oninput = () => { $('#sso').textContent = $('#ssv').value; degis('ses', +$('#ssv').value); }; $('#ssv').onchange = () => cal('tas');
    $('#ssd').onclick = () => { BG.roll($('#sdz'), [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)]); if (!A.zar) cal('tas'); };
    $('#srs').onclick = () => { const ad = A.ad; A = { ...VARS, ad }; uygula(); kaydet(); view(); window.scrollTo(0, 0); $('#sms').textContent = 'Ayarlar varsayılana döndü; adın duruyor.'; };
  }
  const ETIKET = { tema: 'Tema', renk: 'Vurgu rengi', tahta: 'Tahta rengi', tas: 'Taşlar', boyut: 'Tahta görünümü', rakip: 'Karşında oturan rakip', kadin: 'Rakibini seç', erkek: 'Rakibini seç', sekil: 'Düğme şekli', dugme: 'Düğme görünümü', menu: 'Alt menü', yazi: 'Yazı boyutu', hiz: 'Canlandırma hızı' };
  function mini(v) {
    const t = TAHTA[v], u = i => `${6 + i * 9},4 ${14 + i * 9},4 ${10 + i * 9},22`, d = i => `${6 + i * 9},40 ${14 + i * 9},40 ${10 + i * 9},22`;
    return `<svg viewBox="0 0 66 44" aria-hidden="true"><rect width="66" height="44" rx="5" fill="${t.fr[1]}"/><rect x="5" y="4" width="56" height="36" fill="${t.fe}"/>${[0, 1, 2, 3, 4, 5].map(i => `<polygon points="${u(i)}" fill="${i % 2 ? t.a[0] : t.b[0]}"/><polygon points="${d(i)}" fill="${i % 2 ? t.b[0] : t.a[0]}"/>`).join('')}</svg>`;
  }
  function ciz() {
    $('#sav').textContent = harf();
    $('#spv').innerHTML = BG.render(BG.START, { label: 'Tahta önizlemesi', cube: { v: 64, pos: 'mid' } }) + '<div class="dice onb" id="sdz"></div>'; BG.roll($('#sdz'), [6, 5], true);
  }
  const harf = () => (A.ad || 'S')[0].toLocaleUpperCase('tr');
  return { get: () => ({ ...A }), set, sen, hey, harf, hiz, azHareket, cal, tahta, taslar, egim, kisi, view, temizle, kayitli: () => kayitli, yukle: x => { A = temizle(x); uygula(); return kaydet(); }, calinan: () => ({ ...sayac }) };
})();
