function M(t) {
  let r = t >>> 0;
  const i = [];
  do {
    let a = r & 127;
    r >>>= 7, r !== 0 && (a |= 128), i.push(a);
  } while (r !== 0);
  return i;
}
function ze(t) {
  let r = t | 0;
  const i = [];
  let a = !0;
  for (; a; ) {
    let c = r & 127;
    r >>= 7;
    const g = (c & 64) !== 0;
    r === 0 && !g || r === -1 && g ? a = !1 : c |= 128, i.push(c);
  }
  return i;
}
function ye(t) {
  const r = new TextEncoder().encode(t);
  return [...M(r.length), ...r];
}
function ue(t, r) {
  return [t, ...M(r.length), ...r];
}
function Ue(t) {
  const r = new ArrayBuffer(4);
  return new DataView(r).setFloat32(0, t, !0), [67, ...new Uint8Array(r)];
}
function ke(t) {
  const r = new ArrayBuffer(8);
  return new DataView(r).setFloat64(0, t, !0), [68, ...new Uint8Array(r)];
}
const e = (t) => [32, ...M(t)], s = (t) => [33, ...M(t)], l = (t) => [65, ...ze(t)], qe = 72, se = 74, C = 78, n = 106, le = 107, T = 108, S = 116, Ke = 27;
function ae(t, r = []) {
  return [253, ...M(t), ...r];
}
function q(t, r = 0) {
  return ae(0, [...M(t), ...M(r)]);
}
function H(t, r = 0) {
  return ae(11, [...M(t), ...M(r)]);
}
function Ve(t, r = 0) {
  return t ? ae(10, [3, ...M(r)]) : ae(9, [2, ...M(r)]);
}
const Ye = () => ae(12, new Array(16).fill(0));
function j(t, r = 0) {
  return t ? [43, 3, ...M(r)] : [42, 2, ...M(r)];
}
function X(t, r = 0) {
  return t ? [57, 3, ...M(r)] : [56, 2, ...M(r)];
}
const Ie = (t) => t ? ke(0) : Ue(0), ee = (t) => t ? 160 : 146, te = (t) => t ? 162 : 148, ve = (t) => ae(t ? 240 : 228), xe = (t) => ae(t ? 242 : 230);
function x(t, r) {
  return [2, 64, 3, 64, ...t, 13, 1, ...r, 12, 0, 11, 11];
}
function me(t) {
  return [2, 64, ...e(t), ...l(0), se, 13, 0, 15, 11];
}
function ce(t, r, i) {
  const a = [...e(t), ...l(r), n];
  return [...a, ...e(i), ...a, ...e(i), qe, Ke];
}
function Ce(t, r, i, a, c, g, u) {
  const o = u ? 8 : 4, m = u ? 3 : 2;
  return [...e(t), ...s(a), ...e(t), ...e(r), ...e(i), T, n, ...s(c), ...e(c), ...l(16), le, ...s(g), ...x([...e(a), ...e(g), se], [...e(a), ...Ye(), ...H(m, 0), ...e(a), ...l(16), n, ...s(a)]), ...x([...e(a), ...e(c), C], [...e(a), ...Ie(u), ...X(u, 0), ...e(a), ...l(o), n, ...s(a)])];
}
function fe(t, r) {
  const i = [...M(t.length), ...t.flatMap(([a, c]) => [...M(a), c]), ...r, 11];
  return [...M(i.length), ...i];
}
function Se(t) {
  const r = t ? 3 : 2, i = t ? 8 : 4, a = 0, c = 1, g = 2, u = 3, o = 4, m = 5, d = 6, p = 7, f = 8, w = 9, b = 10, h = 11, y = [...me(u), ...e(u), ...l(r), S, ...s(p), ...l(0), ...s(o), ...x([...e(o), ...e(u), C], [...e(a), ...e(o), ...e(p), T, n, ...s(f), ...l(0), ...s(m), ...x([...e(m), ...e(u), C], [...Ie(t), ...s(h), ...e(f), ...s(w), ...e(c), ...e(m), ...l(r), S, n, ...s(b), ...l(0), ...s(d), ...x([...e(d), ...e(u), C], [...e(h), ...e(w), ...j(t), ...e(b), ...j(t), te(t), ee(t), ...s(h), ...e(w), ...l(i), n, ...s(w), ...e(b), ...e(p), n, ...s(b), ...e(d), ...l(1), n, ...s(d)]), ...e(g), ...e(o), ...e(p), T, n, ...e(m), ...l(r), S, n, ...e(h), ...X(t), ...e(m), ...l(1), n, ...s(m)]), ...e(o), ...l(1), n, ...s(o)])];
  return fe([[7, 127], [1, t ? 124 : 125]], y);
}
function Pe(t) {
  const r = t ? 3 : 2, i = t ? 8 : 4, a = 0, c = 1, g = 2, u = 3, o = 4, m = 5, d = 6, p = 7, f = 8, w = 9, b = 10, h = 11, y = 12, _ = [...me(u), ...e(u), ...l(r), S, ...s(p), ...Ce(g, u, p, f, b, h, t), ...l(0), ...s(o), ...x([...e(o), ...e(u), C], [...l(0), ...s(m), ...x([...e(m), ...e(u), C], [...e(a), ...e(o), ...e(p), T, n, ...e(m), ...l(r), S, n, ...j(t), ...s(y), ...e(c), ...e(m), ...e(p), T, n, ...s(f), ...e(g), ...e(o), ...e(p), T, n, ...s(w), ...l(0), ...s(d), ...x([...e(d), ...e(u), C], [...e(w), ...e(w), ...j(t), ...e(y), ...e(f), ...j(t), te(t), ee(t), ...X(t), ...e(f), ...l(i), n, ...s(f), ...e(w), ...l(i), n, ...s(w), ...e(d), ...l(1), n, ...s(d)]), ...e(m), ...l(1), n, ...s(m)]), ...e(o), ...l(1), n, ...s(o)])];
  return fe([[8, 127], [1, t ? 124 : 125]], _);
}
function Ee(t, r = 32) {
  const i = t ? 3 : 2, a = t ? 8 : 4, c = 0, g = 1, u = 2, o = 3, m = 4, d = 5, p = 6, f = 7, w = 8, b = 9, h = 10, y = 11, _ = 12, B = 13, v = 14, L = 15, P = 16, A = 17, k = 18, N = 19, G = 20, $ = 21, U = 22, O = 23, D = 24, R = 25, E = 26, z = 27, V = 28, Y = 29, K = 30, W = (Z, Q) => [...e(d), ...s(y), ...x([...e(y), ...e(w), C], [...e(c), ...e(Z), ...e(B), T, n, ...e(y), ...l(i), S, n, ...j(t), ...s(z), ...e(g), ...e(y), ...e(B), T, n, ...e(Q), ...l(i), S, n, ...s(v), ...e(u), ...e(Z), ...e(B), T, n, ...e(Q), ...l(i), S, n, ...s(L), ...e(Q), ...s(_), ...x([...e(_), ...e(b), C], [...e(L), ...e(L), ...j(t), ...e(z), ...e(v), ...j(t), te(t), ee(t), ...X(t), ...e(v), ...l(a), n, ...s(v), ...e(L), ...l(a), n, ...s(L), ...e(_), ...l(1), n, ...s(_)]), ...e(y), ...l(1), n, ...s(y)])], I = [...me(o), ...e(o), ...l(i), S, ...s(B), ...Ce(u, o, B, v, $, U, t), ...l(0), ...s(d), ...x([...e(d), ...e(o), C], [...ce(d, r, o), ...s(w), ...l(0), ...s(m), ...x([...e(m), ...e(o), C], [...ce(m, r, o), ...s(f), ...e(f), ...l(2), le, ...s(N), ...l(0), ...s(p), ...x([...e(p), ...e(o), C], [...ce(p, r, o), ...s(b), ...e(b), ...l(2), le, ...s(G), ...e(m), ...s(h), ...x([...e(h), ...e(N), se], [...e(p), ...s(_), ...x([...e(_), ...e(G), se], [...e(u), ...e(h), ...e(B), T, n, ...e(_), ...l(i), S, n, ...s(L), ...e(L), ...e(B), n, ...s(P), ...e(L), ...j(t, 0), ...s(O), ...e(L), ...j(t, a), ...s(D), ...e(P), ...j(t, 0), ...s(R), ...e(P), ...j(t, a), ...s(E), ...e(c), ...e(h), ...e(B), T, n, ...e(d), ...l(i), S, n, ...s(A), ...e(A), ...e(B), n, ...s(k), ...e(g), ...e(d), ...e(B), T, n, ...e(_), ...l(i), S, n, ...s(v), ...e(d), ...s(y), ...x([...e(y), ...e(w), C], [...e(A), ...j(t, 0), ...s(z), ...e(k), ...j(t, 0), ...s(V), ...e(v), ...j(t, 0), ...s(Y), ...e(v), ...j(t, a), ...s(K), ...e(O), ...e(z), ...e(Y), te(t), ee(t), ...s(O), ...e(D), ...e(z), ...e(K), te(t), ee(t), ...s(D), ...e(R), ...e(V), ...e(Y), te(t), ee(t), ...s(R), ...e(E), ...e(V), ...e(K), te(t), ee(t), ...s(E), ...e(A), ...l(a), n, ...s(A), ...e(k), ...l(a), n, ...s(k), ...e(v), ...e(B), n, ...s(v), ...e(y), ...l(1), n, ...s(y)]), ...e(L), ...e(O), ...X(t, 0), ...e(L), ...e(D), ...X(t, a), ...e(P), ...e(R), ...X(t, 0), ...e(P), ...e(E), ...X(t, a), ...e(_), ...l(2), n, ...s(_)]), 2, 64, ...e(_), ...e(b), C, 13, 0, ...e(_), ...s($), ...W(h, $), ...e(h), ...l(1), n, ...s(U), ...W(U, $), 11, ...e(h), ...l(2), n, ...s(h)]), ...x([...e(h), ...e(f), C], [...W(h, p), ...e(h), ...l(1), n, ...s(h)]), ...e(p), ...l(r), n, ...s(p)]), ...e(m), ...l(r), n, ...s(m)]), ...e(d), ...l(r), n, ...s(d)])];
  return fe([[19, 127], [8, t ? 124 : 125]], I);
}
function Te(t, r = 32) {
  const i = t ? 3 : 2, a = t ? 8 : 4, c = t ? 3 : 2, g = t ? 4 : 8, u = 0, o = 1, m = 2, d = 3, p = 4, f = 5, w = 6, b = 7, h = 8, y = 9, _ = 10, B = 11, v = 12, L = 13, P = 14, A = 15, k = 16, N = 17, G = 18, $ = 19, U = 20, O = 21, D = 22, R = 23, E = 24, z = 25, V = 26, Y = 27, K = 28, W = 29, I = 30, Z = 31, Q = 32, re = 33, ie = 34, oe = 35, ge = 36, be = 37, Le = 38, Ae = 39, he = 40, pe = (we, ne, je) => [...e(we), ...Ve(t, 0), ...s(he), ...e(ne), ...e(he), ...e(Le), ...xe(t), ...ve(t), ...s(ne), ...e(je), ...e(he), ...e(Ae), ...xe(t), ...ve(t), ...s(je)], Me = (we, ne) => [...e(f), ...s(v), ...x([...e(v), ...e(h), C], [...e(u), ...e(we), ...e(k), T, n, ...e(v), ...l(i), S, n, ...j(t), ...s(W), ...e(o), ...e(v), ...e(k), T, n, ...e(ne), ...l(i), S, n, ...s(N), ...e(m), ...e(we), ...e(k), T, n, ...e(ne), ...l(i), S, n, ...s(K), ...e(ne), ...s(A), ...x([...e(A), ...e(y), C], [...e(K), ...e(K), ...j(t), ...e(W), ...e(N), ...j(t), te(t), ee(t), ...X(t), ...e(N), ...l(a), n, ...s(N), ...e(K), ...l(a), n, ...s(K), ...e(A), ...l(1), n, ...s(A)]), ...e(v), ...l(1), n, ...s(v)])], Oe = [...me(d), ...e(d), ...l(i), S, ...s(k), ...Ce(m, d, k, N, V, Y, t), ...l(0), ...s(f), ...x([...e(f), ...e(d), C], [...ce(f, r, d), ...s(h), ...l(0), ...s(p), ...x([...e(p), ...e(d), C], [...ce(p, r, d), ...s(b), ...e(b), ...l(4), le, ...s(V), ...l(0), ...s(w), ...x([...e(w), ...e(d), C], [...ce(w, r, d), ...s(y), ...e(y), ...l(g), le, ...s(Y), ...e(p), ...s(_), ...x([...e(_), ...e(V), se], [...e(w), ...s(B), ...x([...e(B), ...e(Y), se], [...e(m), ...e(_), ...e(k), T, n, ...e(B), ...l(i), S, n, ...s(G), ...e(G), ...e(k), n, ...s($), ...e($), ...e(k), n, ...s(U), ...e(U), ...e(k), n, ...s(O), ...e(G), ...q(c, 0), ...s(I), ...e(G), ...q(c, 16), ...s(Z), ...e($), ...q(c, 0), ...s(Q), ...e($), ...q(c, 16), ...s(re), ...e(U), ...q(c, 0), ...s(ie), ...e(U), ...q(c, 16), ...s(oe), ...e(O), ...q(c, 0), ...s(ge), ...e(O), ...q(c, 16), ...s(be), ...e(u), ...e(_), ...e(k), T, n, ...e(f), ...l(i), S, n, ...s(D), ...e(D), ...e(k), n, ...s(R), ...e(R), ...e(k), n, ...s(E), ...e(E), ...e(k), n, ...s(z), ...e(o), ...e(f), ...e(k), T, n, ...e(B), ...l(i), S, n, ...s(N), ...e(f), ...s(v), ...x([...e(v), ...e(h), C], [...e(N), ...q(c, 0), ...s(Le), ...e(N), ...q(c, 16), ...s(Ae), ...pe(D, I, Z), ...pe(R, Q, re), ...pe(E, ie, oe), ...pe(z, ge, be), ...e(D), ...l(a), n, ...s(D), ...e(R), ...l(a), n, ...s(R), ...e(E), ...l(a), n, ...s(E), ...e(z), ...l(a), n, ...s(z), ...e(N), ...e(k), n, ...s(N), ...e(v), ...l(1), n, ...s(v)]), ...e(G), ...e(I), ...H(c, 0), ...e(G), ...e(Z), ...H(c, 16), ...e($), ...e(Q), ...H(c, 0), ...e($), ...e(re), ...H(c, 16), ...e(U), ...e(ie), ...H(c, 0), ...e(U), ...e(oe), ...H(c, 16), ...e(O), ...e(ge), ...H(c, 0), ...e(O), ...e(be), ...H(c, 16), ...e(B), ...l(g), n, ...s(B)]), 2, 64, ...e(B), ...e(y), C, 13, 0, ...e(_), ...s(L), ...e(_), ...l(4), n, ...s(P), ...x([...e(L), ...e(P), C], [...Me(L, B), ...e(L), ...l(1), n, ...s(L)]), 11, ...e(_), ...l(4), n, ...s(_)]), ...x([...e(_), ...e(b), C], [...Me(_, w), ...e(_), ...l(1), n, ...s(_)]), ...e(w), ...l(r), n, ...s(w)]), ...e(p), ...l(r), n, ...s(p)]), ...e(f), ...l(r), n, ...s(f)])];
  return fe([[25, 127], [1, t ? 124 : 125], [11, 123]], Oe);
}
function Qe() {
  const t = [...me(3), ...ke(1.75), ...ae(20), ...s(7), ...e(3), ...l(2), le, ...s(5), ...l(0), ...s(4), ...x([...e(4), ...e(5), se], [...e(4), ...l(3), S, ...s(6), ...e(0), ...e(6), n, ...e(1), ...e(6), n, ...q(3, 0), ...e(7), ...e(2), ...e(6), n, ...q(3, 0), ...xe(!0), ...ve(!0), ...H(3, 0), ...e(4), ...l(2), n, ...s(4)]), ...x([...e(4), ...e(3), C], [...e(4), ...l(3), S, ...s(6), ...e(0), ...e(6), n, ...e(1), ...e(6), n, ...j(!0, 0), ...ke(1.75), ...e(2), ...e(6), n, ...j(!0, 0), te(!0), ee(!0), ...X(!0, 0), ...e(4), ...l(1), n, ...s(4)])];
  return fe([[3, 127], [1, 123]], t);
}
const $e = /* @__PURE__ */ new Map();
function Ne(t = 32) {
  const r = Math.max(4, Math.min(512, Math.trunc(t))), i = $e.get(r);
  if (i) return i;
  const a = [{ name: "gemm_f64_naive_ijk", body: Se(!0) }, { name: "gemm_f64_reordered_ikj", body: Pe(!0) }, { name: "gemm_f64_tiled_b32", body: Ee(!0, r) }, { name: "gemm_f64_simd128", body: Te(!0, r) }, { name: "gemm_f32_naive_ijk", body: Se(!1) }, { name: "gemm_f32_reordered_ikj", body: Pe(!1) }, { name: "gemm_f32_tiled_b32", body: Ee(!1, r) }, { name: "gemm_f32_simd128", body: Te(!1, r) }, { name: "stream_triad_f64", body: Qe() }], c = ue(1, [1, 96, 4, 127, 127, 127, 127, 0]), g = ue(2, [1, ...ye("env"), ...ye("memory"), 2, 0, ...M(1)]), u = ue(3, [...M(a.length), ...a.map(() => 0)]), o = ue(7, [...M(a.length), ...a.flatMap((p, f) => [...ye(p.name), 0, ...M(f)])]), m = ue(10, [...M(a.length), ...a.flatMap((p) => p.body)]), d = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, ...c, ...g, ...u, ...o, ...m]);
  return $e.set(r, d), d;
}
function He(t, r) {
  return `gemm_${t}_${r}`;
}
function De(t, r = 32) {
  const i = Ne(r), a = new WebAssembly.Module(i), c = new WebAssembly.Instance(a, { env: { memory: t } });
  return { bytes: i, exports: c.exports };
}
const Re = `'use strict';
let wasmMemory = null;
let wasmExports = null;
const wasmExportsByTile = new Map();

function ensureCapacity(requiredBytes) {
  const currentBytes = wasmMemory.buffer.byteLength;
  if (requiredBytes <= currentBytes) return;
  const extraPages = Math.ceil((requiredBytes - currentBytes) / 65536);
  wasmMemory.grow(extraPages);
}

function measureStreamBandwidth() {
  const len = 131072; // 1 MiB per array -> 3 MiB triad working set
  const arrayBytes = len * 8;
  ensureCapacity(arrayBytes * 3 + 64);
  const aPtr = 0;
  const bPtr = arrayBytes;
  const cPtr = arrayBytes * 2;
  const bView = new Float64Array(wasmMemory.buffer, bPtr, len);
  const cView = new Float64Array(wasmMemory.buffer, cPtr, len);
  bView.fill(1.25);
  cView.fill(0.5);

  wasmExports.stream_triad_f64(aPtr, bPtr, cPtr, len);
  const samples = [];
  for (let r = 0; r < 5; r++) {
    const t0 = performance.now();
    wasmExports.stream_triad_f64(aPtr, bPtr, cPtr, len);
    samples.push(performance.now() - t0);
  }
  samples.sort((x, y) => x - y);
  const medianMs = Math.max(samples[2], 0.01);
  return (3 * arrayBytes) / (medianMs * 1e6);
}

self.onmessage = (event) => {
  const msg = event.data;
  if (!msg || typeof msg !== 'object') return;

  try {
    if (msg.type === 'init') {
      wasmMemory = new WebAssembly.Memory({ initial: 128 });
      const mod = new WebAssembly.Module(msg.wasmBytes);
      const inst = new WebAssembly.Instance(mod, { env: { memory: wasmMemory } });
      wasmExports = inst.exports;
      wasmExportsByTile.set(msg.tileSize || 32, wasmExports);
      const calibratedBandwidthGBps = msg.calibrateBandwidth ? measureStreamBandwidth() : null;
      self.postMessage({ type: 'ready', id: msg.id, calibratedBandwidthGBps });
      return;
    }

    if (msg.type === 'run') {
      const { id, exportName, precision, n, tileSize, wasmBytes, aBuffer, bBuffer, warmupRuns, timedRuns } = msg;
      const bKey = tileSize || 32;
      if (wasmBytes && !wasmExportsByTile.has(bKey)) {
        const mod = new WebAssembly.Module(wasmBytes);
        const inst = new WebAssembly.Instance(mod, { env: { memory: wasmMemory } });
        wasmExportsByTile.set(bKey, inst.exports);
      }
      const activeExports = wasmExportsByTile.get(bKey) || wasmExports;

      const isF64 = precision === 'f64';
      const elemBytes = isF64 ? 8 : 4;
      const count = n * n;
      const alignedMatBytes = Math.ceil((count * elemBytes) / 16) * 16;
      ensureCapacity(alignedMatBytes * 3 + 64);

      const aPtr = 0;
      const bPtr = alignedMatBytes;
      const cPtr = alignedMatBytes * 2;

      if (isF64) {
        new Float64Array(wasmMemory.buffer, aPtr, count).set(new Float64Array(aBuffer));
        new Float64Array(wasmMemory.buffer, bPtr, count).set(new Float64Array(bBuffer));
      } else {
        new Float32Array(wasmMemory.buffer, aPtr, count).set(new Float32Array(aBuffer));
        new Float32Array(wasmMemory.buffer, bPtr, count).set(new Float32Array(bBuffer));
      }

      const fn = activeExports[exportName];
      if (typeof fn !== 'function') {
        throw new Error('Missing Wasm kernel export: ' + exportName);
      }

      const warmups = Math.max(1, warmupRuns | 0);
      const runs = Math.max(5, timedRuns | 0);
      for (let w = 0; w < warmups; w++) {
        fn(aPtr, bPtr, cPtr, n);
      }

      const samplesMs = [];
      for (let r = 0; r < runs; r++) {
        const t0 = performance.now();
        fn(aPtr, bPtr, cPtr, n);
        samplesMs.push(performance.now() - t0);
      }

      const cOut = isF64
        ? new Float64Array(wasmMemory.buffer, cPtr, count).slice()
        : new Float32Array(wasmMemory.buffer, cPtr, count).slice();

      self.postMessage(
        { type: 'result', id, samplesMs, warmups, cBuffer: cOut.buffer },
        [cOut.buffer],
      );
    }
  } catch (err) {
    self.postMessage({
      type: 'error',
      id: msg.id,
      message: err instanceof Error ? err.message : String(err),
    });
  }
};
`;
class st {
  options;
  wasmBytes;
  worker = null;
  workerLoadedTiles = /* @__PURE__ */ new Set([32]);
  blobUrl = null;
  inlineMemory = null;
  inlineExports = null;
  inlineExportsByTile = /* @__PURE__ */ new Map();
  initPromise = null;
  nextRequestId = 1;
  pending = /* @__PURE__ */ new Map();
  calibratedBwGBps = null;
  disposed = !1;
  constructor(r = {}) {
    this.options = r, this.wasmBytes = Ne();
  }
  get wasmByteLength() {
    return this.wasmBytes.byteLength;
  }
  get calibratedBandwidthGBps() {
    return this.calibratedBwGBps;
  }
  async ready() {
    if (this.disposed) throw new Error("CpuWasmRunner has been disposed");
    return this.initPromise || (this.initPromise = this.initialize()), this.initPromise;
  }
  async initialize() {
    const r = this.options.calibrateBandwidth ?? !0, i = this.trySpawnWorker();
    if (i) try {
      const c = this.nextRequestId++, g = new Promise((m, d) => {
        this.pending.set(c, { resolve: (p) => m(p), reject: d });
      }), u = this.wasmBytes.slice();
      i.postMessage({ type: "init", id: c, wasmBytes: u.buffer, calibrateBandwidth: r }, [u.buffer]);
      const o = await g;
      this.worker = i, this.calibratedBwGBps = o.calibratedBandwidthGBps;
      return;
    } catch {
      i.terminate(), this.revokeBlobUrl();
    }
    this.inlineMemory = new WebAssembly.Memory({ initial: 128 });
    const a = De(this.inlineMemory, 32);
    this.inlineExports = a.exports, this.inlineExportsByTile.set(32, a.exports), r && (this.calibratedBwGBps = this.measureInlineStreamBandwidth());
  }
  trySpawnWorker() {
    if (this.options.workerFactory) {
      const r = this.options.workerFactory(Re);
      return this.attachWorkerListeners(r), r;
    }
    if (typeof globalThis.Worker == "function" && typeof globalThis.Blob == "function" && typeof URL < "u" && typeof URL.createObjectURL == "function") try {
      const r = new Blob([Re], { type: "application/javascript" });
      this.blobUrl = URL.createObjectURL(r);
      const i = new globalThis.Worker(this.blobUrl);
      return this.attachWorkerListeners(i), i;
    } catch {
      return this.revokeBlobUrl(), null;
    }
    return null;
  }
  attachWorkerListeners(r) {
    r.onmessage = (i) => {
      const a = i.data;
      if (!a || typeof a.id != "number") return;
      const c = this.pending.get(a.id);
      c && (this.pending.delete(a.id), a.type === "error" ? c.reject(new Error(a.message)) : c.resolve(a));
    }, r.onerror = (i) => {
      const a = new Error(i.message ?? "Dedicated Wasm Worker error");
      for (const [, c] of this.pending) c.reject(a);
      this.pending.clear();
    };
  }
  ensureInlineCapacity(r) {
    const i = this.inlineMemory, a = i.buffer.byteLength;
    return r > a && i.grow(Math.ceil((r - a) / 65536)), i;
  }
  measureInlineStreamBandwidth() {
    const r = this.ensureInlineCapacity(3145792), i = this.inlineExports, a = 0, c = 1048576, g = 1048576 * 2;
    new Float64Array(r.buffer, c, 131072).fill(1.25), new Float64Array(r.buffer, g, 131072).fill(0.5), i.stream_triad_f64(a, c, g, 131072);
    const u = [];
    for (let m = 0; m < 5; m++) {
      const d = performance.now();
      i.stream_triad_f64(a, c, g, 131072), u.push(performance.now() - d);
    }
    u.sort((m, d) => m - d);
    const o = Math.max(u[2], 0.01);
    return 3 * 1048576 / (o * 1e6);
  }
  async run(r) {
    if (await this.ready(), this.disposed) throw new Error("CpuWasmRunner has been disposed");
    const i = r.tileSize ?? 32, a = Ne(i), c = He(r.precision, r.kernelId), g = Math.max(1, Math.trunc(r.warmupRuns)), u = Math.max(5, Math.trunc(r.timedRuns)), o = r.precision === "f64";
    if (this.worker) {
      const B = this.nextRequestId++, v = o ? r.aF64.slice() : Float32Array.from(r.aF64), L = o ? r.bF64.slice() : Float32Array.from(r.bF64), P = this.workerLoadedTiles.has(i) ? null : a.slice(), A = await new Promise((k, N) => {
        this.pending.set(B, { resolve: ($) => k($), reject: N });
        const G = [v.buffer, L.buffer];
        P && G.push(P.buffer), this.worker.postMessage({ type: "run", id: B, exportName: c, precision: r.precision, n: r.n, tileSize: i, wasmBytes: P ? P.buffer : void 0, aBuffer: v.buffer, bBuffer: L.buffer, warmupRuns: g, timedRuns: u }, G);
      });
      return this.workerLoadedTiles.add(i), { cOutput: o ? new Float64Array(A.cBuffer) : new Float32Array(A.cBuffer), samplesMs: A.samplesMs, warmupRuns: A.warmups, executionContext: "dedicated-worker", wasmByteLength: a.byteLength };
    }
    const m = r.n * r.n, d = Math.ceil(m * (o ? 8 : 4) / 16) * 16, p = this.ensureInlineCapacity(d * 3 + 64), f = 0, w = d, b = d * 2;
    o ? (new Float64Array(p.buffer, f, m).set(r.aF64), new Float64Array(p.buffer, w, m).set(r.bF64)) : (new Float32Array(p.buffer, f, m).set(r.aF64), new Float32Array(p.buffer, w, m).set(r.bF64));
    let h = this.inlineExportsByTile.get(i);
    h || (h = De(p, i).exports, this.inlineExportsByTile.set(i, h));
    const y = h[c];
    for (let B = 0; B < g; B++) y(f, w, b, r.n);
    const _ = [];
    for (let B = 0; B < u; B++) {
      const v = performance.now();
      y(f, w, b, r.n), _.push(performance.now() - v);
    }
    return { cOutput: o ? new Float64Array(p.buffer, b, m).slice() : new Float32Array(p.buffer, b, m).slice(), samplesMs: _, warmupRuns: g, executionContext: "inline-wasm", wasmByteLength: a.byteLength };
  }
  revokeBlobUrl() {
    if (this.blobUrl && typeof URL < "u" && typeof URL.revokeObjectURL == "function") try {
      URL.revokeObjectURL(this.blobUrl);
    } catch {
    }
    this.blobUrl = null;
  }
  dispose() {
    if (this.disposed) return;
    this.disposed = !0, this.worker && (this.worker.terminate(), this.worker = null), this.revokeBlobUrl();
    const r = new Error("CpuWasmRunner disposed");
    for (const [, i] of this.pending) i.reject(r);
    this.pending.clear();
  }
}
const Xe = { f64: 1e-12, f32: 1e-5 };
function ot(t) {
  const r = t * t, i = new Float64Array(r), a = new Float64Array(r);
  for (let c = 0; c < t; c++) {
    const g = c * t;
    for (let u = 0; u < t; u++) {
      const o = g + u;
      i[o] = Math.sin((c + 1) * 0.6180339887498949 + (u + 1) * 0.4142135623730951), a[o] = Math.cos((c + 1) * 0.7320508075688772 - (u + 1) * 0.31622776601683794);
    }
  }
  return { a: i, b: a };
}
function nt(t, r, i) {
  const a = new Float64Array(i * i);
  for (let c = 0; c < i; c++) {
    const g = c * i;
    for (let u = 0; u < i; u++) {
      const o = t[g + u], m = u * i;
      for (let d = 0; d < i; d++) a[g + d] = a[g + d] + o * r[m + d];
    }
  }
  return a;
}
function ct(t, r, i) {
  const a = Xe[i], c = r.length;
  let g = 0, u = 0, o = 0, m = 0;
  for (let w = 0; w < c; w++) {
    const b = t[w], h = r[w];
    if (!Number.isFinite(b)) {
      m++;
      continue;
    }
    const y = b - h, _ = Math.abs(y);
    _ > o && (o = _), g += y * y, u += h * h;
  }
  const d = Math.sqrt(g), p = Math.sqrt(u), f = m > 0 ? Number.POSITIVE_INFINITY : p > 0 ? d / p : d;
  return { precision: i, frobeniusRelError: f, threshold: a, maxAbsError: o, referenceFrobeniusNorm: p, diffFrobeniusNorm: d, nonFiniteCount: m, passed: m === 0 && f < a };
}
function lt(t, r, i) {
  if (t.length === 0) throw new Error("computeTimingStats requires at least 1 timed sample");
  const a = [...t].sort((b, h) => b - h), c = Math.floor(a.length / 2), g = a.length % 2 === 1 ? a[c] : 0.5 * (a[c - 1] + a[c]);
  let u = 0;
  for (const b of t) u += b;
  const o = u / t.length;
  let m = 0;
  for (const b of t) {
    const h = b - o;
    m += h * h;
  }
  const d = t.length > 1 ? Math.sqrt(m / (t.length - 1)) : 0, p = 2 * r * r * r, f = Math.max(g, 1e-6), w = p / (f * 1e6);
  return { warmupRuns: i, timedRuns: t.length, samplesMs: [...t], medianMs: g, meanMs: o, stdDevMs: d, minMs: a[0], maxMs: a[a.length - 1], flops: p, gflops: w };
}
function Ze(t) {
  const r = t.replace(/\/\/[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, ""), i = /\bvar\s*<\s*workgroup\s*>/.test(r);
  let a = 16;
  const c = r.match(/\bconst\s+TILE(?:_SIZE)?\s*(?::\s*u32\s*)?=\s*(\d+)u?\b/i), g = r.match(/@workgroup_size\(\s*(\d+)u?(?:\s*,\s*(\d+)u?)?/);
  c?.[1] ? a = Math.max(1, Number.parseInt(c[1], 10)) : g?.[1] && (a = Math.max(1, Number.parseInt(g[1], 10)));
  let u = 1;
  const o = r.match(/\bconst\s+(?:COARSE|WPT|REG_TILE)\s*(?::\s*u32\s*)?=\s*(\d+)u?\b/i);
  return o?.[1] && (u = Math.max(1, Number.parseInt(o[1], 10))), { usesWorkgroupShared: i, detectedTileSize: a, threadCoarsening: u };
}
const de = 49152;
function ut(t, r, i, a) {
  const c = typeof a == "string" ? { wgslSource: a } : a ?? {}, g = c.wgslSource, u = Math.max(4, Math.trunc(c.tileSize ?? 32)), o = r === "f64" ? 8 : 4, m = i * i * o, d = 3 * m, p = 2 * i * i * i;
  switch (t) {
    case "naive_ijk": {
      const f = (i * i * i + 2 * i * i) * o;
      return { effectiveBytes: f, arithmeticIntensity: p / f, layout: { kernelId: t, backend: "wasm-cpu", precision: r, n: i, elementBytes: o, singleMatrixBytes: m, totalFootprintBytes: d, loopOrder: "i → j → k (dot-product)", strideA: `stride-1 (${o} B contiguous)`, strideB: `stride-N (${i * o} B jump / iter)`, strideC: "register scalar → 1 store / N iters", tileShape: "None (unblocked)", vectorLanes: 1, tileWorkingSetBytes: (i + 1) * o * i, localityPattern: "strided-cache-thrash", notes: [`Inner k-loop jumps ${i * o} B per step across rows of B, wasting ${Math.max(0, 64 - o)} B of every 64 B cache line.`, "Single scalar accumulator creates a loop-carried FP add dependency chain."] } };
    }
    case "reordered_ikj": {
      const f = (0.25 * i * i * i + 2 * i * i) * o;
      return { effectiveBytes: f, arithmeticIntensity: p / f, layout: { kernelId: t, backend: "wasm-cpu", precision: r, n: i, elementBytes: o, singleMatrixBytes: m, totalFootprintBytes: d, loopOrder: "i → k → j (SAXPY row-broadcast)", strideA: "invariant scalar hoisted out of j-loop", strideB: `stride-1 (${o} B contiguous)`, strideC: `stride-1 (${o} B load+store)`, tileShape: `1 × ${i} row strip`, vectorLanes: 1, tileWorkingSetBytes: 2 * i * o, localityPattern: "unit-stride-stream", notes: [`Unit-stride streaming on B and C utilizes 100% of every 64 B cache line (${64 / o} ${r} elements/line).`, `Row C[i, 0..N) (${i * o} B) stays hot in L1d, but B (${J(m)}) still streams per i-row.`] } };
    }
    case "tiled_b32": {
      const f = Math.min(u, i), w = 3 * f * f * o, b = w > de, h = b ? Math.max(4, f * (de / w) * 0.55) : f, y = (2 * i * i * i / h + 2 * i * i) * o;
      return { effectiveBytes: y, arithmeticIntensity: p / y, layout: { kernelId: t, backend: "wasm-cpu", precision: r, n: i, elementBytes: o, singleMatrixBytes: m, totalFootprintBytes: d, loopOrder: `kk → ii → jj → 2×2 reg (B=${u})`, strideA: `${f}×${f} tile (2-row scalar broadcast)`, strideB: `stride-1 within ${f}-col tile (${f * o} B)`, strideC: "2×2 scalar accumulators (stored once / k-tile)", tileShape: `${f} × ${f} ${b ? "L2-spilling" : "L1"} block`, vectorLanes: 1, tileWorkingSetBytes: w, localityPattern: b ? "l1-spill-to-l2" : "l1-tiled-block", notes: b ? [`Three ${f}×${f} tiles require ${J(w)}, exceeding 48 KiB L1d — capacity misses spill to L2!`, "Shrink Tile B to 32 or 16 so all three tiles stay resident inside L1d cache."] : [`Three ${f}×${f} tiles occupy ${J(w)} — fitting inside a 32–48 KiB L1d cache.`, `Each tile element is reused ${f}× before eviction, lifting operational intensity to ${(p / y).toFixed(2)} FLOP/B.`] } };
    }
    case "simd128": {
      const f = r === "f64" ? 2 : 4, w = f * 2, b = Math.min(u, i), h = 3 * b * b * o, y = h > de, _ = y ? Math.max(8, b * (de / h) * 1.1) : Math.min(i, b * 2), B = Math.max(4 * m, (2 * i * i * i / _ + 2 * i * i) * o);
      return { effectiveBytes: B, arithmeticIntensity: p / B, layout: { kernelId: t, backend: "wasm-cpu", precision: r, n: i, elementBytes: o, singleMatrixBytes: m, totalFootprintBytes: d, loopOrder: `Tile ${u}×${u} + 4×${w} wasm_simd128`, strideA: `v128.load${r === "f64" ? "64" : "32"}_splat × 4 rows`, strideB: `2 × v128.load (${w} ${r} lanes / k)`, strideC: "8 × v128 register accumulators (stored once / k-tile)", tileShape: `${b}×${b} ${y ? "(L1 spill)" : "L1"} + 4×${w} v128 regs`, vectorLanes: f, tileWorkingSetBytes: h, localityPattern: y ? "l1-spill-to-l2" : "l1-tiled-simd128", notes: y ? [`Three ${b}×${b} tiles occupy ${J(h)}, overflowing 48 KiB L1d and throttling vector FMA feed from L2!`, `8×128-bit register accumulators still hide FMA latency, but B=32 (${J(3072 * o)}) keeps tiles hot in L1d.`] : [`Holds 8×128-bit SIMD accumulators (${4 * w} ${r} values) in registers across k, cutting C memory stores by ${b}×.`, `8 independent ${r === "f64" ? "f64x2" : "f32x4"} mul+add ops per k hide FMA pipeline latency and cross into the SIMD compute zone.`] } };
    }
    case "wgsl_naive":
    case "wgsl_workgroup_tiled":
    case "wgsl_coarsened_4x4": {
      const f = g ? Ze(g) : { usesWorkgroupShared: t !== "wgsl_naive", detectedTileSize: 16, threadCoarsening: t === "wgsl_coarsened_4x4" ? 4 : 1 };
      if (!f.usesWorkgroupShared) {
        const B = (2 * i * i * i + i * i) * o;
        return { effectiveBytes: B, arithmeticIntensity: p / B, layout: { kernelId: t, backend: "webgpu", precision: r, n: i, elementBytes: o, singleMatrixBytes: m, totalFootprintBytes: d, loopOrder: "2D global (row, col) → k loop", strideA: "global storage broadcast (4 B along k)", strideB: `coalesced across local_id.x (${i * 4} B along k)`, strideC: "1 global storage write / thread", tileShape: `${f.detectedTileSize}×${f.detectedTileSize} threads (no shared mem)`, vectorLanes: 32, tileWorkingSetBytes: 0, localityPattern: "global-vram-naive", notes: [`Every thread fetches A and B directly from global storage buffers across all ${i} k-steps (I ≈ ${(p / B).toFixed(2)} FLOP/B).`, `Add var<workgroup> shared tiles + workgroupBarrier() to cut global VRAM reads by ${f.detectedTileSize}×.`] } };
      }
      const w = Math.max(1, f.threadCoarsening), b = f.detectedTileSize * w, h = Math.min(i, b), y = (2 * i * i * i / h + 2 * i * i) * o, _ = 2 * b * f.detectedTileSize * o;
      return { effectiveBytes: y, arithmeticIntensity: p / y, layout: { kernelId: t, backend: "webgpu", precision: r, n: i, elementBytes: o, singleMatrixBytes: m, totalFootprintBytes: d, loopOrder: w > 1 ? `${b}×${b} workgroup + ${w}×${w} vec4<f32> reg tile` : `workgroup tile (T=${f.detectedTileSize}) + workgroupBarrier()`, strideA: `coalesced load → var<workgroup> tileA[${b * f.detectedTileSize}]`, strideB: `coalesced load → var<workgroup> tileB[${f.detectedTileSize * b}]`, strideC: w > 1 ? `${w} × vec4<f32> VGPR accumulators → ${w * w} writes/thread` : "private f32 register → 1 coalesced write", tileShape: w > 1 ? `${b}×${b} SRAM + ${w}×${w} VGPR` : `${f.detectedTileSize} × ${f.detectedTileSize} var<workgroup>`, vectorLanes: 32, tileWorkingSetBytes: _, localityPattern: w > 1 ? "workgroup-coarsened-4x4" : "workgroup-shared-tile", notes: w > 1 ? [`Stages ${J(_)} in var<workgroup> SRAM while each thread computes ${w * w} outputs in vec4<f32> registers.`, `Cuts shared-SRAM reads ${w}× and global VRAM reads ${h}× (I = ${(p / y).toFixed(2)} FLOP/B).`] : [`Uses ${J(_)} of on-chip var<workgroup> shared memory per workgroup.`, `Cooperative tile loads reuse every global f32 ${h}× before eviction (I = ${(p / y).toFixed(2)} FLOP/B).`] } };
    }
  }
}
function dt(t) {
  const r = t.precision === "f32" ? 2 : 1, i = t.overrides?.peakBandwidthGBps ?? t.calibratedBandwidthGBps ?? 28, a = Math.max(4, i), c = 9 * r, g = 28 * r, u = t.overrides?.cpuSimdPeakGflops ?? Math.max(g, (t.observedSimdGflops ?? 0) * 1.18), o = t.overrides?.cpuScalarPeakGflops ?? Math.min(u * 0.45, Math.max(c, u / (2.2 * r))), m = t.overrides?.webgpuComputePeakGflops ?? Math.max(320, (t.observedWebGpuGflops ?? 0) * 1.25), d = t.backend === "webgpu" ? m : u;
  return { peakBandwidthGBps: a, cpuScalarPeakGflops: o, cpuSimdPeakGflops: u, webgpuComputePeakGflops: m, activeComputePeakGflops: d, ridgePointFlopsPerByte: d / a, calibratedFromHardware: t.calibratedBandwidthGBps !== null };
}
function mt(t) {
  const r = t.ceilings.peakBandwidthGBps * t.arithmeticIntensity, i = t.ceilings.activeComputePeakGflops, a = Math.min(r, i), c = t.arithmeticIntensity < t.ceilings.ridgePointFlopsPerByte ? "memory-bound" : "compute-bound", g = a > 0 ? Math.min(100, t.gflops / a * 100) : 0;
  return { runId: t.runId, kernelId: t.kernelId, label: t.label, backend: t.backend, precision: t.precision, n: t.n, arithmeticIntensity: t.arithmeticIntensity, effectiveBytes: t.effectiveBytes, flops: t.flops, gflops: t.gflops, roofBoundGflops: a, pctOfRoof: g, regime: c, passedAccuracy: t.passedAccuracy, isLatest: t.isLatest };
}
function J(t) {
  return t < 1024 ? `${t} B` : t < 1024 * 1024 ? `${(t / 1024).toFixed(1)} KiB` : `${(t / (1024 * 1024)).toFixed(2)} MiB`;
}
const Fe = `// WebGPU Track · Step 1: Naive Global-Memory GEMM (FP32)
// Live-editable! Click "Run Kernel" (or Ctrl/Cmd+Enter) to recompile in milliseconds.
struct Dims {
  n: u32,
  _pad0: u32,
  _pad1: u32,
  _pad2: u32,
};

@group(0) @binding(0) var<uniform> dims: Dims;
@group(0) @binding(1) var<storage, read> a: array<f32>;
@group(0) @binding(2) var<storage, read> b: array<f32>;
@group(0) @binding(3) var<storage, read_write> c: array<f32>;

@compute @workgroup_size(16, 16, 1)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let row = gid.y;
  let col = gid.x;
  let n = dims.n;
  if (row >= n || col >= n) {
    return;
  }

  var acc: f32 = 0.0;
  for (var k: u32 = 0u; k < n; k = k + 1u) {
    acc = acc + a[row * n + k] * b[k * n + col];
  }
  c[row * n + col] = acc;
}
`, Ge = `// WebGPU Track · Step 2: 16×16 Shared-Memory Tiled GEMM (var<workgroup>)
// Each 16×16 workgroup stages A & B tiles in on-chip SRAM, cutting VRAM reads 16×!
struct Dims {
  n: u32,
  _pad0: u32,
  _pad1: u32,
  _pad2: u32,
};

const TILE: u32 = 16u;

@group(0) @binding(0) var<uniform> dims: Dims;
@group(0) @binding(1) var<storage, read> a: array<f32>;
@group(0) @binding(2) var<storage, read> b: array<f32>;
@group(0) @binding(3) var<storage, read_write> c: array<f32>;

var<workgroup> tileA: array<f32, 256>;
var<workgroup> tileB: array<f32, 256>;

@compute @workgroup_size(16, 16, 1)
fn main(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let row = gid.y;
  let col = gid.x;
  let localRow = lid.y;
  let localCol = lid.x;
  let n = dims.n;

  var acc: f32 = 0.0;
  let numTiles = (n + TILE - 1u) / TILE;

  for (var t: u32 = 0u; t < numTiles; t = t + 1u) {
    let aCol = t * TILE + localCol;
    let bRow = t * TILE + localRow;

    if (row < n && aCol < n) {
      tileA[localRow * TILE + localCol] = a[row * n + aCol];
    } else {
      tileA[localRow * TILE + localCol] = 0.0;
    }

    if (bRow < n && col < n) {
      tileB[localRow * TILE + localCol] = b[bRow * n + col];
    } else {
      tileB[localRow * TILE + localCol] = 0.0;
    }

    workgroupBarrier();

    for (var k: u32 = 0u; k < TILE; k = k + 1u) {
      acc = acc + tileA[localRow * TILE + k] * tileB[k * TILE + localCol];
    }

    workgroupBarrier();
  }

  if (row < n && col < n) {
    c[row * n + col] = acc;
  }
}
`, We = `// WebGPU Track · Step 3: 64×64 Workgroup + 4×4 Register-Coarsened GEMM (vec4<f32>)
// 16×16 threads stage 64×16 (tileA) & 16×64 (tileB) in var<workgroup> SRAM while each
// thread accumulates a 4×4 block in VGPR vec4<f32> registers — 64× fewer VRAM reads!
struct Dims {
  n: u32,
  _pad0: u32,
  _pad1: u32,
  _pad2: u32,
};

const TILE: u32 = 16u;
const WPT: u32 = 4u;
const BLOCK: u32 = 64u; // TILE * WPT

@group(0) @binding(0) var<uniform> dims: Dims;
@group(0) @binding(1) var<storage, read> a: array<f32>;
@group(0) @binding(2) var<storage, read> b: array<f32>;
@group(0) @binding(3) var<storage, read_write> c: array<f32>;

var<workgroup> tileA: array<f32, 1024>; // 64 rows × 16 cols (4 KiB)
var<workgroup> tileB: array<f32, 1024>; // 16 rows × 64 cols (4 KiB)

@compute @workgroup_size(16, 16, 1)
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let n = dims.n;
  let localRow = lid.y;
  let localCol = lid.x;
  let tid = localRow * TILE + localCol;
  let baseRow = wid.y * BLOCK + localRow * WPT;
  let baseCol = wid.x * BLOCK + localCol * WPT;

  var acc0 = vec4<f32>(0.0);
  var acc1 = vec4<f32>(0.0);
  var acc2 = vec4<f32>(0.0);
  var acc3 = vec4<f32>(0.0);

  let numTiles = (n + TILE - 1u) / TILE;

  for (var t: u32 = 0u; t < numTiles; t = t + 1u) {
    for (var ld: u32 = 0u; ld < 4u; ld = ld + 1u) {
      let flat = tid * 4u + ld;
      let gARow = wid.y * BLOCK + (flat / TILE);
      let gACol = t * TILE + (flat % TILE);
      if (gARow < n && gACol < n) {
        tileA[flat] = a[gARow * n + gACol];
      } else {
        tileA[flat] = 0.0;
      }

      let gBRow = t * TILE + (flat / BLOCK);
      let gBCol = wid.x * BLOCK + (flat % BLOCK);
      if (gBRow < n && gBCol < n) {
        tileB[flat] = b[gBRow * n + gBCol];
      } else {
        tileB[flat] = 0.0;
      }
    }

    workgroupBarrier();

    for (var k: u32 = 0u; k < TILE; k = k + 1u) {
      let bBase = k * BLOCK + localCol * WPT;
      let bVec = vec4<f32>(
        tileB[bBase + 0u],
        tileB[bBase + 1u],
        tileB[bBase + 2u],
        tileB[bBase + 3u],
      );
      acc0 = acc0 + tileA[(localRow * WPT + 0u) * TILE + k] * bVec;
      acc1 = acc1 + tileA[(localRow * WPT + 1u) * TILE + k] * bVec;
      acc2 = acc2 + tileA[(localRow * WPT + 2u) * TILE + k] * bVec;
      acc3 = acc3 + tileA[(localRow * WPT + 3u) * TILE + k] * bVec;
    }

    workgroupBarrier();
  }

  for (var cOff: u32 = 0u; cOff < WPT; cOff = cOff + 1u) {
    let outCol = baseCol + cOff;
    if (outCol < n) {
      if (baseRow + 0u < n) { c[(baseRow + 0u) * n + outCol] = acc0[cOff]; }
      if (baseRow + 1u < n) { c[(baseRow + 1u) * n + outCol] = acc1[cOff]; }
      if (baseRow + 2u < n) { c[(baseRow + 2u) * n + outCol] = acc2[cOff]; }
      if (baseRow + 3u < n) { c[(baseRow + 3u) * n + outCol] = acc3[cOff]; }
    }
  }
}
`, ft = { wgsl_naive: Fe, wgsl_workgroup_tiled: Ge, wgsl_coarsened_4x4: We }, Je = `// Freestanding wasm32 · Step 1: Naive i-j-k Dot-Product GEMM
// Inner k-loop jumps N elements per step in B[k * N + j] → L1d cache thrashing.
void gemm_naive_ijk(const scalar_t* restrict A,
                    const scalar_t* restrict B,
                    scalar_t* restrict C, int N) {
  for (int i = 0; i < N; i++) {
    for (int j = 0; j < N; j++) {
      scalar_t sum = 0;
      for (int k = 0; k < N; k++) {
        sum += A[i * N + k] * B[k * N + j]; // B strides by N * sizeof(scalar_t)!
      }
      C[i * N + j] = sum;
    }
  }
}`, et = `// Freestanding wasm32 · Step 2: Loop-Reordered i-k-j SAXPY GEMM
// Hoists A[i, k] into a register and streams B[k, 0..N) & C[i, 0..N) at unit stride.
void gemm_reordered_ikj(const scalar_t* restrict A,
                        const scalar_t* restrict B,
                        scalar_t* restrict C, int N) {
  zero_f(C, N * N);
  for (int i = 0; i < N; i++) {
    for (int k = 0; k < N; k++) {
      const scalar_t aik = A[i * N + k];
      for (int j = 0; j < N; j++) {
        C[i * N + j] += aik * B[k * N + j]; // 100% 64B cache-line utilization
      }
    }
  }
}`, tt = `// Freestanding wasm32 · Step 3: L1 Cache-Blocked 32×32 + 2×2 Scalar Register Tile
// 3 tiles × 32² × 8B = 24 KiB fits inside L1d cache; 2×2 scalar regs cut C stores 32×.
void gemm_tiled_b32(const scalar_t* restrict A,
                    const scalar_t* restrict B,
                    scalar_t* restrict C, int N) {
  zero_f(C, N * N);
  for (int kk = 0; kk < N; kk += 32)
    for (int ii = 0; ii < N; ii += 32)
      for (int jj = 0; jj < N; jj += 32)
        for (int i = ii; i + 1 < min(ii + 32, N); i += 2)
          for (int j = jj; j + 1 < min(jj + 32, N); j += 2) {
            scalar_t c00 = C[i*N+j], c01 = C[i*N+j+1];
            scalar_t c10 = C[(i+1)*N+j], c11 = C[(i+1)*N+j+1];
            for (int k = kk; k < min(kk + 32, N); k++) {
              scalar_t a0 = A[i*N+k], a1 = A[(i+1)*N+k];
              scalar_t b0 = B[k*N+j], b1 = B[k*N+j+1];
              c00 += a0 * b0; c01 += a0 * b1;
              c10 += a1 * b0; c11 += a1 * b1;
            }
            C[i*N+j] = c00; C[i*N+j+1] = c01;
            C[(i+1)*N+j] = c10; C[(i+1)*N+j+1] = c11;
          } // (+ exact edge cleanup for odd N)
}`, rt = `// Freestanding wasm32 + simd128 · Step 4: L1 32×32 + 4×(2·v128) Micro-Kernel
// 8 × 128-bit vector accumulators (f64x2 / f32x4) saturate dual FMA pipelines!
#include <wasm_simd128.h>

void gemm_simd128(const scalar_t* restrict A,
                  const scalar_t* restrict B,
                  scalar_t* restrict C, int N) {
  zero_v128(C, N * N);
  for (int kk = 0; kk < N; kk += 32)
    for (int ii = 0; ii < N; ii += 32)
      for (int jj = 0; jj < N; jj += 32)
        for (int i = ii; i + 3 < min(ii + 32, N); i += 4)
          for (int j = jj; j + 2*LANES <= min(jj + 32, N); j += 2*LANES) {
            v128_t c00 = wasm_v128_load(&C[(i+0)*N + j]), c01 = wasm_v128_load(&C[(i+0)*N + j + LANES]);
            v128_t c10 = wasm_v128_load(&C[(i+1)*N + j]), c11 = wasm_v128_load(&C[(i+1)*N + j + LANES]);
            v128_t c20 = wasm_v128_load(&C[(i+2)*N + j]), c21 = wasm_v128_load(&C[(i+2)*N + j + LANES]);
            v128_t c30 = wasm_v128_load(&C[(i+3)*N + j]), c31 = wasm_v128_load(&C[(i+3)*N + j + LANES]);
            for (int k = kk; k < min(kk + 32, N); k++) {
              v128_t b0 = wasm_v128_load(&B[k*N + j]);
              v128_t b1 = wasm_v128_load(&B[k*N + j + LANES]);
              v128_t a0 = wasm_v128_load_splat(&A[(i+0)*N + k]);
              v128_t a1 = wasm_v128_load_splat(&A[(i+1)*N + k]);
              v128_t a2 = wasm_v128_load_splat(&A[(i+2)*N + k]);
              v128_t a3 = wasm_v128_load_splat(&A[(i+3)*N + k]);
              c00 = vec_add(c00, vec_mul(a0, b0)); c01 = vec_add(c01, vec_mul(a0, b1));
              c10 = vec_add(c10, vec_mul(a1, b0)); c11 = vec_add(c11, vec_mul(a1, b1));
              c20 = vec_add(c20, vec_mul(a2, b0)); c21 = vec_add(c21, vec_mul(a2, b1));
              c30 = vec_add(c30, vec_mul(a3, b0)); c31 = vec_add(c31, vec_mul(a3, b1));
            }
            wasm_v128_store(&C[(i+0)*N + j], c00); wasm_v128_store(&C[(i+0)*N + j + LANES], c01);
            wasm_v128_store(&C[(i+1)*N + j], c10); wasm_v128_store(&C[(i+1)*N + j + LANES], c11);
            wasm_v128_store(&C[(i+2)*N + j], c20); wasm_v128_store(&C[(i+2)*N + j + LANES], c21);
            wasm_v128_store(&C[(i+3)*N + j], c30); wasm_v128_store(&C[(i+3)*N + j + LANES], c31);
          }
}`, pt = [{ id: "naive_ijk", backend: "wasm-cpu", title: "1. Naive i-j-k (Cache-Thrashing)", shortLabel: "naive_ijk", stepNumber: 1, summary: "Classic textbook triple loop. Stride-N column walks on B thrash L1d/L2 cache lines.", optimizationHint: "Switch to reordered_ikj to eliminate stride-N jumps in B.", supportedPrecisions: ["f64", "f32"], sourceLanguage: "c-wasm-simd128", sourceCode: Je, editable: !1 }, { id: "reordered_ikj", backend: "wasm-cpu", title: "2. Loop-Reordered i-k-j (Unit-Stride)", shortLabel: "reordered_ikj", stepNumber: 2, summary: "Hoists A[i,k] and streams B & C contiguously across 64 B cache lines.", optimizationHint: "Tile into 32×32 blocks so A, B, and C stay hot inside L1d cache.", supportedPrecisions: ["f64", "f32"], sourceLanguage: "c-wasm-simd128", sourceCode: et, editable: !1 }, { id: "tiled_b32", backend: "wasm-cpu", title: "3. L1-Tiled 32×32 (Cache + 2×2 Regs)", shortLabel: "tiled_b32", stepNumber: 3, summary: "Blocks 32×32 submatrices (24 KiB FP64 / 12 KiB FP32) inside L1d with 2×2 scalar accumulators.", optimizationHint: "Vectorize inner micro-tile with 128-bit wasm_simd128 (f64x2 / f32x4).", supportedPrecisions: ["f64", "f32"], sourceLanguage: "c-wasm-simd128", sourceCode: tt, editable: !1 }, { id: "simd128", backend: "wasm-cpu", title: "4. Wasm SIMD128 Micro-Kernel (v128)", shortLabel: "simd128", stepNumber: 4, summary: "L1 32×32 tiling + 8 × v128 register accumulators (4×4 FP64 / 4×8 FP32) saturating SIMD FMA.", optimizationHint: "Toggle FP64 → FP32 to double lanes/vector (f64x2 → f32x4), or try WebGPU WGSL!", supportedPrecisions: ["f64", "f32"], sourceLanguage: "c-wasm-simd128", sourceCode: rt, editable: !1 }, { id: "wgsl_naive", backend: "webgpu", title: "GPU 1. WGSL Naive Global VRAM", shortLabel: "wgsl_naive", stepNumber: 5, summary: "2D compute grid where every invocation reads A and B directly from global storage buffers.", optimizationHint: "Stage 16×16 tiles into var<workgroup> shared SRAM with workgroupBarrier().", supportedPrecisions: ["f32"], sourceLanguage: "wgsl", sourceCode: Fe, editable: !0 }, { id: "wgsl_workgroup_tiled", backend: "webgpu", title: "GPU 2. WGSL 16×16 var<workgroup> Tiled", shortLabel: "wgsl_tiled", stepNumber: 6, summary: "Cooperative 16×16 shared-memory tiling cuts global VRAM reads 16× and climbs toward GPU compute roof.", optimizationHint: "Advance to G3. wgsl_4x4 to coarsen each thread to a 4×4 vec4<f32> register tile!", supportedPrecisions: ["f32"], sourceLanguage: "wgsl", sourceCode: Ge, editable: !0 }, { id: "wgsl_coarsened_4x4", backend: "webgpu", title: "GPU 3. WGSL 64×64 + 4×4 Register-Coarsened", shortLabel: "wgsl_4x4", stepNumber: 7, summary: "16×16 threads stage 64×16 & 16×64 tiles in var<workgroup> SRAM while computing 4×4 vec4<f32> outputs/thread.", optimizationHint: "Live-edit WPT / tile math in WGSL and re-run — verified against the FP64 reference!", supportedPrecisions: ["f32"], sourceLanguage: "wgsl", sourceCode: We, editable: !0 }];
function wt(t, r, i) {
  if (t.backend !== "wasm-cpu") return t.sourceCode;
  const a = i === "f64" ? "double" : "float", c = i === "f64" ? 8 : 4, g = i === "f64" ? 2 : 4, u = 3 * r * r * c, o = u <= de ? "fits inside 48 KiB L1d" : "SPILLS 48 KiB L1d → L2 capacity misses!";
  if (t.id === "tiled_b32") return `// Freestanding wasm32 · Step 3: Cache-Blocked ${r}×${r} + 2×2 Scalar Register Tile
// 3 tiles × ${r}² × ${c}B = ${J(u)} (${o})
typedef ${a} scalar_t;
#define TILE_B ${r}

void gemm_tiled(const scalar_t* restrict A,
                const scalar_t* restrict B,
                scalar_t* restrict C, int N) {
  zero_f(C, N * N);
  for (int kk = 0; kk < N; kk += TILE_B)
    for (int ii = 0; ii < N; ii += TILE_B)
      for (int jj = 0; jj < N; jj += TILE_B)
        for (int i = ii; i + 1 < min(ii + TILE_B, N); i += 2)
          for (int j = jj; j + 1 < min(jj + TILE_B, N); j += 2) {
            scalar_t c00 = C[i*N+j], c01 = C[i*N+j+1];
            scalar_t c10 = C[(i+1)*N+j], c11 = C[(i+1)*N+j+1];
            for (int k = kk; k < min(kk + TILE_B, N); k++) {
              scalar_t a0 = A[i*N+k], a1 = A[(i+1)*N+k];
              scalar_t b0 = B[k*N+j], b1 = B[k*N+j+1];
              c00 += a0 * b0; c01 += a0 * b1;
              c10 += a1 * b0; c11 += a1 * b1;
            }
            C[i*N+j] = c00; C[i*N+j+1] = c01;
            C[(i+1)*N+j] = c10; C[(i+1)*N+j+1] = c11;
          } // (+ exact edge cleanup for odd N)
}`;
  if (t.id === "simd128") {
    const m = i === "f64" ? "wasm_v128_load64_splat" : "wasm_v128_load32_splat", d = i === "f64" ? "wasm_f64x2_add" : "wasm_f32x4_add", p = i === "f64" ? "wasm_f64x2_mul" : "wasm_f32x4_mul";
    return `// Freestanding wasm32 + simd128 · Step 4: Tile ${r}×${r} + 4×${g * 2} v128 Micro-Kernel
// 3 tiles = ${J(u)} (${o}) · 8 × v128 (${g * 8} ${i} accumulators)
#include <wasm_simd128.h>
typedef ${a} scalar_t;
#define TILE_B ${r}
#define LANES ${g}

void gemm_simd128(const scalar_t* restrict A,
                  const scalar_t* restrict B,
                  scalar_t* restrict C, int N) {
  zero_v128(C, N * N);
  for (int kk = 0; kk < N; kk += TILE_B)
    for (int ii = 0; ii < N; ii += TILE_B)
      for (int jj = 0; jj < N; jj += TILE_B)
        for (int i = ii; i + 3 < min(ii + TILE_B, N); i += 4)
          for (int j = jj; j + 2*LANES <= min(jj + TILE_B, N); j += 2*LANES) {
            v128_t c00 = wasm_v128_load(&C[(i+0)*N + j]), c01 = wasm_v128_load(&C[(i+0)*N + j + LANES]);
            v128_t c10 = wasm_v128_load(&C[(i+1)*N + j]), c11 = wasm_v128_load(&C[(i+1)*N + j + LANES]);
            v128_t c20 = wasm_v128_load(&C[(i+2)*N + j]), c21 = wasm_v128_load(&C[(i+2)*N + j + LANES]);
            v128_t c30 = wasm_v128_load(&C[(i+3)*N + j]), c31 = wasm_v128_load(&C[(i+3)*N + j + LANES]);
            for (int k = kk; k < min(kk + TILE_B, N); k++) {
              v128_t b0 = wasm_v128_load(&B[k*N + j]);
              v128_t b1 = wasm_v128_load(&B[k*N + j + LANES]);
              v128_t a0 = ${m}(&A[(i+0)*N + k]);
              v128_t a1 = ${m}(&A[(i+1)*N + k]);
              v128_t a2 = ${m}(&A[(i+2)*N + k]);
              v128_t a3 = ${m}(&A[(i+3)*N + k]);
              c00 = ${d}(c00, ${p}(a0, b0)); c01 = ${d}(c01, ${p}(a0, b1));
              c10 = ${d}(c10, ${p}(a1, b0)); c11 = ${d}(c11, ${p}(a1, b1));
              c20 = ${d}(c20, ${p}(a2, b0)); c21 = ${d}(c21, ${p}(a2, b1));
              c30 = ${d}(c30, ${p}(a3, b0)); c31 = ${d}(c31, ${p}(a3, b1));
            }
            wasm_v128_store(&C[(i+0)*N + j], c00); wasm_v128_store(&C[(i+0)*N + j + LANES], c01);
            wasm_v128_store(&C[(i+1)*N + j], c10); wasm_v128_store(&C[(i+1)*N + j + LANES], c11);
            wasm_v128_store(&C[(i+2)*N + j], c20); wasm_v128_store(&C[(i+2)*N + j + LANES], c21);
            wasm_v128_store(&C[(i+3)*N + j], c30); wasm_v128_store(&C[(i+3)*N + j + LANES], c31);
          }
}`;
  }
  return `typedef ${a} scalar_t;

${t.sourceCode}`;
}
const gt = [8, 16, 32, 64, 128], F = { MAP_READ: 1, COPY_SRC: 4, COPY_DST: 8, UNIFORM: 64, STORAGE: 128, QUERY_RESOLVE: 512 }, _e = 1;
class Be extends Error {
  diagnostics;
  constructor(r, i) {
    super(r), this.name = "WgslCompilationError", this.diagnostics = i;
  }
}
function it(t) {
  const r = t.replace(/\/\/[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, ""), i = r.match(/@workgroup_size\(\s*(\d+)u?(?:\s*,\s*(\d+)u?(?:\s*,\s*(\d+)u?)?)?\s*\)/), a = i?.[1] ? Math.max(1, Number.parseInt(i[1], 10)) : 16, c = i?.[2] ? Math.max(1, Number.parseInt(i[2], 10)) : 16, g = i?.[3] ? Math.max(1, Number.parseInt(i[3], 10)) : 1, u = r.match(/\bconst\s+(?:COARSE|WPT|REG_TILE)\s*(?::\s*u32\s*)?=\s*(\d+)u?\b/i), o = u?.[1] ? Math.max(1, Number.parseInt(u[1], 10)) : 1;
  return { entryPoint: r.match(/@compute(?:\s+@workgroup_size\([^)]*\))?\s+fn\s+([A-Za-z_]\w*)/)?.[1] ?? "main", workgroupX: a, workgroupY: c, workgroupZ: g, threadCoarsening: o, effectiveTileX: a * o, effectiveTileY: c * o };
}
function at(t) {
  return t ? [t.description, t.device, t.vendor, t.architecture].filter((r) => !!(r && r.trim()))[0] ?? "WebGPU Adapter" : "WebGPU Adapter";
}
class bt {
  injectedGpu;
  device = null;
  hasTimestampQuery = !1;
  status = { available: !1, adapterLabel: "Probing WebGPU…" };
  probePromise = null;
  disposed = !1;
  constructor(r = {}) {
    this.injectedGpu = r.gpu;
  }
  get supportStatus() {
    return this.status;
  }
  async probe() {
    return this.probePromise || (this.probePromise = this.initDevice()), this.probePromise;
  }
  async initDevice() {
    const r = this.injectedGpu !== void 0 ? this.injectedGpu : globalThis.navigator?.gpu ?? null;
    if (!r || typeof r.requestAdapter != "function") return this.status = { available: !1, adapterLabel: "WebGPU unavailable", reason: "navigator.gpu is not exposed in this browser or headless runtime (CPU Wasm SIMD128 active)." }, this.status;
    try {
      const i = await r.requestAdapter({ powerPreference: "high-performance" });
      if (!i) return this.status = { available: !1, adapterLabel: "No WebGPU adapter", reason: "Browser exposes navigator.gpu, but no compatible GPU adapter was returned." }, this.status;
      let a = i.info;
      if (!a && typeof i.requestAdapterInfo == "function") try {
        a = await i.requestAdapterInfo();
      } catch {
      }
      if (i.features?.has("timestamp-query")) try {
        this.device = await i.requestDevice({ requiredFeatures: ["timestamp-query"] }), this.hasTimestampQuery = !!(this.device.features?.has("timestamp-query") ?? !0) && typeof this.device.createQuerySet == "function";
      } catch {
        this.device = await i.requestDevice(), this.hasTimestampQuery = !1;
      }
      else this.device = await i.requestDevice(), this.hasTimestampQuery = !1;
      return this.status = { available: !0, adapterLabel: at(a), timestampQuery: this.hasTimestampQuery }, this.status;
    } catch (i) {
      return this.status = { available: !1, adapterLabel: "WebGPU initialization failed", reason: i instanceof Error ? i.message : String(i) }, this.status;
    }
  }
  async run(r) {
    const i = await this.probe();
    if (this.disposed) throw new Error("WebGpuRunner has been disposed");
    if (!i.available || !this.device) throw new Error(i.reason ?? "WebGPU is not available on this device");
    const a = this.device, c = it(r.wgslSource), g = performance.now();
    a.pushErrorScope?.("validation");
    const u = a.createShaderModule({ code: r.wgslSource }), o = [];
    if (typeof u.getCompilationInfo == "function") {
      const k = await u.getCompilationInfo();
      for (const N of k.messages) o.push({ severity: N.type, line: N.lineNum, column: N.linePos, message: N.message });
    }
    const m = o.find((k) => k.severity === "error");
    if (m) throw await a.popErrorScope?.(), new Be(`WGSL compile error (line ${m.line}:${m.column}): ${m.message}`, o);
    let d;
    try {
      typeof a.createComputePipelineAsync == "function" ? d = await a.createComputePipelineAsync({ layout: "auto", compute: { module: u, entryPoint: c.entryPoint } }) : d = a.createComputePipeline({ layout: "auto", compute: { module: u, entryPoint: c.entryPoint } });
    } catch (k) {
      await a.popErrorScope?.();
      const N = k instanceof Error ? k.message : String(k);
      throw new Be(N, [...o, { severity: "error", line: 1, column: 1, message: N }]);
    }
    const p = await a.popErrorScope?.();
    if (p) throw new Be(p.message, [...o, { severity: "error", line: 1, column: 1, message: p.message }]);
    const f = performance.now() - g, w = r.n * r.n, b = Math.max(16, w * 4), h = Float32Array.from(r.aF64), y = Float32Array.from(r.bF64), _ = new Uint32Array([r.n, 0, 0, 0]), B = a.createBuffer({ size: 16, usage: F.UNIFORM | F.COPY_DST }), v = a.createBuffer({ size: b, usage: F.STORAGE | F.COPY_DST }), L = a.createBuffer({ size: b, usage: F.STORAGE | F.COPY_DST }), P = a.createBuffer({ size: b, usage: F.STORAGE | F.COPY_SRC | F.COPY_DST }), A = a.createBuffer({ size: b, usage: F.MAP_READ | F.COPY_DST });
    try {
      a.queue.writeBuffer(B, 0, _), a.queue.writeBuffer(v, 0, h), a.queue.writeBuffer(L, 0, y);
      const k = a.createBindGroup({ layout: d.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: B } }, { binding: 1, resource: { buffer: v } }, { binding: 2, resource: { buffer: L } }, { binding: 3, resource: { buffer: P } }] }), N = Math.ceil(r.n / c.effectiveTileX), G = Math.ceil(r.n / c.effectiveTileY), $ = Math.max(1, Math.trunc(r.warmupRuns)), U = Math.max(5, Math.trunc(r.timedRuns)), O = this.hasTimestampQuery && typeof a.createQuerySet == "function";
      let D = null, R = null, E = null;
      O && (D = a.createQuerySet({ type: "timestamp", count: 2 }), R = a.createBuffer({ size: 16, usage: F.QUERY_RESOLVE | F.COPY_SRC }), E = a.createBuffer({ size: 16, usage: F.MAP_READ | F.COPY_DST }));
      try {
        const z = async (W) => {
          const I = a.createCommandEncoder(), Z = W && D !== null && R !== null && E !== null && typeof I.resolveQuerySet == "function", Q = performance.now(), re = Z ? I.beginComputePass({ timestampWrites: { querySet: D, beginningOfPassWriteIndex: 0, endOfPassWriteIndex: 1 } }) : I.beginComputePass();
          if (re.setPipeline(d), re.setBindGroup(0, k), re.dispatchWorkgroups(N, G, 1), re.end(), Z) {
            I.resolveQuerySet(D, 0, 2, R, 0), I.copyBufferToBuffer(R, 0, E, 0, 16), a.queue.submit([I.finish()]), await E.mapAsync(_e);
            const ie = new BigUint64Array(E.getMappedRange(), 0, 2), oe = ie[1] >= ie[0] ? Number(ie[1] - ie[0]) : 0;
            return E.unmap(), oe > 0 ? oe / 1e6 : performance.now() - Q;
          }
          return typeof a.queue.onSubmittedWorkDone == "function" ? (a.queue.submit([I.finish()]), await a.queue.onSubmittedWorkDone()) : (I.copyBufferToBuffer(P, 0, A, 0, 16), a.queue.submit([I.finish()]), await A.mapAsync(_e), A.unmap()), performance.now() - Q;
        };
        for (let W = 0; W < $; W++) await z(!1);
        const V = [];
        for (let W = 0; W < U; W++) V.push(await z(!0));
        const Y = a.createCommandEncoder();
        Y.copyBufferToBuffer(P, 0, A, 0, w * 4), a.queue.submit([Y.finish()]), await A.mapAsync(_e);
        const K = new Float32Array(A.getMappedRange(), 0, w).slice();
        return A.unmap(), { cOutput: K, samplesMs: V, warmupRuns: $, shaderCompileMs: f, timingSource: O ? "gpu-timestamp-query" : "gpu-queue-fence", diagnostics: o };
      } finally {
        D?.destroy(), R?.destroy(), E?.destroy();
      }
    } finally {
      B.destroy(), v.destroy(), L.destroy(), P.destroy(), A.destroy();
    }
  }
  dispose() {
    this.disposed || (this.disposed = !0, this.device?.destroy?.(), this.device = null);
  }
}
export {
  Xe as A,
  st as C,
  ft as D,
  F as G,
  pt as K,
  de as L,
  bt as W,
  Be as a,
  mt as b,
  lt as c,
  ut as d,
  ot as e,
  J as f,
  nt as g,
  dt as h,
  gt as i,
  wt as j,
  Re as k,
  _e as l,
  We as m,
  Fe as n,
  Ge as o,
  Ze as p,
  Ne as q,
  He as r,
  De as s,
  it as t,
  ct as v
};
