/* Yenilikler: yeni sürümün ilk açılışında ne değiştiğini özetler; uygulama açıkken yeni sürüm inerse haber verir.
   Yeni sürüm yayınlarken: sw.js içindeki numarayı artır ve LISTE'nin başına aynı numarayla bir kayıt ekle (test/yenilik.html ikisini karşılaştırır). */
const YENILIK = (() => {
  const KEY = 'bgAkademi.surum.v1';
  // v: sürüm, t: tarih, m: ne değişti (kısa cümleler), h: [bağlantı, düğme yazısı]
  const LISTE = [
    { v: 12, t: '31 Aralık 2026', m: ['<b>3 boyutlu tahta:</b> hafif eğik ya da masadan bakış. Derslerde, sınavlarda, analizde ve oyunda çalışıyor.', '<b>Karşında bir rakip:</b> motora karşı oynarken altı hayalî kişiden biri karşına oturuyor; düşünüyor, seviniyor, üzülüyor.', '<b>İzleyiciler:</b> istersen arada birileri gelip oyununu izliyor.', 'Hepsi kapalı geliyor. Ayarlar\'daki Tahta ve Oyun bölümlerinden açabilirsin.'], h: ['#ayarlar', 'Ayarları aç'] },
    { v: 11, t: '31 Aralık 2026', m: ['<b>Yarışta küp formülleri</b> dersi yenilendi: her yöntem tahtalı örnekle, adım adım anlatılıyor.', '<b>Hesap makinesi</b> hesabın her adımını gösteriyor. Önce sen karar veriyorsun, sonra çözüm açılıyor.', '<b>Zarla dene:</b> motor aynı yarışı 400 kez oynuyor, kazanma şansını görüyorsun.', '<b>Yenilikler:</b> her yeni sürümde ne değiştiğini burada göreceksin.'], h: ['#ders-yaris', 'Yarış dersini aç'] },
    { v: 10, t: '30 Aralık 2026', m: ['Seçtiğin taş yalnızca bir yere gidebiliyorsa hamle <b>otomatik oynanıyor</b>. Ayarlardan kapatabilirsin.'] },
    { v: 9, t: '30 Aralık 2026', m: ['Taş toplarken <b>çift dokunuş</b> taşı hemen topluyor.', '<b>Oyunu ver:</b> kaybedilen oyunu sonuna kadar oynamadan sıradaki oyuna geçebiliyorsun.'] },
    { v: 8, t: '29 Aralık 2026', m: ['<b>Ayarlar menüsü:</b> takma ad, renkler, tahta, taşlar, düğmeler ve sesler.', 'Arayüz ve alt menü yenilendi.'] }
  ];
  const SON = LISTE[0].v;
  const oku = () => { try { const n = +localStorage.getItem(KEY); return Number.isInteger(n) && n > 0 ? n : null; } catch (e) { return null; } };
  const yaz = () => { try { localStorage.setItem(KEY, SON); return oku() === SON; } catch (e) { return false; } };
  // sürüm numarası tutulmadan önceki kullanıcılar: kayıtlı verisi olan ya da uygulamayı önbellekten açan
  const eski = () => { try { if (navigator.serviceWorker && navigator.serviceWorker.controller) return true; return Object.keys(localStorage).some(k => k.startsWith('bgAkademi.') && k !== KEY); } catch (e) { return false; } };
  // gösterilecek sürümler; ilk kez gelen kullanıcıya boş
  const fark = (gor, eskiMi) => gor == null ? (eskiMi ? LISTE.slice(0, 1) : []) : LISTE.filter(x => x.v > gor);
  const bekleyen = fark(oku(), eski());
  let gosterildi = false;

  const madde = x => `<ul>${x.m.map(m => `<li>${m}</li>`).join('')}</ul>`;
  function goster() {
    if (gosterildi || !bekleyen.length || location.hash === '#oyna') return; // süren maçın üstüne açılmaz
    gosterildi = true; const ilk = bekleyen[0], d = document.createElement('dialog'); d.className = 'yeni'; d.setAttribute('aria-labelledby', 'ynb');
    d.innerHTML = `<h2 id="ynb">Uygulama güncellendi</h2><p class="muted">Sürüm ${ilk.v} · ${ilk.t}</p><div class="ynl">${bekleyen.slice(0, 3).map((x, i) => (i ? `<h3>Sürüm ${x.v}</h3>` : '') + madde(x)).join('')}${bekleyen.length > 3 ? '<p><a href="#yenilikler">Daha eski yenilikler</a></p>' : ''}</div><div class="row">${ilk.h ? `<a class="btn" href="${ilk.h[0]}">${ilk.h[1]}</a>` : ''}<button class="btn pri" autofocus>Tamam</button></div>`;
    d.addEventListener('close', () => { yaz(); d.remove(); });
    d.querySelectorAll('a,button').forEach(b => b.addEventListener('click', () => d.close()));
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    document.body.append(d); d.showModal();
  }
  function basla() {
    if (!bekleyen.length) { yaz(); return; }
    if (!depo()) return; // kayıt tutulamıyorsa her açılışta yeniden çıkmasın
    goster(); addEventListener('hashchange', goster);
  }
  const depo = () => { try { localStorage.setItem(KEY + '.dene', '1'); localStorage.removeItem(KEY + '.dene'); return true; } catch (e) { return false; } };

  function view() {
    document.querySelector('#main').innerHTML = `<section class="wrap narrow"><p class="crumb"><a href="#ayarlar">Ayarlar</a></p><h1>Yenilikler</h1><p class="lead">Kullandığın sürüm: <b>${SON}</b></p>${LISTE.map(x => `<div class="card"><h2>Sürüm ${x.v}</h2><p class="small muted">${x.t}</p>${madde(x)}${x.h ? `<div class="row"><a class="btn sm" href="${x.h[0]}">${x.h[1]}</a></div>` : ''}</div>`).join('')}</section>`;
  }

  /* ---------- yeni sürümü alma ---------- */
  let dokundu = false; ['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => dokundu = true, { capture: true, passive: true }));
  function hazir() {
    if (!dokundu) return location.reload(); // henüz bir şeye başlamadı: yeni sürüm hemen açılır
    if (document.querySelector('.ynh')) return;
    const b = document.createElement('div'); b.className = 'ynh'; b.setAttribute('role', 'status');
    b.innerHTML = '<span><b>Yeni sürüm hazır.</b> İşini bitirince yenile.</span><button class="btn sm pri">Yenile</button><button class="btn sm ghost">Sonra</button>';
    const [y, s] = b.querySelectorAll('button'); y.onclick = () => location.reload(); s.onclick = () => b.remove(); document.body.append(b);
  }
  function kayit() {
    const w = navigator.serviceWorker; let vardi = !!w.controller, son = Date.now();
    w.addEventListener('controllerchange', () => { if (vardi) hazir(); vardi = true; }); // ilk kurulum güncelleme sayılmaz
    w.register('sw.js').then(r => document.addEventListener('visibilitychange', () => { // telefonda açık kalan uygulama da güncellensin
      if (!document.hidden && Date.now() - son > 36e5) { son = Date.now(); r.update().catch(() => { }); }
    })).catch(() => { });
  }
  return { LISTE, SON, KEY, fark, basla, view, kayit, hazir };
})();
