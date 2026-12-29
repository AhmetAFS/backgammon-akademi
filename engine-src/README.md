# Motorun kaynak kodu

`engine-bin.js` içindeki WebAssembly motoru GNU Backgammon 1.07.001'in değerlendirme çekirdeğidir (GNU GPL v3 veya sonrası; metin: `../LICENSE`).

- `gnubg-release-1.07.001-sources.tar.gz`: resmi, değiştirilmemiş kaynak arşivi (https://ftp.gnu.org/gnu/gnubg/).
  SHA-256: `72399729419cad9f112c3066a12d0000da450a456add7b094d89155069d6821e`
- `glue.c`: motoru dışarı açan bağlantı kodu.
- `shim/`: GLib yerine geçen küçük başlık dosyaları.

## Gereken dosyalar

`glue.c` ile birlikte arşivden: `eval.c`, `positionid.c`, `bearoff.c`, `bearoffgammon.c`, `matchid.c`, `lib/neuralnet.c`, `lib/inputs.c`, `lib/cache.c`, `lib/md5.c`, `lib/isaac.c`. `matchequity.c` ve `movefilters.inc` dosyalarını `glue.c` kendi içine alır.

Bu liste macOS'ta clang ile derlenip bağlanarak doğrulandı.

## WebAssembly derlemesi

İlk derlemede kullanılan komut kaydedilmemiştir. Aşağıdaki WASI SDK komutu bir başlangıç noktasıdır, **denenmemiştir**:

```sh
tar xzf gnubg-release-1.07.001-sources.tar.gz && S=gnubg-1.07.001
$WASI_SDK/bin/clang -O3 -mexec-model=reactor -DHAVE_CONFIG_H -Ishim -I$S -I$S/lib \
  glue.c $S/{eval,positionid,bearoff,bearoffgammon,matchid}.c $S/lib/{neuralnet,inputs,cache,md5,isaac}.c \
  -Wl,--gc-sections -Wl,--allow-undefined -o gnubg.wasm
```

Motorun dışarıdan beklediği işlevler (`getPkgDataDir`, `outputerrf`, `PrintError`) `../engine.js` içinde verilir.
Sinir ağı ağırlıkları arşivdeki `gnubg.weights` dosyasından `makeweights.c` ile, toplama veritabanı `makebearoff.c` ile üretilir.
