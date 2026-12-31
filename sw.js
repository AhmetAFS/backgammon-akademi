/* İnternetsiz çalışma: uygulama dosyalarını önbelleğe alır (yalnızca HTTPS ile yayınlandığında). */
// sürüm artınca yenilik.js içindeki LISTE'ye de aynı numarayla kayıt ekle
const C = 'bg-akademi-v12';
const FILES = ['./', 'index.html', 'ayar.js', 'yenilik.js', 'board.js', 'tahta3b.js', 'rakip.js', 'yaris.js', 'content.js', 'engine.js', 'analiz.js', 'oyun-kural.js', 'oyun.js', 'yedek.js', 'calisma.js', 'gelisim.js', 'mac.js', 'cevap.js', 'neden.js', 'toplama.js', 'app.js', 'data.js', 'engine-bin.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'].concat(
  // rakip, izleyici ve oda resimleri
  ['elif', 'defne', 'nermin', 'kerem', 'mert', 'orhan'].flatMap(k => ['sakin', 'dusun', 'sevin', 'uzul', 'kirp'].map(h => `kisi/${k}-${h}.webp`)).concat(['cemil', 'zeynep', 'deniz', 'hasan'].flatMap(k => ['yuru', 'don', 'izle', 'izkirp', 'gul'].map(h => `kisi/${k}-${h}.webp`)), 'kisi/oda.webp'));
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
