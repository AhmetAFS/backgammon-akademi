# Backgammon turnuva akademisi

Turnuva oyuncuları için Türkçe tavla eğitim uygulaması. İnternetsiz çalışır, kurulum gerektirmez.

- Dersler, sınavlar, günlük çalışma ve gelişim kaydı
- GNU Backgammon motoruna karşı maç: küp, Crawford, dört seviye, hata değerlendirmesi, oyunu verme ve maç saatli turnuva modu
- Başka yerde oynanan maçların .mat dosyasından değerlendirilmesi ve hata türü raporu
- Biten maçı hamle hamle izleme, hatanın ölçülebilen nedenleri
- Aynı motorla pozisyon analizi, skora göre küp tablosu; kurulan pozisyondan motora karşı oynama
- Kişisel ayarlar: takma ad, açık/koyu tema, vurgu rengi, tahta ve taş renkleri, 3 boyutlu tahta, karşıda oturan rakip ve izleyiciler, düğme görünümü, tek seçenekte otomatik oynama, sesler, canlandırma hızı

## Çalıştırma

`index.html` dosyasını tarayıcıda aç. Telefona kurmak için klasörün HTTPS ile yayınlanması gerekir (ör. GitHub Pages).

## Dosyalar

| Dosya | Görev |
| --- | --- |
| `app.js` | Sayfalar, sınavlar, gelişim kaydı |
| `oyun-kural.js` | Tavla kuralları ve maç durumu (arayüzden bağımsız) |
| `oyun.js` | Motora karşı oyun ekranı |
| `gelisim.js` | Gelişim grafiği ve hata türü raporu |
| `mac.js` | Maç kaydı, .mat dosyası yazma ve okuma |
| `neden.js` | Hatanın nedeni: iki hamle arasındaki ölçülebilen farklar |
| `toplama.js` | Taş toplama soruları, kesin hesaplanmış (üreten ve sınayan: `test/toplama.html`) |
| `cevap.js` | Açılış cevapları: 15 açılış × 21 atış, motorla önceden hesaplanmış |
| `calisma.js` | Günlük çalışma: tekrar takvimi ve soru seçimi |
| `yedek.js` | Gelişim yedeği: dosya denetimi ve birleştirme |
| `analiz.js` | Pozisyon analizi ve motorun yüklenmesi |
| `ayar.js` | Kişisel ayarlar: takma ad, renkler, tahta, düğmeler, sesler |
| `yenilik.js` | Yeni sürümün ilk açılışında çıkan özet, sürüm listesi ve güncelleme uyarısı |
| `yaris.js` | Yarışta küp yöntemleri: adım adım hesap, örnekler, zarla deneme |
| `board.js` | Tahta, zar ve küp çizimi |
| `tahta3b.js` | 3 boyutlu tahta çizimi ve canlandırması |
| `rakip.js` | Motora karşı oyunda karşıda oturan rakip, oda ve izleyiciler |
| `kisi/` | Hayalî kişilerin ve odanın resimleri; `kisi/kaynak/` bunları üreten 3 boyutlu modeller |
| `engine.js`, `engine-bin.js` | GNU Backgammon motoru (WebAssembly) ve JS sarmalayıcısı |
| `content.js`, `data.js` | Ders içeriği ve soru pozisyonları |
| `engine-src/` | Motorun GNU Backgammon kaynak arşivi ve bağlantı kodu |
| `sw.js` | İnternetsiz kullanım önbelleği; dosyalar değişince sürüm numarasını artır ve `yenilik.js` içindeki listeye aynı numarayla ne değiştiğini yaz |

## Test

Klasörü yerel bir web sunucusuyla aç ve `test/index.html` sayfasına git. Yasal hamleleri GNU Backgammon'ın hamle üreticisiyle karşılaştırır. `test/yedek.html` yedekleme ve birleştirmeyi, `test/calisma.html` günlük çalışmayı, `test/gelisim.html` gelişim grafiği ile hata raporunun hesaplarını, `test/mac.html` .mat dosyası yazma ve okumayı, `test/neden.html` hata nedeni hesaplarını, `test/toplama.html` taş toplama sorularını, `test/yenilik.html` sürüm özetini, `test/yaris.html` yarış yöntemlerini, `test/ayar.html` ayarları ve renklerin okunurluğunu sınar.

## Lisans

Analiz motoru GNU Backgammon 1.07'nin değerlendirme çekirdeğinden derlenmiştir (GNU GPL v3 veya sonrası, © GNU Backgammon yazarları). Lisans metni `LICENSE`, kaynak kodu `engine-src/` içindedir.
