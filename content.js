/* Ders içerikleri. Terimler İngilizce, açıklamalar Türkçe.
   Tahtalar BG.P(ben, rakip, benBar, rakipBar) ile, sırası gelen oyuncunun hane numaralarıyla yazılır. */
const P = BG.P;
const YT = (id, t) => ({ u: 'https://www.youtube.com/watch?v=' + id, t });
const VIDEOS = {
  acilis: [YT('wx3SMzR2N90', 'Backgammon: ALL the Opening Rolls (Lesson 8)'), YT('m4zw_U3n3P0', 'Backgammon: Five Opening Principles (Lesson 91)'), YT('4XndM87Gg9Q', 'BACKGAMMON / Best Opening Plays')],
  strateji: [YT('vejTZeNku_E', "Backgammon: What's Your Game Plan? (Lesson 71)"), YT('slm7Lv7MrIg', 'Backgammon: Prime vs Prime (Lesson 111)'), YT('ai0FBLMCOLw', 'Backgammon: Containment Game Strategy (Lesson 15)'), YT('CFiYQGqqYa0', 'Backgammon Boot Camp "Basic Training" - 6. High Anchor Holding Game'), YT('L7Of8mUdnGc', 'Backgammon: Traffic Light Blitzing (Lesson 13)'), YT('nU07b8-rvqI', 'Backgammon Beyond Beginner: 8. Blitz (1 of 2)')],
  pip: [YT('DFkrX_bz774', 'Pips and Race, explained by Grandmaster Marc Olsen'), YT('zdyx4mFWSF0', 'Backgammon: Cluster Counting (Lesson 114)'), YT('sEA4sApEE4w', 'Backgammon Pip Count Shortcuts - Zare Half Crossover'), { u: 'https://www.youtube.com/playlist?list=PL-0OB7aY1MgbKVrZyAYrh1Muj_WxmfTER', t: 'Backgammon Pip and Race Counting (oynatma listesi)' }],
  kup: [YT('VSZqgUtrFg8', 'Backgammon Doubling Cube, explained by Grandmaster Marc Olsen'), YT('vrmU4xLr5cE', 'Backgammon Theory - Take Point 25 %'), YT('mow2pI-BphI', 'Doubling Cube 102: Advanced Study of Cube for Money, Match and End Games'), YT('wYY7E0rMpQw', 'Backgammon: 20pt Holding Game Cubes (Lesson 58)')],
  yaris: [YT('DFkrX_bz774', 'Pips and Race, explained by Grandmaster Marc Olsen'), YT('-IIxNEOPd5M', 'Backgammon Race Adjustments Using I Sight')],
  mac: [YT('_POkSpiuw4o', "Backgammon: Match Equity Table (MET) and Neil's Numbers (Lesson 5)"), YT('kvUF7QAaWhc', 'Dead Cube Take Points in a 5 Point Backgammon Match'), YT('Von_jDRYrHw', 'Backgammon: 3-away Cubes (Lesson 115)')],
  calisma: [YT('QYvHfyib3ZU', 'GNU Backgammon Part 2 - Analyze Match, View Errors')]
};
const BOOKS = [
  ['Paul Magriel', 'Backgammon (1976)', 'Pip sayımı, timing, esneklik, çeşitlendirme (diversification), çoğaltma (duplication), prime ve back game kavramlarının klasik kaynağı.'],
  ['Bill Robertie', 'Advanced Backgammon (1984) · Modern Backgammon (2002) · 501 Essential Backgammon Problems (2000)', 'Oyun planları, pozisyon değerlendirmesi ve problem setleri.'],
  ['Kit Woolsey', 'How to Play Tournament Backgammon (1993)', 'Maç skoruna göre küp ve hamle stratejisi, maç eşdeğer düşüncesi.'],
  ['Walter Trice', 'Backgammon Boot Camp (2004)', 'Temelden ileri seviyeye sistematik müfredat; yarış formülleri, maç oyunu.'],
  ['Tom Keith', 'Cube Handling in Noncontact Positions (bkgm.com)', 'Yarış formüllerinin (8-9-12, Thorp, Keith) karşılaştırması.', 'https://bkgm.com/articles/CubeHandlingInRaces/'],
  ['Douglas Zare', 'The Kleinman Count (bkgm.com, 2010)', 'Kleinman sayımının formülü ve kazanma tablosu.', 'https://www.bkgm.com/articles/Zare/KleinmanRaceCount/index.html'],
  ['Rick Janowski', 'Take-Points in Money Games (bkgm.com, PDF)', 'Canlı küp (cube life) ile take point ve cash point formülleri.', 'https://www.bkgm.com/articles/Janowski/cubeformulae.pdf'],
  ['Douglas Zare', 'Half-Crossover Pip Count (bkgm.com)', 'Hızlı pip sayma kısayolu.', 'https://www.bkgm.com/articles/Zare/HalfCrossoverPipCount.html'],
  ['GNU Backgammon', 'GNU Backgammon 1.07 ve Kazaross-XG2 MET', 'Bu uygulamadaki tüm pozisyon cevapları ve maç eşdeğer tablosu bu açık kaynak motorla hesaplandı.', 'https://www.gnu.org/software/gnubg/']
];

