# Backgammon turnuva akademisi

Turnuva oyuncuları için Türkçe tavla eğitim uygulaması. İnternetsiz çalışır, kurulum gerektirmez.

- Dersler, sınavlar ve gelişim kaydı
- GNU Backgammon motoruna karşı maç: küp, Crawford, dört seviye ve her karardan sonra hata değerlendirmesi
- Aynı motorla pozisyon analizi

## Çalıştırma

`index.html` dosyasını tarayıcıda aç. Telefona kurmak için klasörün HTTPS ile yayınlanması gerekir (ör. GitHub Pages).

## Dosyalar

| Dosya | Görev |
| --- | --- |
| `app.js` | Sayfalar, sınavlar, gelişim kaydı |
| `oyun-kural.js` | Tavla kuralları ve maç durumu (arayüzden bağımsız) |
| `oyun.js` | Motora karşı oyun ekranı |
| `analiz.js` | Pozisyon analizi ve motorun yüklenmesi |
| `board.js` | Tahta, zar ve küp çizimi |
| `engine.js`, `engine-bin.js` | GNU Backgammon motoru (WebAssembly) ve JS sarmalayıcısı |
| `content.js`, `data.js` | Ders içeriği ve soru pozisyonları |
| `engine-src/` | Motorun GNU Backgammon kaynak arşivi ve bağlantı kodu |
| `sw.js` | İnternetsiz kullanım önbelleği; dosyalar değişince sürüm numarasını artır |

## Test

Klasörü yerel bir web sunucusuyla aç ve `test/index.html` sayfasına git. Yasal hamleleri GNU Backgammon'ın hamle üreticisiyle karşılaştırır.

## Lisans

Analiz motoru GNU Backgammon 1.07'nin değerlendirme çekirdeğinden derlenmiştir (GNU GPL v3 veya sonrası, © GNU Backgammon yazarları). Lisans metni `LICENSE`, kaynak kodu `engine-src/` içindedir.
