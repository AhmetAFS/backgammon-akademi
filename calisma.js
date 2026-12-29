/* Günlük çalışma: tekrar takvimi ve soru seçimi. Her şey kayıtlı cevaplardan hesaplanır, ayrı bir takvim saklanmaz. */
const CALISMA = (() => {
  // art arda doğru bilinen gün sayısına göre bir sonraki tekrara kalan gün
  const GAP = [1, 2, 4, 8, 16, 32, 64];
  const day = t => Math.floor((t - new Date(t).getTimezoneOffset() * 6e4) / 864e5); // yerel takvim günü

  // soru -> { lv, last, due }. Bir günde soruya verilen cevaplardan biri bile yanlışsa o gün yanlış sayılır.
  function sched(att) {
    const days = new Map();
    att.forEach(r => { const d = day(r.t); let m = days.get(r.id); if (!m) days.set(r.id, m = new Map()); m.set(d, (m.has(d) ? m.get(d) : true) && !!r.ok); });
    const out = new Map();
    days.forEach((m, id) => {
      let lv = 0, due = -Infinity, last = 0;
      [...m.keys()].sort((a, b) => a - b).forEach(d => {
        if (!m.get(d)) { lv = 0; due = d + GAP[0]; } // yanlış: ertesi gün
        else if (d >= due) { lv = Math.min(lv + 1, GAP.length - 1); due = d + GAP[lv]; } // zamanı gelmeden çözülen doğru, aralığı uzatmaz
        last = d;
      });
      out.set(id, { lv, last, due });
    });
    return out;
  }
  // üst üste çalışılan gün; bugün henüz çalışılmadıysa dünden sayılır
  function streak(att, now) {
    const s = new Set(att.map(r => day(r.t))); let d = day(now), n = 0; if (!s.has(d)) d--;
    while (s.has(d)) { n++; d--; } return n;
  }
  const shuffle = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* items: [{ id, areas, own }], errs: henüz soruya dönüşmemiş maç hataları (büyükten küçüğe), weak: zayıf alanlar (en zayıf önce).
     Döner: [{ id | o, why: 'tekrar' | 'hata' | 'zayif' | 'yeni' }] */
  function plan({ items, errs, att, weak, now, n = 10, rnd = Math.random }) {
    const S = sched(att), today = day(now), out = [], used = new Set();
    const add = (list, why, max) => { for (const x of list) { if (!max || out.length >= n) return; const k = x.id || x; if (used.has(k)) continue; used.add(k); out.push(x.id ? { id: x.id, why } : { o: x, why }); max--; } };
    const seen = items.filter(x => S.has(x.id) && S.get(x.id).last < today), g = x => S.get(x.id);
    const due = shuffle(seen, rnd).filter(x => g(x).due <= today).sort((a, b) => g(a).lv - g(b).lv || g(a).due - g(b).due);
    const unseen = shuffle(items.filter(x => !S.has(x.id)), rnd), mine = errs.concat(unseen.filter(x => x.own)), fresh = unseen.filter(x => !x.own);
    // gruplardan sırayla birer tane alır ki tek konu seti doldurmasın
    const robin = groups => { const r = []; for (let i = 0; groups.some(q => i < q.length); i++) groups.forEach(q => { if (i < q.length) r.push(q[i]); }); return r; };
    const areas = shuffle([...new Set(fresh.map(x => x.areas[0]))], rnd);
    add(due, 'tekrar', 6);
    add(mine, 'hata', 3);
    add(robin(weak.slice(0, 3).map(a => fresh.filter(x => x.areas.includes(a)))), 'zayif', 4);
    add(due, 'tekrar', n);
    add(robin(areas.map(a => fresh.filter(x => x.areas[0] === a))), 'yeni', n);
    add(mine, 'hata', n);
    add(seen.sort((a, b) => g(a).due - g(b).due), 'tekrar', n);
    return shuffle(out, rnd);
  }
  // belirli bir güne kadar tekrar zamanı gelecek soru sayısı
  const dueBy = (att, d) => { let c = 0; sched(att).forEach(x => { if (x.due <= d) c++; }); return c; };
  return { day, sched, streak, plan, dueBy };
})();