const TERMS = [
  { t: 'Point (hane)', d: 'Tahtadaki 24 üçgenin her biri. Numaralar her oyuncu için kendi bakışından verilir: senin 1 numaran, rakibin 24 numarasıdır.', b: P({ 24: 2, 13: 5, 8: 3, 6: 5 }, { 1: 2, 12: 5, 17: 3, 19: 5 }), o: { hl: [{ p: 6 }, { p: 13 }], lab: [{ p: 6, t: '6 numaralı hane' }, { p: 13, t: '13: midpoint' }] } },
  { t: 'Pip count (pip sayısı)', d: 'Tüm taşlarını toplamak için gereken toplam pip. Her taş için bulunduğu hane numarası toplanır (bar = 25). Başlangıçta her iki taraf 167 pip. Ortalama bir atış 8,17 pip eder (çiftler iki kez sayıldığı için 49/6).', b: P({ 24: 2, 13: 5, 8: 3, 6: 5 }, { 1: 2, 12: 5, 17: 3, 19: 5 }), o: { lab: [{ p: 24, t: '2×24=48' }, { p: 13, t: '5×13=65' }, { p: 8, t: '3×8=24' }, { p: 6, t: '5×6=30' }] } },
  { t: 'Home board / inner board (ev)', d: '1 ile 6 arasındaki haneler. Taş toplamaya (bear-off) başlamak için 15 taşın hepsi burada olmalı.', b: P({ 6: 3, 5: 3, 4: 2, 3: 2, 8: 3, 13: 2 }, { 1: 2, 12: 5, 17: 3, 19: 5 }), o: { hl: [1, 2, 3, 4, 5, 6].map(p => ({ p, c: '#4fc3f7' })), lab: [{ p: 3, t: 'Home board' }] } },
  { t: 'Outer board / outfield (dış saha)', d: '7 ile 12 arasındaki haneler. Taşların eve girmeden önce geçtiği bölge; builder (inşacı) taşlar genellikle burada durur.', b: P({ 6: 5, 8: 3, 9: 2, 10: 1, 13: 4 }, { 1: 2, 12: 5, 17: 3, 19: 5 }), o: { hl: [7, 8, 9, 10, 11, 12].map(p => ({ p, c: '#81c784' })), lab: [{ p: 9, t: 'Outfield' }] } },
  { t: 'Bar point (7 numaralı hane)', d: 'Barın hemen yanındaki 7 numaralı hane. 6 ve 7 noktalarını tutmak rakibin arka taşlarına karşı güçlü bir blokaj (block) kurar. 61 açılışındaki 13/7 8/7 bu haneyi yapar.', b: P({ 24: 2, 13: 4, 8: 2, 7: 2, 6: 5 }, { 1: 2, 12: 5, 17: 3, 19: 5 }), o: { hl: [{ p: 7 }], lab: [{ p: 7, t: 'Bar point' }] } },
  { t: 'Golden point (5 numaralı hane)', d: 'Kendi 5 numaralı hanen. Hem blokaj hem de rakibin bu haneye çapa (anchor) kurmasını engellediği için açılışta en değerli hanedir; 31, 42 ve 53 açılışları bu haneyi yapar.', b: P({ 24: 2, 13: 5, 8: 2, 6: 4, 5: 2 }, { 1: 2, 12: 5, 17: 3, 19: 5 }), o: { hl: [{ p: 5 }], lab: [{ p: 5, t: 'Golden point' }] } },
  { t: 'Midpoint (13 numaralı hane)', d: 'Rakibin dış sahasında, başlangıçta 5 taşın durduğu hane. Taşları eve taşıyan ana depo ve güvenli iniş yeri.', b: P({ 24: 2, 13: 5, 8: 3, 6: 5 }, { 1: 2, 12: 5, 17: 3, 19: 5 }), o: { hl: [{ p: 13 }], lab: [{ p: 13, t: 'Midpoint' }] } },
  { t: 'Blot (açık taş)', d: 'Bir hanede tek başına duran taş. Rakip ona gelirse vurulur (hit) ve bara gider. Blot sayısı ve vurulma ihtimali (shots) karar vermenin merkezindedir.', b: P({ 24: 2, 13: 4, 9: 1, 8: 3, 6: 5 }, { 1: 2, 12: 5, 17: 3, 19: 5 }), o: { hl: [{ p: 9, c: '#ff7043' }], lab: [{ p: 9, t: 'Blot' }] } },
  { t: 'Hit (vuruş) ve Bar', d: 'Rakibin blot\'una tam gelip onu bara göndermek. Bardaki taş, rakibin ev tahtasına girmeden (enter) başka hamle yapılamaz.', b: P({ 24: 2, 13: 4, 8: 3, 6: 4, 5: 1, 4: 1 }, { 1: 1, 12: 5, 17: 3, 19: 5 }, 0, 1), o: { lab: [{ p: 25, t: 'Bar' }] } },
  { t: 'Anchor (çapa)', d: 'Rakibin ev tahtasında yaptığın hane (en az iki taş). Vurulmayan güvenli bir dayanak sağlar. 20 numaralı hane (rakibin 5\'i) en değerli çapadır; 21 ve 18 de güçlü holding noktalarıdır.', b: P({ 20: 2, 13: 5, 8: 3, 6: 5 }, { 1: 2, 12: 5, 17: 3, 19: 5 }), o: { hl: [{ p: 20 }], lab: [{ p: 20, t: 'Anchor (20 pt)' }] } },
  { t: 'Prime (blokaj dizisi)', d: 'Arka arkaya yapılmış haneler. Altı ardışık hane (full prime) bir taşın geçmesini tamamen engeller. 4-5 hanelik prime da çok güçlüdür.', b: P({ 9: 2, 8: 2, 7: 2, 6: 3, 5: 2, 4: 2, 13: 2 }, { 1: 2, 12: 5, 17: 3, 19: 5 }), o: { hl: [4, 5, 6, 7, 8, 9].map(p => ({ p, c: '#ffd34d' })), lab: [{ p: 6, t: '6-prime' }] } },
  { t: 'Slot (yerleştirme)', d: 'Önemli bir haneyi bir sonraki turda kapatmak amacıyla oraya bilerek tek taş koymak. Vurulma riski karşılığında tempo kazanılır (ör. 21 açılışında 13/11 6/5).', b: P({ 24: 2, 13: 4, 11: 1, 8: 3, 6: 4, 5: 1 }, { 1: 2, 12: 5, 17: 3, 19: 5 }), o: { hl: [{ p: 5, c: '#ff7043' }], lab: [{ p: 5, t: 'Slot' }], arr: [[6, 5]] } },
  { t: 'Builder (inşacı taş)', d: 'Hedef haneyi kapatmak için menzil içinde bekleyen taş. Ne kadar farklı uzaklıkta builder varsa, hane o kadar çok atışla yapılır (diversification).', b: P({ 24: 2, 13: 3, 11: 1, 10: 1, 8: 2, 6: 5, 9: 1 }, { 1: 2, 12: 5, 17: 3, 19: 5 }), o: { hl: [{ p: 9 }, { p: 10 }, { p: 11 }, { p: 8 }], lab: [{ p: 10, t: 'Builders → 5 ve 7 pt' }] } },
  { t: 'Closed board (kapalı tahta)', d: 'Ev tahtasındaki altı hanenin hepsini yapmak. Bardaki rakip taşı hiç giremez; sen bir haneyi açana kadar rakip oynayamaz (dance).', b: P({ 6: 3, 5: 2, 4: 2, 3: 2, 2: 2, 1: 2, 8: 2 }, { 12: 5, 17: 3, 19: 4, 20: 2 }, 0, 1), o: { hl: [1, 2, 3, 4, 5, 6].map(p => ({ p, c: '#ef5350' })), lab: [{ p: 3, t: 'Closed board' }] } },
  { t: 'Bear-off (taş toplama)', d: 'Tüm taşlar evdeyken zarlara göre taşları tahtadan çıkarmak. Zar, en yüksek taştan büyükse en yüksek taş çıkar.', b: P({ 6: 2, 5: 3, 4: 3, 3: 2, 2: 2 }, { 24: 2, 23: 3, 22: 3, 21: 2, 20: 2 }), o: { lab: [{ p: 5, t: 'Bear-off' }] } },
  { t: 'Gammon ve backgammon', d: 'Rakip hiç taş toplamadan oyunu bitirirsen gammon (2×küp). Ayrıca rakibin barda veya senin ev tahtanda taşı varsa backgammon (3×küp). Maç skoruna göre gammonun değeri çok değişir.', b: P({}, { 24: 2, 21: 3, 19: 4, 9: 2, 3: 2, 1: 2 }), o: { lab: [{ p: 3, t: 'Ev tahtanda taş → backgammon riski' }] } },
  { t: 'Doubling cube (küp)', d: 'Oyunun değerini ikiye katlamayı teklif eden zar. Teklif alan taraf take (kabul) eder ve küpün sahibi olur, ya da pass/drop eder ve küpün mevcut değerini kaybeder. Küp sahibi bir sonraki redouble hakkına sahiptir.', cube: true },
  { t: 'Equity (beklenen değer)', d: 'Pozisyonun küp değeri 1 kabul edildiğinde ortalama kazancın değeri (−3 ile +3 arası). Motorlar karar hatasını equity kaybı ile ölçer; bu uygulamada hata "mEMG" (binde EMG puanı) olarak gösterilir.' },
  { t: 'Timing (zamanlama)', d: 'Pozisyonunu bozmadan oynayabileceğin taş/pip rezervi. Holding ve back game\'de iyi timing, rakip hane açana kadar yapını korumanı sağlar.' },
  { t: 'Duplication (çoğaltma) · Diversification (çeşitlendirme)', d: 'Magriel\'in iki ilkesi: Rakibin iyi atışlarının aynı sayılara toplanmasını sağla (duplication); kendi iyi atışlarını farklı sayılara dağıt (diversification).' },
  { t: 'Crawford, Jacoby, Beaver', d: 'Crawford: maçta bir oyuncu 1-away olduğunda oynanan ilk oyunda küp kullanılmaz. Jacoby: para oyununda küp çevrilmeden gammon sayılmaz (maçta kullanılmaz). Beaver: para oyununda double alan, küpü hemen 4\'e çıkarıp tutabilir.' }
];

