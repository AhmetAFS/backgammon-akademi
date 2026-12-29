/* GNU Backgammon 1.07 çekirdeği (WebAssembly) için JS sarmalayıcı. Tarayıcı ve Node'da çalışır. */
const BGEngine = (() => {
  let ex = null, mem = null;
  const imports = {
    env: { getPkgDataDir: () => 0, outputerrf: () => 0, PrintError: () => 0 },
    wasi_snapshot_preview1: { environ_get: () => 0, environ_sizes_get: (a, b) => { const v = new DataView(mem.buffer); v.setUint32(a, 0, true); v.setUint32(b, 0, true); return 0; }, clock_time_get: (id, p, out) => { new DataView(mem.buffer).setBigUint64(out, BigInt(Date.now()) * 1000000n, true); return 0; }, fd_close: () => 0, fd_seek: () => 0, fd_write: (fd, iov, n, out) => { new DataView(mem.buffer).setUint32(out, 0, true); return 0; }, proc_exit: c => { throw new Error('exit ' + c); } }
  };
  function put(bytes) { const p = ex.bg_alloc(bytes.length); new Uint8Array(mem.buffer, p, bytes.length).set(bytes); return p; }
  function str(s) { const b = new TextEncoder().encode(s + '\0'); return put(b); }
  async function init(wasmBytes, weightsBytes, osBytes, met) {
    const { instance } = await WebAssembly.instantiate(wasmBytes, imports);
    ex = instance.exports; mem = ex.memory; ex._initialize();
    ex.bg_register(str('gnubg.wd'), put(weightsBytes), weightsBytes.length);
    if (osBytes) ex.bg_register(str('gnubg_os0.bd'), put(osBytes), osBytes.length);
    const nin = ex.bg_init(); if (nin !== 250) throw new Error('weights ' + nin);
    const f = a => { const p = ex.bg_alloc(a.length * 4); new Float32Array(mem.buffer, p, a.length).set(a); return p; };
    ex.bg_set_met(f(met.pre.flat()), f(met.post0), f(met.post1));
  }
  function board(b) { const p = ex.bg_alloc(200); const a = new Int32Array(mem.buffer, p, 50); a.set(b[0], 0); a.set(b[1], 25); return p; }
  // b = [rakip[25], sırası gelen[25]]; skor: {len, me, opp} (away değil puan) ya da para için null
  function cube(b, plies = 2, m = null) {
    const pb = board(b), po = ex.bg_alloc(48);
    const r = ex.bg_cube(pb, m && m.len ? m.len : 0, m && m.len ? m.oppScore : 0, m && m.len ? m.myScore : 0, m && m.crawford ? 1 : 0, m && m.cube || 1, m && m.owner != null ? m.owner : -1, plies, po);
    const o = Array.from(new Float32Array(mem.buffer, po, 12)); ex.free(pb); ex.free(po);
    if (r < 0) throw new Error('cube');
    return { p: o.slice(0, 5), eq: o[5], opt: o[6], nd: o[7], dt: o[8], dp: o[9], cd: o[10], cls: o[11] };
  }
  function moves(b, d0, d1, plies = 0, m = null, max = 40) {
    const pb = board(b), pm = ex.bg_alloc(max * 32), pe = ex.bg_alloc(max * 28);
    const n = ex.bg_moves(pb, d0, d1, m && m.len ? m.len : 0, m && m.len ? m.oppScore : 0, m && m.len ? m.myScore : 0, m && m.crawford ? 1 : 0, m && m.cube || 1, m && m.owner != null ? m.owner : -1, plies, max, pm, pe);
    const M = new Int32Array(mem.buffer, pm, max * 8), E = new Float32Array(mem.buffer, pe, max * 7), out = [];
    for (let i = 0; i < n; i++) out.push({ mv: Array.from(M.slice(i * 8, i * 8 + 8)), eq: E[i * 7], p: Array.from(E.slice(i * 7 + 1, i * 7 + 6)), ply: E[i * 7 + 6] });
    ex.free(pb); ex.free(pm); ex.free(pe);
    return out;
  }
  // anMove (0-tabanlı, 24 = bar, -1 = dışarı) -> gnubg tarzı notasyon
  function notation(b, mv) {
    const me = b[1].slice(), op = b[0].slice(), steps = [];
    for (let i = 0; i < 8; i += 2) { if (mv[i] < 0) break; steps.push([mv[i], mv[i + 1]]); }
    const parts = steps.map(([f, t]) => { me[f]--; let hit = false; if (t >= 0) { me[t]++; if (op[23 - t] === 1) { op[23 - t] = 0; op[24]++; hit = true; } } return { f: f + 1, t: t + 1, hit }; });
    const name = x => x === 25 ? 'bar' : x === 0 ? 'off' : String(x);
    // ardışık zincirleri birleştir (24/18/13) ve tekrarları (8/5(2)) say
    const used = parts.map(() => false), chains = [];
    for (let i = 0; i < parts.length; i++) {
      if (used[i]) continue; used[i] = true; const ch = [parts[i]];
      for (; ;) { const last = ch[ch.length - 1]; const j = parts.findIndex((q, k) => !used[k] && q.f === last.t); if (j < 0) break; used[j] = true; ch.push(parts[j]); }
      chains.push(ch);
    }
    const strs = chains.map(ch => name(ch[0].f) + ch.map((c, k) => (c.hit || k === ch.length - 1) ? '/' + name(c.t) + (c.hit ? '*' : '') : '').join(''));
    const cnt = {}; strs.forEach(s => { const k = s.replace(/\*/g, ''); const prev = Object.keys(cnt).find(x => x.replace(/\*/g, '') === k); const key = prev ? (s.includes('*') && !prev.includes('*') ? (cnt[s] = cnt[prev], delete cnt[prev], s) : prev) : s; cnt[key] = (cnt[key] || 0) + 1; });
    const num = x => x === 'bar' ? 25 : x === 'off' ? 0 : parseInt(x);
    return Object.keys(cnt).sort((a, b) => { const A = a.replace(/\*/g, '').split('/'), B = b.replace(/\*/g, '').split('/'); return num(B[0]) - num(A[0]) || num(B[B.length - 1]) - num(A[A.length - 1]); }).map(s => cnt[s] > 1 ? `${s}(${cnt[s]})` : s).join(' ');
  }
  const CD = ['Double, take', 'Double, pass', 'No double, take', 'Too good to double, take', 'Too good to double, pass', 'Double, beaver', 'No double, beaver', 'Redouble, take', 'Redouble, pass', 'No redouble, take', 'Too good to redouble, take', 'Too good to redouble, pass', 'No redouble, beaver', 'No double, dead cube', 'No redouble, dead cube', 'Not available', 'Optional double, take', 'Optional redouble, take', 'Optional double, beaver', 'Optional double, pass', 'Optional redouble, pass'];
  return { init, cube, moves, notation, CD, ready: () => !!ex };
})();
if (typeof module !== 'undefined') module.exports = BGEngine;