const RULES = `
<h3>Kurulum ve başlangıç</h3>
<p>Her oyuncunun 15 taşı vardır: 24 numaralı hanede 2, 13'te 5, 8'de 3, 6'da 5. İki oyuncu birbirine karşı yön değiştirerek oynar; senin 1 numaran rakibin 24'üdür. Başlangıçta her oyuncu tek zar atar; büyük atan, iki zarın toplamıyla ilk hamleyi yapar. Eşitlikte tekrar atılır. Turnuvalarda otomatik double kullanılmaz.</p>
<h3>Hareket</h3>
<ul>
<li>Her zar ayrı bir hamledir; bir taş iki zarı art arda da kullanabilir, ama ara iniş hanesi açık olmalıdır.</li>
<li>Çift atışta (doubles) zar dört kez oynanır.</li>
<li>Rakibin iki veya daha fazla taşının bulunduğu haneye inilemez.</li>
<li>Mümkünse iki zar da oynanmalıdır. Yalnızca biri oynanabiliyorsa ve ikisi de tek başına oynanabiliyorsa büyük zar oynanır.</li>
<li>Bardaki taş, rakibin ev tahtasına girmeden başka taş oynanamaz.</li>
</ul>
<h3>Taş toplama (bear-off)</h3>
<p>15 taşın hepsi ev tahtasına girince taş toplanabilir. Zarın gösterdiği hanedeki taş çıkar; o hane boşsa ve daha yüksek hanede taş varsa, içeride hamle yapmak zorunludur; daha yüksek hanede taş yoksa en yüksek taş çıkarılır. Toplama sırasında vurulan taş bara gider ve eve dönene kadar toplama durur.</p>
<h3>Oyunun değeri</h3>
<p>Tek oyun (single) = küp değeri; gammon = 2×; backgammon = 3×. Küp teklif edildiğinde rakip kabul ederse (take) oyun ikiye katlanır ve küpün sahibi o olur; reddederse (pass) mevcut değeri kaybeder.</p>
<h3>Maç (turnuva) kuralları</h3>
<ul>
<li>Maç belli bir puana (ör. 7, 9, 11) kadar oynanır. Puan sayarken "away" kullanılır: 7'lik maçta 3 puanı olan oyuncu 4-away'dir.</li>
<li><b>Crawford kuralı:</b> Oyunculardan biri ilk kez 1-away olduğunda oynanan ilk oyunda küp kullanılmaz. Sonraki oyunlarda (post-Crawford) geride olan istediği zaman double edebilir.</li>
<li>Jacoby kuralı ve beaver para oyununa özgüdür; maçlarda geçmez.</li>
<li>Turnuvalarda zarlar zar kupasıyla, tahtanın sağ tarafına atılır; hamle saat (clock) düğmesine basılınca tamamlanmış sayılır. Ayrıntılar turnuvanın kendi yönetmeliğine göre değişebilir; yerel kural metni her zaman önce gelir.</li>
</ul>`;

const LESSONS = [
  { id: 'terim', no: 1, t: 'Terminoloji ve tahta dili', area: 'kuram', s: 'Hanelerin adları, taş yapıları ve oyunun temel kavramları; her biri görsel bir pozisyonla.', terms: true },
  { id: 'kural', no: 2, t: 'Uluslararası kurallar', area: 'kuram', s: 'Turnuva backgammon\'unda hareket, taş toplama, küp, Crawford ve maç kuralları.', html: RULES },
  { id: 'acilis', no: 3, t: 'Açılış hamleleri', area: 'acilis', s: '15 açılış atışının motor sıralaması ve açılış ilkeleri.', opening: true, html: `
<p>Açılışta üç amaç yarışır: önemli haneleri yapmak (5, 7, 4), arka taşları (24'tekiler) harekete geçirmek ve outfield'a builder getirmek. Modern motorların sonuçlarına göre, kesin hane yapan atışlar (31, 42, 53, 61) her zaman oynanır; diğer atışlarda bölme (split: 24/23, 24/22, 24/21) ile aşağıya builder getirme (13/11, 13/10, 13/9) arasında equity farkı çoğu zaman 0,02'nin altındadır. Bu farkları ezberlemek yerine hangi oyun planını kurduğunu bilmek daha önemlidir.</p>
<ul><li><b>Hane yap:</b> 31 (8/5 6/5), 42 (8/4 6/4), 53 (8/3 6/3), 61 (13/7 8/7).</li><li><b>Kaç:</b> 65 (24/13) koşar; 64 ve 63'te koşma (24/14, 24/15) da ciddi seçenektir.</li><li><b>Böl ve inşa et:</b> 21, 41, 51 ile 24/23 + aşağıya taş; 43, 32, 52, 54 ile 13'ten builder.</li></ul>
<p>Aşağıdaki tablo GNU Backgammon 3-ply değerlendirmesidir (küp ortada, para oyunu). Fark sütunu en iyi hamleye göre equity kaybıdır. 0,02'den küçük farklar pratikte eşdeğer sayılır.</p>` },
  { id: 'strateji', no: 4, t: 'Strateji ve oyun planları', area: 'hamle', s: 'Yarış, holding, priming, blitz, back game ve kontaklı toplama: ne zaman hangisi, neye dikkat.', html: `
<p>Her hamleden önce iki soru sor: <b>Pip sayısında öndeyim mi?</b> ve <b>Pozisyonumun gücü ne?</b> Bu iki cevap seni beş temel oyun planından birine yönlendirir. Magriel'in kurduğu ve Robertie, Trice gibi yazarların geliştirdiği çerçeve aşağıdadır.</p>`,
    plans: [
      { h: 'Yarış (Running game)', b: P({ 6: 4, 5: 3, 4: 3, 3: 2, 8: 2, 9: 1 }, { 19: 3, 20: 3, 21: 3, 22: 2, 16: 2, 18: 2 }), o: { lab: [{ p: 6, t: 'Temas yok: saf yarış' }] }, x: `<p>Temas bittiyse pip sayısı her şeydir. Taşları verimli getir: <b>boş hane bırakma (gaps)</b>, 1-2-3 numaralı hanelere yığma (wastage). Önde isen kontaktan kaç; gerideysen teması koru. Küp kararlarında Yarış dersindeki formülleri kullan.</p>` },
      { h: 'Holding game (tutma oyunu)', b: P({ 20: 2, 13: 3, 8: 3, 6: 4, 5: 2, 4: 1 }, { 1: 0, 12: 2, 10: 2, 9: 2, 8: 0, 19: 4, 21: 2, 22: 3 }), o: { hl: [{ p: 20 }], lab: [{ p: 20, t: '20 pt anchor' }] }, x: `<p>Yarışta biraz gerideysen (yaklaşık 10-20 pip) rakibin ev tahtasında yüksek bir anchor (20, 21 veya 18 numaralı hane) tutarak rakibin eve taşırken vereceği shot'ı beklersin. Rakibin dış sahasını (outfield) taşlarla kontrol et, midpoint'i mümkün olduğunca uzun tut ve kendi ev tahtanı vuruş sonrasına hazırla. Holding'de timing: pozisyonunu bozmadan atabileceğin zarlar. Pip farkı çok büyürse holding, back game'e dönüşür.</p>` },
      { h: 'Priming game (blokaj)', b: P({ 9: 2, 8: 2, 7: 2, 6: 3, 5: 2, 13: 2, 11: 1, 10: 1 }, { 3: 2, 12: 4, 17: 3, 19: 3, 20: 3 }), o: { hl: [5, 6, 7, 8, 9].map(p => ({ p, c: '#ffd34d' })), lab: [{ p: 7, t: '5-prime' }] }, x: `<p>Amaç rakibin arka taşlarını ardışık hanelerle hapsetmek ve prime'ı ileri yürütmek (rolling the prime). Prime'ın önüne builder getir, boşluğu kapatan atışları çeşitlendir. Prime-vs-prime savaşlarında <b>timing</b> belirleyicidir: kim önce kendi prime'ını bozmak zorunda kalırsa kaybeder. Bu yüzden rakibin taşını vurup onu geri göndermek bazen onun timing'ini düzeltir; dikkatli ol.</p>` },
      { h: 'Blitz (saldırı)', b: P({ 6: 3, 5: 2, 4: 2, 2: 2, 8: 2, 13: 2, 3: 1, 9: 1 }, { 22: 1, 12: 4, 17: 3, 19: 4, 20: 2 }, 0, 1), o: { hl: [{ p: 3, c: '#ef5350' }], lab: [{ p: 25, t: 'Rakip barda' }] }, x: `<p>Rakip barda ya da ev tahtanda blot'larla duruyorken ev tahtanı hızla kapatmak için agresif vuruş ve hane yapma. Blitz için genellikle şunlar gerekir: ev tahtanda ivme (made points), çok sayıda builder ve rakibin anchor'sız olması. Rakip anchor kurduğunda blitz biter; o an plan prime'a dönmelidir. Blitz pozisyonlarında gammon oranı yüksektir, bu yüzden küp çoğu zaman erkenden <b>too good</b> eşiğine yaklaşır.</p>` },
      { h: 'Back game ve ace-point game', b: P({ 24: 2, 22: 2, 9: 3, 8: 2, 7: 2, 6: 4 }, { 19: 3, 20: 3, 21: 3, 23: 2, 17: 2, 16: 2 }), o: { hl: [{ p: 24 }, { p: 22 }], lab: [{ p: 22, t: '2 anchor: back game' }] }, x: `<p>Çok gerideysen (genellikle 60+ pip) rakibin ev tahtasında iki anchor tutup onun eve girerken ya da toplarken vereceği shot'ı beklemek. Başarı için iyi timing gerekir: rakip shot verdiğinde vurabilmek ve sonra onu tutabilecek bir ev tahtası kurabilmek. En iyi kombinasyonlar 1-3 ve 2-3 numaralı hanelerdir (rakibin bakışıyla). Gammon riski yüksektir; back game'e bilerek girme, mecbur kaldığında iyi oyna.</p>` },
      { h: 'Kontaklı toplama ve eve giriş (bear-in)', b: P({ 6: 4, 5: 3, 4: 3, 3: 2, 2: 2, 7: 1 }, { 24: 0, 1: 2, 19: 3, 20: 3, 21: 2, 22: 2, 23: 3 }), o: { hl: [{ p: 1, c: '#ef5350' }], lab: [{ p: 2, t: 'Rakibin anchor\'ı' }] }, x: `<p>Rakip bir anchor tutarken eve taşırken ve toplarken <b>hanelerin dengesini</b> koru: en yüksek haneleri önce boşalt, çift sayıda taşla ilerle, boşluk bırakma. Shot riskini her atışta say: rakibin 36 atışından kaçı seni vuruyor? Gerekirse bir taşı "yük" olarak bırak ama tahtayı açık tut.</p>` }
    ],
    concepts: `
<h3>Hamle seçerken kontrol listesi</h3>
<ol>
<li><b>Vurabiliyor muyum?</b> Özellikle ev tahtanda vuruş (hitting on the inside) tempo kazandırır.</li>
<li><b>Hangi haneyi yapabilirim?</b> Öncelik genellikle 5, 4, 7 (bar), sonra 3 ve 9.</li>
<li><b>Safe mi bold mu?</b> Rakibin ev tahtası zayıfsa, senin anchor'ın varsa, rakibin blot'ları varsa ve builder ihtiyacın büyükse cesur oyna. Rakibin tahtası güçlüyse ve sen gerideysen güvenli oyna.</li>
<li><b>Esneklik:</b> Yığılmış taşları dağıt, farklı uzaklıklarda builder bulundur.</li>
<li><b>Duplication:</b> Riskli bir yerde blot bırakacaksan, rakibin seni vuran sayıları onun zaten kullanmak istediği sayılarla aynı olsun.</li>
<li><b>Pip ve timing:</b> Oyun planın pip durumunla uyumlu mu?</li>
</ol>
<p>Bu dersteki her plan için motorla doğrulanmış örnek pozisyonları <a href="#sinav-hamle">Hamle sınavı</a>nda tema seçerek çözebilirsin.</p>` },
  { id: 'pip', no: 5, t: 'Pip sayma teknikleri', area: 'pip', s: 'Doğrudan sayım, küme sayımı, referans pozisyon ve half-crossover; sonra süreli pratik.', html: `
<p>Turnuvada küp kararı vermeden önce pip sayısını hızlı ve hatasız bilmek gerekir. Hedef: tam bir pozisyonu 20-30 saniyede, hatasız saymak.</p>
<h3>1. Doğrudan sayım</h3><p>Her hane için taş sayısı × hane numarası, sonra toplam. Bar 25 sayılır. Yavaştır ama doğrulama için şarttır.</p>
<h3>2. Küme sayımı (cluster counting)</h3><p>Taşları gözle 10, 20, 30 gibi yuvarlak değerler veren gruplara ayır. Örneğin 6'da 3 taş ve 2'de 1 taş = 20; 8'de 2 taş ve 4'te 1 taş = 20. Yuvarlak grupları topla, kalanları ekle.</p>
<h3>3. Referans pozisyondan fark (mid-point sayımı)</h3><p>Başlangıç pozisyonu 167'dir. Her iki taraf da birkaç atış oynadıysa, her taşın başlangıç yerine göre ne kadar ilerlediğini sayarak farkı hesapla. Bu yöntem açılış ve erken orta oyunda hızlıdır.</p>
<h3>4. Half-crossover (Zare)</h3><p>Tahtayı ikiye bölüp taşların karşıya geçişlerini sayarak fark tahmini yapma yöntemi; tam sayı değil, iki taraf arasındaki farkı hızla verir. Ayrıntı için kaynaklar listesindeki Zare makalesine bak.</p>
<h3>5. Sayımı doğrula</h3><p>İki yöntemle say. Toplam farkı (lead) karar için kullan; turnuvada saat baskısında önce farkı, sonra yüzdeyi düşün.</p>` },
  { id: 'kup', no: 6, t: 'Küp teorisi (para oyunu)', area: 'kup', s: 'Take point türetimi, gammonların etkisi, canlı küp, market losers, too good ve küp sahipliği.', cube: true, html: `
<h3>Take point: neden %25?</h3>
<p>Küp ortada 1 iken rakip double etti. Pass edersen −1 kaybedersin. Take edip p olasılıkla kazanırsan oyun 2 değerindedir: equity = 2p − 2(1−p) = 4p − 2. Take için 4p − 2 ≥ −1 ⇒ <b>p ≥ %25</b>. Bu, küpün tekrar kullanılmadığı (dead cube) ve gammon olmayan durum içindir.</p>
<h3>Gammonların etkisi</h3>
<p>W = kazandığında ortalama oyun değeri, L = kaybettiğinde ortalama oyun değeri (gammon ve backgammon dahil, küpsüz) olsun. Ölü küpte take point = <b>(L − 0,5) / (W + L)</b>. Örnek: kayıplarının üçte biri gammon ise L ≈ 1,33 olur ve take point %25'ten belirgin biçimde yükselir. Gammon kazanma şansın varsa W büyür ve take point düşer.</p>
<h3>Canlı küp (cube life)</h3>
<p>Take eden küpün sahibi olur ve oyun dönerse redouble ederek kazancını büyütebilir. Janowski'nin modelinde küp verimliliği x (0 = ölü, 1 = tam canlı) ile: <b>TP = (L − 0,5) / (W + L + 0,5x)</b>. Gammonsuz ve tam canlı küpte %20 olur; gerçek pozisyonlarda küp tam verimli olmadığı için pratik değer çoğu zaman %20 ile %25 arasında kalır. Yarışlarda küp daha verimlidir, blitz pozisyonlarında daha az.</p>
<h3>Ne zaman double: market losers</h3>
<p>Double etmenin en güçlü gerekçesi <b>market losing sequences</b>: bir sonraki atış(lar)da pozisyonun öyle iyileşebilir ki rakip artık take edemez (pazarı kaybedersin). Çok sayıda market loser varsa ve rakip hâlâ take edebiliyorsa double zamanıdır. Pozisyon "ya patlar ya biter" yapıdaysa (volatilite) double etmek kazandırır; sakin pozisyonlarda acele etme.</p>
<h3>Too good (oynamaya devam)</h3>
<p>Gammon şansın o kadar yüksek ki rakip pass ederse 1 puan alırsın ama oynamaya devam edersen ortalama daha fazlasını kazanırsın. Bu durumda double etmezsin: <b>too good to double</b>. Ölçüt: oynamaya devam etmenin (No double) equity'si +1'den büyükse ve rakip pass edecekse oynamaya devam.</p>
<h3>Küp sahipliği ve kaldıraç</h3>
<p>Küp ortadayken iki taraf da double edebilir. Küp senin tarafındaysa yalnızca sen redouble edebilirsin; bu yüzden küpü almak (take) bir değer sağlar, ama küpü vermek (double) bu avantajı rakibe devreder. Bu nedenle doubling point, cash point'ten oldukça önce ama "hemen ilk avantajda" değildir.</p>
<h3>Woolsey kuralı ve PRaT</h3>
<p><b>Woolsey kuralı:</b> Rakibin take mi pass mı edeceğinden emin değilsen, double et. Rakip yanlış karar verirse kazanırsın; doğru karar sınırdaysa zaten yakın bir pozisyondasın. <b>PRaT</b> (Position, Race, Threats) yaygın bir kontrol çerçevesidir: pozisyon gücü, yarış durumu ve tehditler (vuruş, kapanma). Üçünde de öndeysen genellikle double; ikisinde öndeysen düşün; birinde öndeysen genellikle değil.</p>
<h3>Para oyunu kuralları</h3>
<p>Jacoby kuralı (küp çevrilmeden gammon sayılmaz) para oyununda too good eşiğini değiştirir: Jacoby varken gammon için oynamaya devam etmek anlamsızdır, önce double etmen gerekir. Bu uygulamadaki para sınavları <b>Jacoby kapalı, beaver kapalı</b> olarak hesaplanmıştır; turnuva maçlarıyla uyumlu olması için.</p>` },
  { id: 'yaris', no: 7, t: 'Yarışta küp formülleri', area: 'yaris', s: '8-9-12 kuralı, Thorp, Keith ve Kleinman sayımları; adım adım örnekler, hesap makinesi ve zarla deneme.', race: true, html: `
<p>Temas bittiğinde iki taraf yalnızca zarla yarışır. Küp kararı için tek soru kalır: <b>ne kadar öndeyim?</b> Dört yöntem de bunu ölçer ve üç cevaptan birini verir:</p>
<ul><li><b>No double:</b> avantajın henüz az, zar at.</li><li><b>Double / take:</b> küpü ver, rakip kabul etmeli.</li><li><b>Double / pass:</b> küpü ver, rakip bırakmalı.</li></ul>
<p>Düz pip sayısı her zaman yetmez. 1 numaralı haneye yığılan taşlar az pip sayılır ama toplanırken zarı boşa harcar; boş haneler de öyle. Buna <b>israf</b> (wastage) denir. Thorp ve Keith bu israfı da sayar.</p>
<h2>Hangisini kullanmalı?</h2>
<div class="scroll"><table class="stack"><thead><tr><th>Yöntem</th><th>Ne zaman?</th><th>Zorluk</th><th>Double hatası</th><th>Take hatası</th></tr></thead><tbody>
<tr><td><b>8-9-12</b></td><td>Çabuk tahmin; uzun ve düzgün dağılmış yarışlar</td><td>Kolay</td><td>2064</td><td>7494</td></tr>
<tr><td><b>Thorp</b></td><td>İsrafı hesaba katan, ezberi kolay yöntem</td><td>Orta</td><td>574</td><td>1712</td></tr>
<tr><td><b>Keith</b></td><td>Masadaki asıl yöntemin bu olsun: ölçülen üç yöntemin en isabetlisi</td><td>Orta</td><td>349</td><td>634</td></tr>
<tr><td><b>Kleinman</b></td><td>Kazanma şansını yüzde olarak görmek; farkın çok açıldığı yarışlar</td><td>Zor</td><td>ölçülmedi</td><td>ölçülmedi</td></tr></tbody></table></div>
<p class="small muted">Hata sütunları, Tom Keith'in 280.721 yarış pozisyonunda ölçtüğü toplam hatadır; küçük olan iyidir. Thorp'ta %10'un yalnızca 30'un üstünde eklendiği sürüm ölçülmüştür.</p>
<p>Aşağıdaki dört örnek aynı pozisyonla başlar; böylece yöntemleri karşılaştırabilirsin. "İleri" ile her adımda neyin sayıldığını tahtada gör.</p>
<h2>1. 8-9-12 kuralı</h2>
<p><b>Fikir:</b> Önde olduğun pip, kendi pipinin yüzde kaçı?</p>
<ul><li><b>%8 ve üstü:</b> double</li><li><b>%9 ve üstü:</b> redouble</li><li><b>%12'ye kadar:</b> rakip take eder, üstünde pass</li></ul>
<div data-yar="oran"></div>
<p><b>Dikkat:</b> İsrafı hiç görmez. 1 ve 2 numaralı hanelerde yığılma varsa Keith'e geç.</p>
<h2>2. Thorp sayımı</h2>
<p><b>Fikir:</b> Pip sayısını taş sayısına ve dağılıma göre düzelt, sonra iki sayıyı karşılaştır.</p>
<p class="fx">Sayı = pip + 2 × taş + 1. hanedeki taş − evdeki dolu hane</p>
<ul><li>Sıra sendeyse ve sayın 30'dan büyükse <b>kendi sayına %10 ekle</b>.</li><li><b>Double:</b> sayın rakibinkinden en fazla 2 büyük.</li><li><b>Redouble:</b> en fazla 1 büyük.</li><li><b>Take:</b> rakibin sayısı seninkinden en fazla 2 büyük.</li></ul>
<div data-yar="thorp"></div>
<h2>3. Keith sayımı</h2>
<p><b>Fikir:</b> Yalnızca kötü duran taşlara ve boşluklara ceza yaz. Düzgün pozisyonda pipe hiçbir şey eklenmez.</p>
<ul><li><b>1. hane:</b> 1'den fazla her taşa +2</li><li><b>2. hane:</b> 1'den fazla her taşa +1</li><li><b>3. hane:</b> 3'ten fazla her taşa +1</li><li><b>4, 5, 6:</b> her boş haneye +1</li></ul>
<p>Sıra sendeyse kendi sayını <b>yedide bir</b> artır, küsuratı at. Sonra sayının rakibinkini ne kadar aştığına bak: <b>en fazla 4</b> ise double, <b>en fazla 3</b> ise redouble. Fark <b>2 ya da daha çoksa</b> rakip take eder, daha azsa bırakır.</p>
<div data-yar="keith"></div>
<h2>4. Kleinman sayımı</h2>
<p><b>Fikir:</b> Farkı yarışın uzunluğuyla birlikte değerlendirip kazanma şansını yüzde olarak bul. 10 pip fark kısa yarışta çok, uzun yarışta azdır.</p>
<p class="fx">Önde olan atacaksa: K = (D + 4)² ÷ (S − 4)<br>Geride olan atacaksa: K = (D − 4)² ÷ (S + 4)</p>
<p>D iki pipin farkı, S toplamıdır. K büyüdükçe avantajlı tarafın şansı artar. Şansın <b>%68</b> olunca double, <b>%71</b> olunca redouble. <b>K = 1,2</b> yaklaşık %78 demektir; bunun üstünde rakip bırakır.</p>
<div data-yar="kleinman"></div>
<p><b>Dikkat:</b> Yalnızca pipe bakar, yığılmayı ve boşlukları görmez.</p>
<p class="small muted">Bütün yöntemler yaklaşıktır ve bazen birbirinden ayrılır. Aşağıda ve sınavda motorla uyuşmadıkları pozisyonlar bilerek bırakıldı.</p>` },
  { id: 'mac', no: 8, t: 'Maç oyunu ve skor', area: 'mac', s: 'Maç eşdeğer tablosu (Kazaross-XG2), Crawford, skora göre take point ve gammon değeri.', match: true, html: `
<p>Turnuvada küp kararı para oyunundaki equity'ye göre değil, <b>maçı kazanma olasılığına</b> (MWC, match winning chances) göre verilir. Bunun aracı maç eşdeğer tablosudur (MET). Bu uygulama GNU Backgammon ile dağıtılan <b>Kazaross-XG2</b> tablosunu kullanır.</p>
<h3>Skora göre take point (ölü küp)</h3>
<p>Taker a-away, doubler b-away olsun. Pass edersen MWC = M(a, b−1). Take edip kaybedersen M(a, b−2), kazanırsan M(a−2, b). Take point = [M(a, b−1) − M(a, b−2)] / [M(a−2, b) − M(a, b−2)]. Aşağıdaki tablo bu formülle MET'ten hesaplanmıştır (gammonlar ve küpün yeniden kullanılması hariç). Gerçek take point, gammon şansı ve küp sahipliğiyle değişir; sınavdaki pozisyonlarda motor bunları hesaba katar.</p>
<h3>Akılda tutulacak kalıplar</h3>
<ul>
<li><b>Gerideyken</b> rakibin take point'i yükselir, kendi take point'in düşer: daha agresif double edebilir, daha geniş take edebilirsin.</li>
<li><b>Öndeyken</b> küpü vermek sana pahalıya mal olabilir; double ederken daha temkinli ol, take ederken dikkat et.</li>
<li><b>2-away / 2-away:</b> küp 2'ye çıktığında maç bu oyunla biter; ilk ciddi avantajda double etmek yaygın doğru stratejidir.</li>
<li><b>Post-Crawford:</b> geride olan oyuncu genellikle ilk fırsatta double eder; öndeki 1-away oyuncu için gammonlar önemsizleşir. Geride olan çift sayıda away iken (2, 4…) öndeki oyuncunun "free drop" hakkı vardır.</li>
<li><b>Gammon değeri skorla değişir:</b> örneğin küp 2'deyken sen 2-away isen kazandığın gammon fazladan bir şey getirmez; küp 2'deyken rakip 2-away ise gammonla kaybetmenin ek maliyeti yoktur.</li>
</ul>` },
  { id: 'calisma', no: 9, t: 'Çalışma yöntemi', area: 'kuram', s: 'Maç analizi, hata oranı ve bu uygulamadaki gelişim döngüsü.', html: `
<p>Turnuva seviyesinde gelişmenin en etkili yolu, kendi maçlarını bir motorla analiz edip hataları türlerine göre sınıflandırmaktır.</p>
<ol>
<li><b>Kaydet:</b> Turnuva ve çevrimiçi maçlarını kaydet (çoğu platform .mat veya .sgf verir).</li>
<li><b>Analiz et:</b> GNU Backgammon (ücretsiz, açık kaynak) ile maçı 2-ply veya daha yüksek seviyede analiz et. Hata oranını (error rate, karar başına ortalama equity kaybı) not et.</li>
<li><b>Sınıflandır:</b> Hataları küp (double / take) ve hamle (açılış, prime, holding, blitz, back game, toplama) olarak ayır. Bu uygulamadaki Gelişim sayfası aynı sınıflandırmayı kullanır.</li>
<li><b>Hedefli tekrar:</b> En zayıf iki alanda motorla doğrulanmış pozisyon setleri çöz; yanlışlarını tekrar setine al ve doğru yapana kadar dön.</li>
<li><b>Ölç:</b> Haftalık hata oranını takip et. Hedef: karar başına ortalama kaybı adım adım düşürmek.</li>
</ol>
<p>Bu uygulamadaki hata ölçüsü <b>mEMG</b>: karar başına normalize equity kaybının bin katı. Sıfır = motorla aynı karar.</p>` }
];

/* Kuram sınavı: cevapları kurallardan ve formüllerden kesin olarak çıkan sorular */
const THEORY = [
  { q: 'Başlangıç pozisyonunda her oyuncunun pip sayısı kaçtır?', a: ['167', '162', '170', '175'], c: 0, e: '2×24 + 5×13 + 3×8 + 5×6 = 48 + 65 + 24 + 30 = 167.', l: 'pip' },
  { q: 'Ortalama bir atış kaç pip eder (çiftler dört kez oynanır)?', a: ['7', '8,17', '7,5', '9'], c: 1, e: '36 atışın toplam pipi 294; 294/36 = 8,17.', l: 'pip' },
  { q: 'Ölü küp ve gammon yokken take point kaçtır?', a: ['%20', '%25', '%30', '%33'], c: 1, e: 'Take: 4p − 2 ≥ −1 ⇒ p ≥ 0,25.', l: 'kup' },
  { q: 'Janowski modelinde gammonsuz ve tam canlı küpte (x = 1) take point kaçtır?', a: ['%18', '%20', '%22,5', '%25'], c: 1, e: 'TP = (L − 0,5)/(W + L + 0,5x) = 0,5 / 2,5 = 0,20.', l: 'kup' },
  { q: 'Taker için W = 1, L = 1,5 (ölü küp). Take point kaçtır?', a: ['%25', '%33', '%40', '%50'], c: 2, e: '(1,5 − 0,5)/(1 + 1,5) = 1/2,5 = 0,40.', l: 'kup' },
  { q: 'Too good ne demektir?', a: ['Rakip take edecek kadar güçlü pozisyon', 'Gammon şansı yüksek olduğu için double etmeden oynamaya devam etmenin daha kazançlı olması', 'Redouble için en iyi an', 'Rakibin beaver etmesi'], c: 1, e: 'Rakip pass edeceği ve oynamaya devam etmek +1\'den fazla getireceği için double edilmez.', l: 'kup' },
  { q: 'Market losing sequence nedir?', a: ['Rakibin seni vurduğu atışlar', 'Sonraki atış(lar)da pozisyonunu, rakibin artık take edemeyeceği kadar iyileştiren diziler', 'Gammon kaybettiren atışlar', 'Çift atışlar'], c: 1, e: 'Bu diziler gerçekleşirse rakip pass eder; double etmekte geç kalmış olursun.', l: 'kup' },
  { q: 'Woolsey kuralına göre, rakibin take mi pass mı edeceğinden emin değilsen:', a: ['Beklemelisin', 'Double etmelisin', 'Too good oynamalısın', 'Pip saymalısın'], c: 1, e: 'Belirsizlik, pozisyonun doubling window içinde olduğunu gösterir.', l: 'kup' },
  { q: 'Crawford kuralı ne zaman uygulanır?', a: ['Her maçın ilk oyununda', 'Bir oyuncu ilk kez 1-away olduğunda oynanan ilk oyunda', 'Skor eşitken', 'Gammon sonrasında'], c: 1, e: 'O oyunda küp kullanılmaz; sonraki oyunlar post-Crawford\'dur.', l: 'mac' },
  { q: 'Jacoby kuralı turnuva maçlarında geçerli midir?', a: ['Evet', 'Hayır, yalnızca para oyununda', 'Yalnızca Crawford oyununda', 'Yalnızca 1-away iken'], c: 1, e: 'Jacoby ve beaver para oyununa özgüdür.', l: 'kural' },
  { q: 'Post-Crawford\'da geride olan oyuncu genellikle ne zaman double eder?', a: ['Hiçbir zaman', 'İlk fırsatta', 'Yalnızca yarışta', 'Yalnızca gammon şansı varken'], c: 1, e: 'Öndeki 1-away oyuncu için küp değeri sınırsızdır; geride olanın beklemesi değer kaybettirir (gammon riski gibi istisnalar hariç).', l: 'mac' },
  { q: 'Backgammon (3×) ne zaman olur?', a: ['Rakip hiç taş toplamadıysa', 'Rakip hiç taş toplamadıysa ve barda ya da kazananın ev tahtasında taşı varsa', 'Küp 3\'teyse', 'Rakip pass ederse'], c: 1, e: 'Kural metnindeki tanım.', l: 'kural' },
  { q: 'Yalnızca bir zar oynanabiliyorsa ve ikisi de tek başına oynanabiliyorsa:', a: ['Küçük zar oynanır', 'Büyük zar oynanır', 'Oyuncu seçer', 'Hiçbiri oynanmaz'], c: 1, e: 'Uluslararası kural: büyük zar oynanmalıdır.', l: 'kural' },
  { q: 'Keith sayımında 1 numaralı hanende 4 taş varsa pip sayına ne eklenir?', a: ['3', '4', '6', '8'], c: 2, e: '1\'den fazla her taş için 2: (4 − 1) × 2 = 6.', l: 'yaris' },
  { q: 'Keith sayımında 5 ve 6 numaralı haneler boş, 4 dolu. Ek kaç pip?', a: ['0', '1', '2', '3'], c: 2, e: '4, 5, 6 numaralı hanelerde her boş hane için 1.', l: 'yaris' },
  { q: 'Keith: sıradaki oyuncunun düzeltilmiş sayısı 70. Yedide bir artırınca kaç olur?', a: ['77', '80', '81', '84'], c: 1, e: '70 + ⌊70/7⌋ = 80.', l: 'yaris' },
  { q: 'Keith: senin (artırılmış) sayın 84, rakibinki 81. Karar?', a: ['No double', 'Double / Take', 'Double / Pass', 'Too good'], c: 1, e: 'Fark 3: double (≤ 4), ayrıca fark ≥ 2 olduğu için rakip take eder.', l: 'yaris' },
  { q: '8-9-12: Sıra sende, 100 pipe karşı 109 pip (rakip 109). Küp ortada. Karar?', a: ['No double', 'Double / Take', 'Double / Pass', 'Too good'], c: 1, e: 'Fark 9 = %9 ≥ %8: double. %12\'den az: take.', l: 'yaris' },
  { q: '8-9-12: Sıra sende, 80 pipe karşı 91 pip. Karar?', a: ['No double', 'Double / Take', 'Double / Pass', 'Too good'], c: 2, e: 'Fark 11 = %13,75 > %12: rakip pass eder.', l: 'yaris' },
  { q: 'Kleinman: önde olan sırada, 60 pipe karşı 70 pip. K yaklaşık kaçtır?', a: ['0,8', '1,56', '2,4', '3,1'], c: 1, e: 'K = (10 + 4)² / (130 − 4) = 196/126 ≈ 1,56; kazanma şansı yaklaşık %80.', l: 'yaris' },
  { q: 'Hangi açılış atışı GNU Backgammon\'a göre açık farkla 8/5 6/5 oynanır?', a: ['21', '31', '41', '51'], c: 1, e: 'Altın haneyi (5) yapar; tablodaki fark diğer adaylardan ~0,23 equity.', l: 'acilis' },
  { q: 'Bar point hangi hanedir?', a: ['5', '7', '13', '18'], c: 1, e: 'Barın yanındaki 7 numaralı hane.', l: 'terim' },
  { q: 'Full prime kaç ardışık haneden oluşur?', a: ['4', '5', '6', '7'], c: 2, e: '6 ardışık hane bir taşın geçişini tamamen kapatır.', l: 'terim' },
  { q: 'Magriel\'in duplication ilkesi neyi önerir?', a: ['Kendi iyi atışlarını farklı sayılara dağıtmayı', 'Rakibin iyi atışlarını aynı sayılara toplamayı', 'Her zaman iki taş birlikte oynamayı', 'Taşları 6 numaralı haneye yığmayı'], c: 1, e: 'Kendi atışlarını dağıtmak diversification\'dır.', l: 'strateji' },
  { q: 'Taker kazanma şansı %30, kaybettiği oyunların yarısı gammon (L = 1,5), W = 1. Ölü küpte take mi?', a: ['Take', 'Pass'], c: 1, e: 'TP = (1,5 − 0,5)/2,5 = %40 > %30: pass.', l: 'kup' }
];
