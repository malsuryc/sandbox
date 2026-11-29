const ht = `
.sb-root {
  --ink: var(--sb-ink, #252b32);
  --muted: var(--sb-muted, #6a727c);
  --line: var(--sb-line, #dce1e6);
  --surface: var(--sb-surface, #ffffff);
  --surface-subtle: var(--sb-surface-subtle, #fafbfc);
  --editor-bg: var(--sb-editor-bg, #fcfcfd);
  --editor-ink: var(--sb-editor-ink, #1e242b);
  --code-bg: var(--sb-code-bg, #eef2f6);
  --blue: var(--sb-blue, #5375bd);
  --blue-bg: var(--sb-blue-bg, #eff4fc);
  --blue-border: var(--sb-blue-border, #cbd8ef);
  --green: var(--sb-green, #3c7a69);
  --green-bg: var(--sb-green-bg, #ebf5f1);
  --green-border: var(--sb-green-border, #bfe0d4);
  --amber: var(--sb-amber, #a86f32);
  --amber-bg: var(--sb-amber-bg, #fcf4e8);
  --amber-border: var(--sb-amber-border, #e7d2b4);
  --coral: var(--sb-coral, #c94c3a);
  --coral-bg: var(--sb-coral-bg, #fceeeb);
  --coral-border: var(--sb-coral-border, #eac8c0);
  --mono: var(--sb-font-mono, 'IBM Plex Mono', ui-monospace, monospace);
  font-family: var(--sb-font-sans, 'IBM Plex Sans', system-ui, -apple-system, sans-serif);
  color: var(--ink);
  background: var(--sb-bg, #f5f6f7);
}

.sb-root[data-theme='dark'] {
  --ink: var(--sb-ink, #e3e8ee);
  --muted: var(--sb-muted, #94a0ad);
  --line: var(--sb-line, #2d3743);
  --surface: var(--sb-surface, #1a2027);
  --surface-subtle: var(--sb-surface-subtle, #141920);
  --editor-bg: var(--sb-editor-bg, #151b22);
  --editor-ink: var(--sb-editor-ink, #e3e8ee);
  --code-bg: var(--sb-code-bg, #232c37);
  --blue: var(--sb-blue, #7aa2f7);
  --blue-bg: var(--sb-blue-bg, #1e2a3d);
  --blue-border: var(--sb-blue-border, #33496b);
  --green: var(--sb-green, #6bc4a6);
  --green-bg: var(--sb-green-bg, #162b25);
  --green-border: var(--sb-green-border, #285245);
  --amber: var(--sb-amber, #e6b465);
  --amber-bg: var(--sb-amber-bg, #2b2316);
  --amber-border: var(--sb-amber-border, #574324);
  --coral: var(--sb-coral, #f08270);
  --coral-bg: var(--sb-coral-bg, #2e1b18);
  --coral-border: var(--sb-coral-border, #5c312b);
  background: var(--sb-bg, #11151a);
}

.sb-root .ka-shell,
.sb-root .ka-shell * {
  box-sizing: border-box;
}

.sb-root .ka-shell {
  display: flex;
  flex-direction: column;
  container-type: inline-size;
  container-name: kernel-arena;
}

.sb-root .ka-shell[data-chrome='standalone'] {
  min-height: calc(100dvh - 36px);
}

.sb-root .ka-shell[data-chrome='embedded'] {
  border: 1px solid var(--line);
  background: var(--surface);
}

.sb-root .ka-topbar {
  min-height: 54px;
  padding: 10px 20px;
  background: var(--surface);
  border-bottom: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.sb-root .ka-brand {
  display: flex;
  align-items: center;
  gap: 9px;
  flex-wrap: wrap;
}

.sb-root .ka-mark {
  width: 10px;
  height: 10px;
  background: var(--blue);
  display: inline-block;
}

.sb-root .ka-title {
  font-size: 15px;
  font-weight: 600;
}

.sb-root .ka-badge {
  font: 11px var(--mono);
  padding: 2px 7px;
  border: 1px solid var(--line);
  background: var(--surface-subtle);
  color: var(--muted);
}

.sb-root .ka-badge[data-tone='good'] {
  color: var(--green);
  background: var(--green-bg);
  border-color: var(--green-border);
}

.sb-root .ka-badge[data-tone='warn'] {
  color: var(--amber);
  background: var(--amber-bg);
  border-color: var(--amber-border);
}

.sb-root .ka-badge[data-tone='bad'] {
  color: var(--coral);
  background: var(--coral-bg);
  border-color: var(--coral-border);
}

.sb-root .ka-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.sb-root .ka-btn {
  cursor: pointer;
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink);
  padding: 6px 11px;
  font: 12px var(--mono);
}

.sb-root .ka-btn:hover:not(:disabled) {
  background: var(--surface-subtle);
  border-color: var(--muted);
}

.sb-root .ka-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.sb-root .ka-btn-primary {
  background: var(--blue);
  border-color: var(--blue);
  color: #fff;
  font-weight: 500;
}

.sb-root .ka-btn-primary:hover:not(:disabled) {
  background: #4263a8;
  border-color: #4263a8;
}

.sb-root .ka-brief {
  padding: 14px 20px;
  background: var(--surface-subtle);
  border-bottom: 1px solid var(--line);
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}

.sb-root .ka-eyebrow {
  font: 11px var(--mono);
  text-transform: uppercase;
  color: var(--blue);
  margin: 0 0 4px;
}

.sb-root .ka-brief-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 6px;
}

.sb-root .ka-objective {
  font-size: 13px;
  line-height: 1.5;
  color: var(--ink);
  margin: 0 0 10px;
}

.sb-root .ka-hints {
  font-size: 12.5px;
  border: 1px solid var(--line);
  background: var(--surface);
  padding: 7px 11px;
}

.sb-root .ka-hints summary {
  cursor: pointer;
  font-weight: 500;
  color: var(--muted);
}

.sb-root .ka-hints ol {
  margin: 8px 0 2px;
  padding-left: 18px;
  display: grid;
  gap: 6px;
  line-height: 1.45;
}

.sb-root .ka-hints code,
.sb-root .ka-checkpoints code {
  font: 11.5px var(--mono);
  background: var(--code-bg);
  padding: 1px 4px;
}

.sb-root .ka-checkpoints {
  list-style: none;
  margin: 0;
  padding: 10px 12px;
  background: var(--surface);
  border: 1px solid var(--line);
  display: grid;
  gap: 8px;
}

.sb-root .ka-checkpoint {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 12.5px;
  line-height: 1.35;
}

.sb-root .ka-check-icon {
  font: 12px var(--mono);
  width: 18px;
  height: 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--line);
  color: var(--muted);
  flex-shrink: 0;
  margin-top: 1px;
}

.sb-root .ka-checkpoint[data-passed='true'] .ka-check-icon {
  background: var(--green-bg);
  border-color: var(--green-border);
  color: var(--green);
  font-weight: 600;
}

.sb-root .ka-checkpoint small {
  display: block;
  color: var(--muted);
  font-size: 11.5px;
  margin-top: 2px;
}

.sb-root .ka-complete-banner {
  margin-top: 8px;
  padding: 9px 12px;
  background: var(--green-bg);
  border: 1px solid var(--green-border);
  color: var(--green);
  font-size: 12.5px;
  font-weight: 500;
}

.sb-root .ka-controls {
  padding: 10px 20px;
  background: var(--surface-subtle);
  border-bottom: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}

.sb-root .ka-stepper {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.sb-root .ka-group-label {
  font: 10.5px var(--mono);
  text-transform: uppercase;
  color: var(--muted);
  margin-right: 2px;
}

.sb-root .ka-preset-btn {
  cursor: pointer;
  font: 11.5px var(--mono);
  padding: 5px 9px;
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink);
}

.sb-root .ka-preset-btn[aria-pressed='true'] {
  background: var(--blue-bg);
  border-color: var(--blue);
  color: var(--blue);
  font-weight: 600;
}

.sb-root .ka-preset-btn[data-backend='webgpu'][aria-pressed='true'] {
  background: var(--green-bg);
  border-color: var(--green);
  color: var(--green);
}

.sb-root .ka-knobs {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.sb-root .ka-seg {
  display: inline-flex;
  border: 1px solid var(--line);
  background: var(--surface);
}

.sb-root .ka-seg-btn {
  cursor: pointer;
  border: 0;
  border-right: 1px solid var(--line);
  background: transparent;
  color: var(--muted);
  padding: 4px 8px;
  font: 11px var(--mono);
}

.sb-root .ka-seg-btn:last-child {
  border-right: 0;
}

.sb-root .ka-seg-btn[aria-pressed='true'] {
  background: var(--blue-bg);
  color: var(--blue);
  font-weight: 600;
}

.sb-root .ka-seg-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.sb-root .ka-grid {
  display: grid;
  grid-template-columns: minmax(320px, 1.02fr) minmax(380px, 1.38fr);
  min-height: 580px;
  background: var(--surface);
}

.sb-root .ka-left {
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--line);
  min-width: 0;
}

.sb-root .ka-right {
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: var(--surface-subtle);
}

.sb-root .ka-pane-head {
  min-height: 38px;
  padding: 6px 14px;
  background: var(--surface-subtle);
  border-bottom: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.sb-root .ka-pane-title {
  font: 11.5px var(--mono);
  font-weight: 600;
  color: var(--ink);
}

.sb-root .ka-pane-meta {
  font: 11px var(--mono);
  color: var(--muted);
}

.sb-root .ka-summary-strip {
  padding: 9px 14px;
  border-bottom: 1px solid var(--line);
  background: var(--surface);
  font-size: 12.5px;
  line-height: 1.45;
}

.sb-root .ka-summary-strip p {
  margin: 0;
}

.sb-root .ka-summary-hint {
  margin-top: 4px !important;
  font: 11.5px var(--mono);
  color: var(--blue);
}

.sb-root .ka-code-editor {
  flex: 1;
  width: 100%;
  min-height: 360px;
  border: 0;
  resize: vertical;
  padding: 12px 14px;
  font: 12px/1.55 var(--mono);
  background: #141920;
  color: #e6edf3;
  outline: none;
  tab-size: 2;
}

.sb-root .ka-code-editor[readonly] {
  background: #181e26;
  color: #d5dee8;
}

.sb-root .ka-error-banner {
  padding: 8px 14px;
  background: var(--coral-bg);
  border-top: 1px solid var(--coral-border);
  color: var(--coral);
  font: 11.5px/1.45 var(--mono);
  white-space: pre-wrap;
}

.sb-root .ka-editor-foot {
  padding: 7px 14px;
  border-top: 1px solid var(--line);
  background: var(--surface-subtle);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font: 11px var(--mono);
  color: var(--muted);
}

.sb-root .ka-roofline-card {
  margin: 12px 12px 0;
  background: var(--surface);
  border: 1px solid var(--line);
  padding: 10px 12px;
}

.sb-root .ka-card-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 6px;
}

.sb-root .ka-card-head h3 {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
}

.sb-root .ka-card-sub {
  font: 11px var(--mono);
  color: var(--muted);
}

.sb-root .ka-roofline-svg {
  width: 100%;
  height: auto;
  display: block;
}

.sb-root .ka-rf-zone-mem {
  fill: var(--amber-bg);
  opacity: 0.5;
}

.sb-root .ka-rf-zone-comp {
  fill: var(--green-bg);
  opacity: 0.45;
}

.sb-root .ka-rf-grid {
  stroke: var(--line);
  stroke-width: 1;
  stroke-dasharray: 2 2;
}

.sb-root .ka-rf-frame {
  fill: none;
  stroke: var(--line);
  stroke-width: 1;
}

.sb-root .ka-rf-ridge {
  stroke: var(--amber);
  stroke-width: 1.25;
  stroke-dasharray: 4 3;
}

.sb-root .ka-rf-ridge-label {
  font: 10px var(--mono);
  fill: var(--amber);
}

.sb-root .ka-rf-scalar {
  stroke: var(--muted);
  stroke-width: 1.1;
  stroke-dasharray: 5 4;
}

.sb-root .ka-rf-scalar-label {
  font: 10px var(--mono);
  fill: var(--muted);
}

.sb-root .ka-rf-envelope {
  fill: none;
  stroke: var(--blue);
  stroke-width: 2.2;
}

.sb-root .ka-rf-roof-label {
  font: 10.5px var(--mono);
  font-weight: 600;
  fill: var(--blue);
}

.sb-root .ka-rf-projected {
  stroke: var(--muted);
  stroke-width: 1;
  stroke-dasharray: 2 4;
}

.sb-root .ka-rf-proj-label {
  font: 9.5px var(--mono);
  fill: var(--muted);
}

.sb-root .ka-rf-trajectory {
  fill: none;
  stroke: var(--ink);
  stroke-width: 1.4;
  stroke-dasharray: 4 3;
  opacity: 0.65;
}

.sb-root .ka-rf-point[data-tone='memory'] .ka-rf-dot {
  fill: var(--amber);
  stroke: var(--surface);
  stroke-width: 1.5;
}

.sb-root .ka-rf-point[data-tone='compute'] .ka-rf-dot {
  fill: var(--blue);
  stroke: var(--surface);
  stroke-width: 1.5;
}

.sb-root .ka-rf-point[data-tone='gpu'] .ka-rf-dot {
  fill: var(--green);
  stroke: var(--surface);
  stroke-width: 1.5;
}

.sb-root .ka-rf-point[data-tone='bad'] .ka-rf-dot {
  fill: var(--coral);
  stroke: var(--surface);
  stroke-width: 1.5;
}

.sb-root .ka-rf-ring {
  fill: none;
  stroke: var(--blue);
  stroke-width: 1.5;
  opacity: 0.55;
}

.sb-root .ka-rf-pt-label {
  font: 10px var(--mono);
  font-weight: 600;
  fill: var(--ink);
}

.sb-root .ka-rf-tick {
  font: 10px var(--mono);
  fill: var(--muted);
}

.sb-root .ka-rf-axis-title {
  font: 10.5px var(--mono);
  fill: var(--muted);
}

.sb-root .ka-panels {
  padding: 12px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.sb-root .ka-panel {
  background: var(--surface);
  border: 1px solid var(--line);
  padding: 10px 12px;
}

.sb-root .ka-panel[data-panel='timing'] {
  grid-column: 1 / -1;
}

.sb-root .ka-panel h3 {
  margin: 0 0 2px;
  font-size: 12.5px;
  font-weight: 600;
}

.sb-root .ka-panel-sub {
  margin: 0 0 8px;
  font-size: 11px;
  color: var(--muted);
}

.sb-root .ka-table {
  width: 100%;
  border-collapse: collapse;
  font: 11px var(--mono);
}

.sb-root .ka-table th,
.sb-root .ka-table td {
  text-align: left;
  padding: 4px 6px;
  border-bottom: 1px solid var(--line);
}

.sb-root .ka-table th {
  color: var(--muted);
  font-weight: 500;
}

.sb-root .ka-table tr[data-tone='good'] td:nth-child(7),
.sb-root .ka-table tr[data-tone='good'] td:nth-child(8) {
  color: var(--green);
  font-weight: 600;
}

.sb-root .ka-table tr[data-tone='bad'] td {
  color: var(--coral);
}

.sb-root .ka-empty {
  margin: 4px 0 0;
  font-size: 11.5px;
  color: var(--muted);
}

.sb-root .ka-fields {
  display: grid;
  gap: 6px;
}

.sb-root .ka-field-key {
  font: 10.5px var(--mono);
  color: var(--muted);
}

.sb-root .ka-field-val {
  font: 11.5px var(--mono);
  color: var(--ink);
}

.sb-root .ka-field-val[data-tone='good'] {
  color: var(--green);
  font-weight: 600;
}

.sb-root .ka-field-val[data-tone='warn'] {
  color: var(--amber);
  font-weight: 500;
}

.sb-root .ka-field-val[data-tone='bad'] {
  color: var(--coral);
  font-weight: 600;
}

.sb-root .ka-notes {
  margin: 8px 0 0;
  padding-left: 16px;
  font-size: 11.5px;
  line-height: 1.4;
  color: var(--muted);
}

@container kernel-arena (max-width: 900px) {
  .sb-root .ka-brief {
    grid-template-columns: 1fr;
  }
  .sb-root .ka-grid {
    grid-template-columns: 1fr;
  }
  .sb-root .ka-left {
    border-right: 0;
    border-bottom: 1px solid var(--line);
  }
  .sb-root .ka-panels {
    grid-template-columns: 1fr;
  }
}
`, kt = { f64: 1e-12, f32: 1e-5 };
function yt(r) {
  const e = r * r, a = new Float64Array(e), i = new Float64Array(e);
  for (let n = 0; n < r; n++) {
    const d = n * r;
    for (let c = 0; c < r; c++) {
      const l = d + c;
      a[l] = Math.sin((n + 1) * 0.6180339887498949 + (c + 1) * 0.4142135623730951), i[l] = Math.cos((n + 1) * 0.7320508075688772 - (c + 1) * 0.31622776601683794);
    }
  }
  return { a, b: i };
}
function wt(r, e, a) {
  const i = new Float64Array(a * a);
  for (let n = 0; n < a; n++) {
    const d = n * a;
    for (let c = 0; c < a; c++) {
      const l = r[d + c], p = c * a;
      for (let u = 0; u < a; u++) i[d + u] = i[d + u] + l * e[p + u];
    }
  }
  return i;
}
function vt(r, e, a) {
  const i = kt[a], n = e.length;
  let d = 0, c = 0, l = 0, p = 0;
  for (let k = 0; k < n; k++) {
    const y = r[k], h = e[k];
    if (!Number.isFinite(y)) {
      p++;
      continue;
    }
    const v = y - h, x = Math.abs(v);
    x > l && (l = x), d += v * v, c += h * h;
  }
  const u = Math.sqrt(d), m = Math.sqrt(c), o = p > 0 ? Number.POSITIVE_INFINITY : m > 0 ? u / m : u;
  return { precision: a, frobeniusRelError: o, threshold: i, maxAbsError: l, referenceFrobeniusNorm: m, diffFrobeniusNorm: u, nonFiniteCount: p, passed: p === 0 && o < i };
}
function xt(r, e, a) {
  if (r.length === 0) throw new Error("computeTimingStats requires at least 1 timed sample");
  const i = [...r].sort((y, h) => y - h), n = Math.floor(i.length / 2), d = i.length % 2 === 1 ? i[n] : 0.5 * (i[n - 1] + i[n]);
  let c = 0;
  for (const y of r) c += y;
  const l = c / r.length;
  let p = 0;
  for (const y of r) {
    const h = y - l;
    p += h * h;
  }
  const u = r.length > 1 ? Math.sqrt(p / (r.length - 1)) : 0, m = 2 * e * e * e, o = Math.max(d, 1e-6), k = m / (o * 1e6);
  return { warmupRuns: a, timedRuns: r.length, samplesMs: [...r], medianMs: d, meanMs: l, stdDevMs: u, minMs: i[0], maxMs: i[i.length - 1], flops: m, gflops: k };
}
function Bt(r) {
  const e = r.replace(/\/\/[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, ""), a = /\bvar\s*<\s*workgroup\s*>/.test(e);
  let i = 16;
  const n = e.match(/\bconst\s+TILE(?:_SIZE)?\s*(?::\s*u32\s*)?=\s*(\d+)u?\b/i), d = e.match(/@workgroup_size\(\s*(\d+)u?(?:\s*,\s*(\d+)u?)?/);
  n?.[1] ? i = Math.max(1, Number.parseInt(n[1], 10)) : d?.[1] && (i = Math.max(1, Number.parseInt(d[1], 10)));
  let c = 1;
  const l = e.match(/\bconst\s+(?:COARSE|WPT|REG_TILE)\s*(?::\s*u32\s*)?=\s*(\d+)u?\b/i);
  return l?.[1] && (c = Math.max(1, Number.parseInt(l[1], 10))), { usesWorkgroupShared: a, detectedTileSize: i, threadCoarsening: c };
}
const he = 49152;
function We(r, e, a, i) {
  const n = typeof i == "string" ? { wgslSource: i } : i ?? {}, d = n.wgslSource, c = Math.max(4, Math.trunc(n.tileSize ?? 32)), l = e === "f64" ? 8 : 4, p = a * a * l, u = 3 * p, m = 2 * a * a * a;
  switch (r) {
    case "naive_ijk": {
      const o = (a * a * a + 2 * a * a) * l;
      return { effectiveBytes: o, arithmeticIntensity: m / o, layout: { kernelId: r, backend: "wasm-cpu", precision: e, n: a, elementBytes: l, singleMatrixBytes: p, totalFootprintBytes: u, loopOrder: "i → j → k (dot-product)", strideA: `stride-1 (${l} B contiguous)`, strideB: `stride-N (${a * l} B jump / iter)`, strideC: "register scalar → 1 store / N iters", tileShape: "None (unblocked)", vectorLanes: 1, tileWorkingSetBytes: (a + 1) * l * a, localityPattern: "strided-cache-thrash", notes: [`Inner k-loop jumps ${a * l} B per step across rows of B, wasting ${Math.max(0, 64 - l)} B of every 64 B cache line.`, "Single scalar accumulator creates a loop-carried FP add dependency chain."] } };
    }
    case "reordered_ikj": {
      const o = (0.25 * a * a * a + 2 * a * a) * l;
      return { effectiveBytes: o, arithmeticIntensity: m / o, layout: { kernelId: r, backend: "wasm-cpu", precision: e, n: a, elementBytes: l, singleMatrixBytes: p, totalFootprintBytes: u, loopOrder: "i → k → j (SAXPY row-broadcast)", strideA: "invariant scalar hoisted out of j-loop", strideB: `stride-1 (${l} B contiguous)`, strideC: `stride-1 (${l} B load+store)`, tileShape: `1 × ${a} row strip`, vectorLanes: 1, tileWorkingSetBytes: 2 * a * l, localityPattern: "unit-stride-stream", notes: [`Unit-stride streaming on B and C utilizes 100% of every 64 B cache line (${64 / l} ${e} elements/line).`, `Row C[i, 0..N) (${a * l} B) stays hot in L1d, but B (${te(p)}) still streams per i-row.`] } };
    }
    case "tiled_b32": {
      const o = Math.min(c, a), k = 3 * o * o * l, y = k > he, h = y ? Math.max(4, o * (he / k) * 0.55) : o, v = (2 * a * a * a / h + 2 * a * a) * l;
      return { effectiveBytes: v, arithmeticIntensity: m / v, layout: { kernelId: r, backend: "wasm-cpu", precision: e, n: a, elementBytes: l, singleMatrixBytes: p, totalFootprintBytes: u, loopOrder: `kk → ii → jj → 2×2 reg (B=${c})`, strideA: `${o}×${o} tile (2-row scalar broadcast)`, strideB: `stride-1 within ${o}-col tile (${o * l} B)`, strideC: "2×2 scalar accumulators (stored once / k-tile)", tileShape: `${o} × ${o} ${y ? "L2-spilling" : "L1"} block`, vectorLanes: 1, tileWorkingSetBytes: k, localityPattern: y ? "l1-spill-to-l2" : "l1-tiled-block", notes: y ? [`Three ${o}×${o} tiles require ${te(k)}, exceeding 48 KiB L1d — capacity misses spill to L2!`, "Shrink Tile B to 32 or 16 so all three tiles stay resident inside L1d cache."] : [`Three ${o}×${o} tiles occupy ${te(k)} — fitting inside a 32–48 KiB L1d cache.`, `Each tile element is reused ${o}× before eviction, lifting operational intensity to ${(m / v).toFixed(2)} FLOP/B.`] } };
    }
    case "simd128": {
      const o = e === "f64" ? 2 : 4, k = o * 2, y = Math.min(c, a), h = 3 * y * y * l, v = h > he, x = v ? Math.max(8, y * (he / h) * 1.1) : Math.min(a, y * 2), B = Math.max(4 * p, (2 * a * a * a / x + 2 * a * a) * l);
      return { effectiveBytes: B, arithmeticIntensity: m / B, layout: { kernelId: r, backend: "wasm-cpu", precision: e, n: a, elementBytes: l, singleMatrixBytes: p, totalFootprintBytes: u, loopOrder: `Tile ${c}×${c} + 4×${k} wasm_simd128`, strideA: `v128.load${e === "f64" ? "64" : "32"}_splat × 4 rows`, strideB: `2 × v128.load (${k} ${e} lanes / k)`, strideC: "8 × v128 register accumulators (stored once / k-tile)", tileShape: `${y}×${y} ${v ? "(L1 spill)" : "L1"} + 4×${k} v128 regs`, vectorLanes: o, tileWorkingSetBytes: h, localityPattern: v ? "l1-spill-to-l2" : "l1-tiled-simd128", notes: v ? [`Three ${y}×${y} tiles occupy ${te(h)}, overflowing 48 KiB L1d and throttling vector FMA feed from L2!`, `8×128-bit register accumulators still hide FMA latency, but B=32 (${te(3072 * l)}) keeps tiles hot in L1d.`] : [`Holds 8×128-bit SIMD accumulators (${4 * k} ${e} values) in registers across k, cutting C memory stores by ${y}×.`, `8 independent ${e === "f64" ? "f64x2" : "f32x4"} mul+add ops per k hide FMA pipeline latency and cross into the SIMD compute zone.`] } };
    }
    case "wgsl_naive":
    case "wgsl_workgroup_tiled": {
      const o = d ? Bt(d) : { usesWorkgroupShared: r === "wgsl_workgroup_tiled", detectedTileSize: 16, threadCoarsening: 1 };
      if (!o.usesWorkgroupShared) {
        const v = (2 * a * a * a + a * a) * l;
        return { effectiveBytes: v, arithmeticIntensity: m / v, layout: { kernelId: r, backend: "webgpu", precision: e, n: a, elementBytes: l, singleMatrixBytes: p, totalFootprintBytes: u, loopOrder: "2D global (row, col) → k loop", strideA: "global storage broadcast (4 B along k)", strideB: `coalesced across local_id.x (${a * 4} B along k)`, strideC: "1 global storage write / thread", tileShape: `${o.detectedTileSize}×${o.detectedTileSize} threads (no shared mem)`, vectorLanes: 32, tileWorkingSetBytes: 0, localityPattern: "global-vram-naive", notes: [`Every thread fetches A and B directly from global storage buffers across all ${a} k-steps (I ≈ ${(m / v).toFixed(2)} FLOP/B).`, `Add var<workgroup> shared tiles + workgroupBarrier() to cut global VRAM reads by ${o.detectedTileSize}×.`] } };
      }
      const k = Math.min(a, o.detectedTileSize * o.threadCoarsening), y = (2 * a * a * a / k + 2 * a * a) * l, h = 2 * o.detectedTileSize * o.detectedTileSize * l;
      return { effectiveBytes: y, arithmeticIntensity: m / y, layout: { kernelId: r, backend: "webgpu", precision: e, n: a, elementBytes: l, singleMatrixBytes: p, totalFootprintBytes: u, loopOrder: `workgroup tile (T=${o.detectedTileSize}) + workgroupBarrier()`, strideA: `coalesced load → var<workgroup> tileA[${o.detectedTileSize * o.detectedTileSize}]`, strideB: `coalesced load → var<workgroup> tileB[${o.detectedTileSize * o.detectedTileSize}]`, strideC: "private f32 register → 1 coalesced write", tileShape: `${o.detectedTileSize} × ${o.detectedTileSize} var<workgroup>`, vectorLanes: 32, tileWorkingSetBytes: h, localityPattern: "workgroup-shared-tile", notes: [`Uses ${te(h)} of on-chip var<workgroup> shared memory per workgroup.`, `Cooperative tile loads reuse every global f32 ${k}× before eviction (I = ${(m / y).toFixed(2)} FLOP/B).`] } };
    }
  }
}
function _t(r) {
  const e = r.precision === "f32" ? 2 : 1, a = r.overrides?.peakBandwidthGBps ?? r.calibratedBandwidthGBps ?? 28, i = Math.max(4, a), n = 9 * e, d = 28 * e, c = r.overrides?.cpuSimdPeakGflops ?? Math.max(d, (r.observedSimdGflops ?? 0) * 1.18), l = r.overrides?.cpuScalarPeakGflops ?? Math.min(c * 0.45, Math.max(n, c / (2.2 * e))), p = r.overrides?.webgpuComputePeakGflops ?? Math.max(320, (r.observedWebGpuGflops ?? 0) * 1.25), u = r.backend === "webgpu" ? p : c;
  return { peakBandwidthGBps: i, cpuScalarPeakGflops: l, cpuSimdPeakGflops: c, webgpuComputePeakGflops: p, activeComputePeakGflops: u, ridgePointFlopsPerByte: u / i, calibratedFromHardware: r.calibratedBandwidthGBps !== null };
}
function Ee(r) {
  const e = r.ceilings.peakBandwidthGBps * r.arithmeticIntensity, a = r.ceilings.activeComputePeakGflops, i = Math.min(e, a), n = r.arithmeticIntensity < r.ceilings.ridgePointFlopsPerByte ? "memory-bound" : "compute-bound", d = i > 0 ? Math.min(100, r.gflops / i * 100) : 0;
  return { runId: r.runId, kernelId: r.kernelId, label: r.label, backend: r.backend, precision: r.precision, n: r.n, arithmeticIntensity: r.arithmeticIntensity, effectiveBytes: r.effectiveBytes, flops: r.flops, gflops: r.gflops, roofBoundGflops: i, pctOfRoof: d, regime: n, passedAccuracy: r.passedAccuracy, isLatest: r.isLatest };
}
function te(r) {
  return r < 1024 ? `${r} B` : r < 1024 * 1024 ? `${(r / 1024).toFixed(1)} KiB` : `${(r / (1024 * 1024)).toFixed(2)} MiB`;
}
const lt = `// WebGPU Track · Step 1: Naive Global-Memory GEMM (FP32)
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
`, ct = `// WebGPU Track · Step 2: 16×16 Shared-Memory Tiled GEMM (var<workgroup>)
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
`, Pe = { wgsl_naive: lt, wgsl_workgroup_tiled: ct }, St = `// Freestanding wasm32 · Step 1: Naive i-j-k Dot-Product GEMM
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
}`, $t = `// Freestanding wasm32 · Step 2: Loop-Reordered i-k-j SAXPY GEMM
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
}`, Pt = `// Freestanding wasm32 · Step 3: L1 Cache-Blocked 32×32 + 2×2 Scalar Register Tile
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
}`, Mt = `// Freestanding wasm32 + simd128 · Step 4: L1 32×32 + 4×(2·v128) Micro-Kernel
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
}`, Ct = [{ id: "naive_ijk", backend: "wasm-cpu", title: "1. Naive i-j-k (Cache-Thrashing)", shortLabel: "naive_ijk", stepNumber: 1, summary: "Classic textbook triple loop. Stride-N column walks on B thrash L1d/L2 cache lines.", optimizationHint: "Switch to reordered_ikj to eliminate stride-N jumps in B.", supportedPrecisions: ["f64", "f32"], sourceLanguage: "c-wasm-simd128", sourceCode: St, editable: !1 }, { id: "reordered_ikj", backend: "wasm-cpu", title: "2. Loop-Reordered i-k-j (Unit-Stride)", shortLabel: "reordered_ikj", stepNumber: 2, summary: "Hoists A[i,k] and streams B & C contiguously across 64 B cache lines.", optimizationHint: "Tile into 32×32 blocks so A, B, and C stay hot inside L1d cache.", supportedPrecisions: ["f64", "f32"], sourceLanguage: "c-wasm-simd128", sourceCode: $t, editable: !1 }, { id: "tiled_b32", backend: "wasm-cpu", title: "3. L1-Tiled 32×32 (Cache + 2×2 Regs)", shortLabel: "tiled_b32", stepNumber: 3, summary: "Blocks 32×32 submatrices (24 KiB FP64 / 12 KiB FP32) inside L1d with 2×2 scalar accumulators.", optimizationHint: "Vectorize inner micro-tile with 128-bit wasm_simd128 (f64x2 / f32x4).", supportedPrecisions: ["f64", "f32"], sourceLanguage: "c-wasm-simd128", sourceCode: Pt, editable: !1 }, { id: "simd128", backend: "wasm-cpu", title: "4. Wasm SIMD128 Micro-Kernel (v128)", shortLabel: "simd128", stepNumber: 4, summary: "L1 32×32 tiling + 8 × v128 register accumulators (4×4 FP64 / 4×8 FP32) saturating SIMD FMA.", optimizationHint: "Toggle FP64 → FP32 to double lanes/vector (f64x2 → f32x4), or try WebGPU WGSL!", supportedPrecisions: ["f64", "f32"], sourceLanguage: "c-wasm-simd128", sourceCode: Mt, editable: !1 }, { id: "wgsl_naive", backend: "webgpu", title: "GPU 1. WGSL Naive Global VRAM", shortLabel: "wgsl_naive", stepNumber: 5, summary: "2D compute grid where every invocation reads A and B directly from global storage buffers.", optimizationHint: "Stage 16×16 tiles into var<workgroup> shared SRAM with workgroupBarrier().", supportedPrecisions: ["f32"], sourceLanguage: "wgsl", sourceCode: lt, editable: !0 }, { id: "wgsl_workgroup_tiled", backend: "webgpu", title: "GPU 2. WGSL 16×16 var<workgroup> Tiled", shortLabel: "wgsl_tiled", stepNumber: 6, summary: "Cooperative 16×16 shared-memory tiling cuts global VRAM reads 16× and climbs toward GPU compute roof.", optimizationHint: "Live-edit WGSL right in the buffer and re-run — accuracy is verified against FP64!", supportedPrecisions: ["f32"], sourceLanguage: "wgsl", sourceCode: ct, editable: !0 }];
function Lt(r, e, a) {
  if (r.backend !== "wasm-cpu") return r.sourceCode;
  const i = a === "f64" ? "double" : "float", n = a === "f64" ? 8 : 4, d = a === "f64" ? 2 : 4, c = 3 * e * e * n, l = c <= he ? "fits inside 48 KiB L1d" : "SPILLS 48 KiB L1d → L2 capacity misses!";
  if (r.id === "tiled_b32") return `// Freestanding wasm32 · Step 3: Cache-Blocked ${e}×${e} + 2×2 Scalar Register Tile
// 3 tiles × ${e}² × ${n}B = ${te(c)} (${l})
typedef ${i} scalar_t;
#define TILE_B ${e}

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
  if (r.id === "simd128") {
    const p = a === "f64" ? "wasm_v128_load64_splat" : "wasm_v128_load32_splat", u = a === "f64" ? "wasm_f64x2_add" : "wasm_f32x4_add", m = a === "f64" ? "wasm_f64x2_mul" : "wasm_f32x4_mul";
    return `// Freestanding wasm32 + simd128 · Step 4: Tile ${e}×${e} + 4×${d * 2} v128 Micro-Kernel
// 3 tiles = ${te(c)} (${l}) · 8 × v128 (${d * 8} ${a} accumulators)
#include <wasm_simd128.h>
typedef ${i} scalar_t;
#define TILE_B ${e}
#define LANES ${d}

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
              v128_t a0 = ${p}(&A[(i+0)*N + k]);
              v128_t a1 = ${p}(&A[(i+1)*N + k]);
              v128_t a2 = ${p}(&A[(i+2)*N + k]);
              v128_t a3 = ${p}(&A[(i+3)*N + k]);
              c00 = ${u}(c00, ${m}(a0, b0)); c01 = ${u}(c01, ${m}(a0, b1));
              c10 = ${u}(c10, ${m}(a1, b0)); c11 = ${u}(c11, ${m}(a1, b1));
              c20 = ${u}(c20, ${m}(a2, b0)); c21 = ${u}(c21, ${m}(a2, b1));
              c30 = ${u}(c30, ${m}(a3, b0)); c31 = ${u}(c31, ${m}(a3, b1));
            }
            wasm_v128_store(&C[(i+0)*N + j], c00); wasm_v128_store(&C[(i+0)*N + j + LANES], c01);
            wasm_v128_store(&C[(i+1)*N + j], c10); wasm_v128_store(&C[(i+1)*N + j + LANES], c11);
            wasm_v128_store(&C[(i+2)*N + j], c20); wasm_v128_store(&C[(i+2)*N + j + LANES], c21);
            wasm_v128_store(&C[(i+3)*N + j], c30); wasm_v128_store(&C[(i+3)*N + j + LANES], c31);
          }
}`;
  }
  return `typedef ${i} scalar_t;

${r.sourceCode}`;
}
function Ge(r) {
  return r.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function Xe(r) {
  return r >= 100 ? String(Math.round(r)) : r >= 1 ? Number.isInteger(r) ? String(r) : r.toFixed(1) : r.toFixed(r < 0.2 ? 3 : 2).replace(/0+$/, "").replace(/\.$/, "");
}
function Ft(r, e = {}) {
  const { ceilings: a, points: i } = r;
  let n = 0.125, d = 32;
  for (const w of i) w.arithmeticIntensity < n * 1.15 && (n = Math.min(n, w.arithmeticIntensity * 0.75)), w.arithmeticIntensity > d * 0.85 && (d = Math.max(d, w.arithmeticIntensity * 1.35));
  e.projectedIntensity !== void 0 && (n = Math.min(n, e.projectedIntensity * 0.75), d = Math.max(d, e.projectedIntensity * 1.35)), d = Math.max(d, a.ridgePointFlopsPerByte * 2.4);
  let c = 0.5, l = Math.max(a.activeComputePeakGflops * 1.55, 64);
  for (const w of i) w.gflops > 0 && (c = Math.min(c, w.gflops * 0.65), l = Math.max(l, w.gflops * 1.45));
  c = Math.max(0.05, c);
  const p = Math.log10(n), u = Math.log10(d), m = Math.log10(c), o = Math.log10(l), k = (w) => {
    const T = Math.max(n, Math.min(d, w));
    return 56 + (Math.log10(T) - p) / (u - p) * 542;
  }, y = (w) => {
    const T = Math.max(c, Math.min(l, w));
    return 252 - (Math.log10(T) - m) / (o - m) * 230;
  }, h = [0.125, 0.25, 0.5, 1, 2, 4, 8, 16, 32, 64].filter((w) => w >= n && w <= d), v = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1e3, 2e3].filter((w) => w >= c && w <= l), x = a.ridgePointFlopsPerByte, B = k(x), P = y(a.activeComputePeakGflops), M = Math.min(a.peakBandwidthGBps * n, a.activeComputePeakGflops), A = k(n), N = y(M), S = k(d), C = Math.max(A, Math.min(S, B)), W = `${A.toFixed(1)},${N.toFixed(1)} ${C.toFixed(1)},${P.toFixed(1)} ${S.toFixed(1)},${P.toFixed(1)}`, $ = a.cpuScalarPeakGflops > c && a.cpuScalarPeakGflops < a.activeComputePeakGflops * 0.85, D = a.cpuScalarPeakGflops / a.peakBandwidthGBps, q = k(Math.max(n, D)), G = y(a.cpuScalarPeakGflops), K = i.filter((w) => w.gflops > 0), H = K.length >= 2 ? K.map((w) => `${k(w.arithmeticIntensity).toFixed(1)},${y(w.gflops).toFixed(1)}`).join(" ") : "", L = [...h.map((w) => {
    const T = k(w).toFixed(1);
    return `<line x1="${T}" y1="22" x2="${T}" y2="252" class="ka-rf-grid" />
              <text x="${T}" y="267" text-anchor="middle" class="ka-rf-tick">${Xe(w)}</text>`;
  }), ...v.map((w) => {
    const T = y(w).toFixed(1);
    return `<line x1="56" y1="${T}" x2="598" y2="${T}" class="ka-rf-grid" />
              <text x="49" y="${(Number(T) + 3.5).toFixed(1)}" text-anchor="end" class="ka-rf-tick">${Xe(w)}</text>`;
  })].join(`
`), V = e.projectedIntensity !== void 0 ? (() => {
    const w = k(e.projectedIntensity).toFixed(1);
    return `<line x1="${w}" y1="22" x2="${w}" y2="252" class="ka-rf-projected" />
                  <text x="${w}" y="246" text-anchor="middle" class="ka-rf-proj-label">I=${e.projectedIntensity.toFixed(2)}</text>`;
  })() : "", re = K.map((w, T) => {
    const J = k(w.arithmeticIntensity), Q = y(w.gflops), ae = w.passedAccuracy ? w.backend === "webgpu" ? "gpu" : w.regime === "compute-bound" ? "compute" : "memory" : "bad", le = T % 2 === 0 ? -10 : 15, me = J > 503 ? "end" : J < 111 ? "start" : "middle", ce = `${w.label} (${w.precision.toUpperCase()}, N=${w.n}) — I=${w.arithmeticIntensity.toFixed(2)} FLOP/B, ${w.gflops.toFixed(2)} GFLOP/s (${w.pctOfRoof.toFixed(0)}% of roof, ${w.regime})`;
    return `
        <g class="ka-rf-point" data-tone="${ae}" data-latest="${w.isLatest}" data-kernel="${Ge(w.kernelId)}">
          <title>${Ge(ce)}</title>
          ${w.isLatest ? `<circle cx="${J.toFixed(1)}" cy="${Q.toFixed(1)}" r="9.5" class="ka-rf-ring" />` : ""}
          <circle cx="${J.toFixed(1)}" cy="${Q.toFixed(1)}" r="${w.isLatest ? "5.2" : "4.2"}" class="ka-rf-dot" />
          <text x="${J.toFixed(1)}" y="${(Q + le).toFixed(1)}" text-anchor="${me}" class="ka-rf-pt-label">${Ge(w.label)} (${w.gflops.toFixed(1)})</text>
        </g>
      `;
  }).join(`
`);
  return `
    <svg class="ka-roofline-svg" viewBox="0 0 620 290" role="img" aria-label="Log-log Roofline plot of Operational Intensity (FLOP/Byte) versus Throughput (GFLOP/s)">
      <rect x="56" y="22" width="${Math.max(0, C - 56).toFixed(1)}" height="230" class="ka-rf-zone-mem" />
      <rect x="${C.toFixed(1)}" y="22" width="${Math.max(0, 598 - C).toFixed(1)}" height="230" class="ka-rf-zone-comp" />
      ${L}
      <rect x="56" y="22" width="542" height="230" class="ka-rf-frame" />

      <line x1="${C.toFixed(1)}" y1="22" x2="${C.toFixed(1)}" y2="252" class="ka-rf-ridge" />
      <text x="${(C + 5).toFixed(1)}" y="35" class="ka-rf-ridge-label">Ridge I*=${x.toFixed(2)}</text>

      ${$ ? `<line x1="${q.toFixed(1)}" y1="${G.toFixed(1)}" x2="${S.toFixed(1)}" y2="${G.toFixed(1)}" class="ka-rf-scalar" />
             <text x="${(S - 4).toFixed(1)}" y="${(G - 4).toFixed(1)}" text-anchor="end" class="ka-rf-scalar-label">Scalar roof ${a.cpuScalarPeakGflops.toFixed(1)} GFLOP/s</text>` : ""}

      <polyline points="${W}" class="ka-rf-envelope" />
      <text x="${64 .toFixed(1)}" y="${Math.max(36, N - 6).toFixed(1)}" class="ka-rf-roof-label">BW ${a.peakBandwidthGBps.toFixed(1)} GB/s × I</text>
      <text x="${(S - 5).toFixed(1)}" y="${Math.max(35, P - 5).toFixed(1)}" text-anchor="end" class="ka-rf-roof-label">Peak ${a.activeComputePeakGflops.toFixed(1)} GFLOP/s</text>

      ${V}
      ${H ? `<polyline points="${H}" class="ka-rf-trajectory" />` : ""}
      ${re}

      <text x="${56 + 542 / 2}" y="284" text-anchor="middle" class="ka-rf-axis-title">Operational Intensity I (FLOP / Byte, log₁₀)</text>
      <text x="15" y="${22 + 230 / 2}" text-anchor="middle" transform="rotate(-90 15 ${22 + 230 / 2})" class="ka-rf-axis-title">Sustained GFLOP/s (log₁₀)</text>
    </svg>
  `.trim();
}
const pe = 127, je = 125, Ae = 124, dt = 123;
function E(r) {
  let e = r >>> 0;
  const a = [];
  do {
    let i = e & 127;
    e >>>= 7, e !== 0 && (i |= 128), a.push(i);
  } while (e !== 0);
  return a;
}
function Nt(r) {
  let e = r | 0;
  const a = [];
  let i = !0;
  for (; i; ) {
    let n = e & 127;
    e >>= 7;
    const d = (n & 64) !== 0;
    e === 0 && !d || e === -1 && d ? i = !1 : n |= 128, a.push(n);
  }
  return a;
}
function Te(r) {
  const e = new TextEncoder().encode(r);
  return [...E(e.length), ...e];
}
function Me(r, e) {
  return [r, ...E(e.length), ...e];
}
function It(r) {
  const e = new ArrayBuffer(4);
  return new DataView(e).setFloat32(0, r, !0), [67, ...new Uint8Array(e)];
}
function De(r) {
  const e = new ArrayBuffer(8);
  return new DataView(e).setFloat64(0, r, !0), [68, ...new Uint8Array(e)];
}
const t = (r) => [32, ...E(r)], s = (r) => [33, ...E(r)], g = (r) => [65, ...Nt(r)], jt = 72, ke = 74, R = 78, b = 106, Be = 107, X = 108, U = 116, At = 27;
function fe(r, e = []) {
  return [253, ...E(r), ...e];
}
function ee(r, e = 0) {
  return fe(0, [...E(r), ...E(e)]);
}
function se(r, e = 0) {
  return fe(11, [...E(r), ...E(e)]);
}
function Rt(r, e = 0) {
  return r ? fe(10, [3, ...E(e)]) : fe(9, [2, ...E(e)]);
}
const Et = () => fe(12, new Array(16).fill(0));
function O(r, e = 0) {
  return r ? [43, 3, ...E(e)] : [42, 2, ...E(e)];
}
function ne(r, e = 0) {
  return r ? [57, 3, ...E(e)] : [56, 2, ...E(e)];
}
const ut = (r) => r ? De(0) : It(0), de = (r) => r ? 160 : 146, ue = (r) => r ? 162 : 148, Ke = (r) => fe(r ? 240 : 228), Oe = (r) => fe(r ? 242 : 230);
function j(r, e) {
  return [2, 64, 3, 64, ...r, 13, 1, ...e, 12, 0, 11, 11];
}
function Le(r) {
  return [2, 64, ...t(r), ...g(0), ke, 13, 0, 15, 11];
}
function xe(r, e, a) {
  const i = [...t(r), ...g(e), b];
  return [...i, ...t(a), ...i, ...t(a), jt, At];
}
function qe(r, e, a, i, n, d, c) {
  const l = c ? 8 : 4, p = c ? 3 : 2;
  return [...t(r), ...s(i), ...t(r), ...t(e), ...t(a), X, b, ...s(n), ...t(n), ...g(16), Be, ...s(d), ...j([...t(i), ...t(d), ke], [...t(i), ...Et(), ...se(p, 0), ...t(i), ...g(16), b, ...s(i)]), ...j([...t(i), ...t(n), R], [...t(i), ...ut(c), ...ne(c, 0), ...t(i), ...g(l), b, ...s(i)])];
}
function Fe(r, e) {
  const a = [...E(r.length), ...r.flatMap(([i, n]) => [...E(i), n]), ...e, 11];
  return [...E(a.length), ...a];
}
function Je(r) {
  const e = r ? 3 : 2, a = r ? 8 : 4, i = 0, n = 1, d = 2, c = 3, l = 4, p = 5, u = 6, m = 7, o = 8, k = 9, y = 10, h = 11, v = [...Le(c), ...t(c), ...g(e), U, ...s(m), ...g(0), ...s(l), ...j([...t(l), ...t(c), R], [...t(i), ...t(l), ...t(m), X, b, ...s(o), ...g(0), ...s(p), ...j([...t(p), ...t(c), R], [...ut(r), ...s(h), ...t(o), ...s(k), ...t(n), ...t(p), ...g(e), U, b, ...s(y), ...g(0), ...s(u), ...j([...t(u), ...t(c), R], [...t(h), ...t(k), ...O(r), ...t(y), ...O(r), ue(r), de(r), ...s(h), ...t(k), ...g(a), b, ...s(k), ...t(y), ...t(m), b, ...s(y), ...t(u), ...g(1), b, ...s(u)]), ...t(d), ...t(l), ...t(m), X, b, ...t(p), ...g(e), U, b, ...t(h), ...ne(r), ...t(p), ...g(1), b, ...s(p)]), ...t(l), ...g(1), b, ...s(l)])];
  return Fe([[7, pe], [1, r ? Ae : je]], v);
}
function Ze(r) {
  const e = r ? 3 : 2, a = r ? 8 : 4, i = 0, n = 1, d = 2, c = 3, l = 4, p = 5, u = 6, m = 7, o = 8, k = 9, y = 10, h = 11, v = 12, x = [...Le(c), ...t(c), ...g(e), U, ...s(m), ...qe(d, c, m, o, y, h, r), ...g(0), ...s(l), ...j([...t(l), ...t(c), R], [...g(0), ...s(p), ...j([...t(p), ...t(c), R], [...t(i), ...t(l), ...t(m), X, b, ...t(p), ...g(e), U, b, ...O(r), ...s(v), ...t(n), ...t(p), ...t(m), X, b, ...s(o), ...t(d), ...t(l), ...t(m), X, b, ...s(k), ...g(0), ...s(u), ...j([...t(u), ...t(c), R], [...t(k), ...t(k), ...O(r), ...t(v), ...t(o), ...O(r), ue(r), de(r), ...ne(r), ...t(o), ...g(a), b, ...s(o), ...t(k), ...g(a), b, ...s(k), ...t(u), ...g(1), b, ...s(u)]), ...t(p), ...g(1), b, ...s(p)]), ...t(l), ...g(1), b, ...s(l)])];
  return Fe([[8, pe], [1, r ? Ae : je]], x);
}
function Qe(r, e = 32) {
  const a = r ? 3 : 2, i = r ? 8 : 4, n = 0, d = 1, c = 2, l = 3, p = 4, u = 5, m = 6, o = 7, k = 8, y = 9, h = 10, v = 11, x = 12, B = 13, P = 14, M = 15, A = 16, N = 17, S = 18, C = 19, W = 20, $ = 21, D = 22, q = 23, G = 24, K = 25, H = 26, L = 27, V = 28, re = 29, w = 30, T = (Q, ae) => [...t(u), ...s(v), ...j([...t(v), ...t(k), R], [...t(n), ...t(Q), ...t(B), X, b, ...t(v), ...g(a), U, b, ...O(r), ...s(L), ...t(d), ...t(v), ...t(B), X, b, ...t(ae), ...g(a), U, b, ...s(P), ...t(c), ...t(Q), ...t(B), X, b, ...t(ae), ...g(a), U, b, ...s(M), ...t(ae), ...s(x), ...j([...t(x), ...t(y), R], [...t(M), ...t(M), ...O(r), ...t(L), ...t(P), ...O(r), ue(r), de(r), ...ne(r), ...t(P), ...g(i), b, ...s(P), ...t(M), ...g(i), b, ...s(M), ...t(x), ...g(1), b, ...s(x)]), ...t(v), ...g(1), b, ...s(v)])], J = [...Le(l), ...t(l), ...g(a), U, ...s(B), ...qe(c, l, B, P, $, D, r), ...g(0), ...s(u), ...j([...t(u), ...t(l), R], [...xe(u, e, l), ...s(k), ...g(0), ...s(p), ...j([...t(p), ...t(l), R], [...xe(p, e, l), ...s(o), ...t(o), ...g(2), Be, ...s(C), ...g(0), ...s(m), ...j([...t(m), ...t(l), R], [...xe(m, e, l), ...s(y), ...t(y), ...g(2), Be, ...s(W), ...t(p), ...s(h), ...j([...t(h), ...t(C), ke], [...t(m), ...s(x), ...j([...t(x), ...t(W), ke], [...t(c), ...t(h), ...t(B), X, b, ...t(x), ...g(a), U, b, ...s(M), ...t(M), ...t(B), b, ...s(A), ...t(M), ...O(r, 0), ...s(q), ...t(M), ...O(r, i), ...s(G), ...t(A), ...O(r, 0), ...s(K), ...t(A), ...O(r, i), ...s(H), ...t(n), ...t(h), ...t(B), X, b, ...t(u), ...g(a), U, b, ...s(N), ...t(N), ...t(B), b, ...s(S), ...t(d), ...t(u), ...t(B), X, b, ...t(x), ...g(a), U, b, ...s(P), ...t(u), ...s(v), ...j([...t(v), ...t(k), R], [...t(N), ...O(r, 0), ...s(L), ...t(S), ...O(r, 0), ...s(V), ...t(P), ...O(r, 0), ...s(re), ...t(P), ...O(r, i), ...s(w), ...t(q), ...t(L), ...t(re), ue(r), de(r), ...s(q), ...t(G), ...t(L), ...t(w), ue(r), de(r), ...s(G), ...t(K), ...t(V), ...t(re), ue(r), de(r), ...s(K), ...t(H), ...t(V), ...t(w), ue(r), de(r), ...s(H), ...t(N), ...g(i), b, ...s(N), ...t(S), ...g(i), b, ...s(S), ...t(P), ...t(B), b, ...s(P), ...t(v), ...g(1), b, ...s(v)]), ...t(M), ...t(q), ...ne(r, 0), ...t(M), ...t(G), ...ne(r, i), ...t(A), ...t(K), ...ne(r, 0), ...t(A), ...t(H), ...ne(r, i), ...t(x), ...g(2), b, ...s(x)]), 2, 64, ...t(x), ...t(y), R, 13, 0, ...t(x), ...s($), ...T(h, $), ...t(h), ...g(1), b, ...s(D), ...T(D, $), 11, ...t(h), ...g(2), b, ...s(h)]), ...j([...t(h), ...t(o), R], [...T(h, m), ...t(h), ...g(1), b, ...s(h)]), ...t(m), ...g(e), b, ...s(m)]), ...t(p), ...g(e), b, ...s(p)]), ...t(u), ...g(e), b, ...s(u)])];
  return Fe([[19, pe], [8, r ? Ae : je]], J);
}
function et(r, e = 32) {
  const a = r ? 3 : 2, i = r ? 8 : 4, n = r ? 3 : 2, d = r ? 4 : 8, c = 0, l = 1, p = 2, u = 3, m = 4, o = 5, k = 6, y = 7, h = 8, v = 9, x = 10, B = 11, P = 12, M = 13, A = 14, N = 15, S = 16, C = 17, W = 18, $ = 19, D = 20, q = 21, G = 22, K = 23, H = 24, L = 25, V = 26, re = 27, w = 28, T = 29, J = 30, Q = 31, ae = 32, le = 33, me = 34, ce = 35, _e = 36, Se = 37, $e = 38, ge = 39, ye = 40, we = (F, Y, oe) => [...t(F), ...Rt(r, 0), ...s(ye), ...t(Y), ...t(ye), ...t($e), ...Oe(r), ...Ke(r), ...s(Y), ...t(oe), ...t(ye), ...t(ge), ...Oe(r), ...Ke(r), ...s(oe)], f = (F, Y) => [...t(o), ...s(P), ...j([...t(P), ...t(h), R], [...t(c), ...t(F), ...t(S), X, b, ...t(P), ...g(a), U, b, ...O(r), ...s(T), ...t(l), ...t(P), ...t(S), X, b, ...t(Y), ...g(a), U, b, ...s(C), ...t(p), ...t(F), ...t(S), X, b, ...t(Y), ...g(a), U, b, ...s(w), ...t(Y), ...s(N), ...j([...t(N), ...t(v), R], [...t(w), ...t(w), ...O(r), ...t(T), ...t(C), ...O(r), ue(r), de(r), ...ne(r), ...t(C), ...g(i), b, ...s(C), ...t(w), ...g(i), b, ...s(w), ...t(N), ...g(1), b, ...s(N)]), ...t(P), ...g(1), b, ...s(P)])], _ = [...Le(u), ...t(u), ...g(a), U, ...s(S), ...qe(p, u, S, C, V, re, r), ...g(0), ...s(o), ...j([...t(o), ...t(u), R], [...xe(o, e, u), ...s(h), ...g(0), ...s(m), ...j([...t(m), ...t(u), R], [...xe(m, e, u), ...s(y), ...t(y), ...g(4), Be, ...s(V), ...g(0), ...s(k), ...j([...t(k), ...t(u), R], [...xe(k, e, u), ...s(v), ...t(v), ...g(d), Be, ...s(re), ...t(m), ...s(x), ...j([...t(x), ...t(V), ke], [...t(k), ...s(B), ...j([...t(B), ...t(re), ke], [...t(p), ...t(x), ...t(S), X, b, ...t(B), ...g(a), U, b, ...s(W), ...t(W), ...t(S), b, ...s($), ...t($), ...t(S), b, ...s(D), ...t(D), ...t(S), b, ...s(q), ...t(W), ...ee(n, 0), ...s(J), ...t(W), ...ee(n, 16), ...s(Q), ...t($), ...ee(n, 0), ...s(ae), ...t($), ...ee(n, 16), ...s(le), ...t(D), ...ee(n, 0), ...s(me), ...t(D), ...ee(n, 16), ...s(ce), ...t(q), ...ee(n, 0), ...s(_e), ...t(q), ...ee(n, 16), ...s(Se), ...t(c), ...t(x), ...t(S), X, b, ...t(o), ...g(a), U, b, ...s(G), ...t(G), ...t(S), b, ...s(K), ...t(K), ...t(S), b, ...s(H), ...t(H), ...t(S), b, ...s(L), ...t(l), ...t(o), ...t(S), X, b, ...t(B), ...g(a), U, b, ...s(C), ...t(o), ...s(P), ...j([...t(P), ...t(h), R], [...t(C), ...ee(n, 0), ...s($e), ...t(C), ...ee(n, 16), ...s(ge), ...we(G, J, Q), ...we(K, ae, le), ...we(H, me, ce), ...we(L, _e, Se), ...t(G), ...g(i), b, ...s(G), ...t(K), ...g(i), b, ...s(K), ...t(H), ...g(i), b, ...s(H), ...t(L), ...g(i), b, ...s(L), ...t(C), ...t(S), b, ...s(C), ...t(P), ...g(1), b, ...s(P)]), ...t(W), ...t(J), ...se(n, 0), ...t(W), ...t(Q), ...se(n, 16), ...t($), ...t(ae), ...se(n, 0), ...t($), ...t(le), ...se(n, 16), ...t(D), ...t(me), ...se(n, 0), ...t(D), ...t(ce), ...se(n, 16), ...t(q), ...t(_e), ...se(n, 0), ...t(q), ...t(Se), ...se(n, 16), ...t(B), ...g(d), b, ...s(B)]), 2, 64, ...t(B), ...t(v), R, 13, 0, ...t(x), ...s(M), ...t(x), ...g(4), b, ...s(A), ...j([...t(M), ...t(A), R], [...f(M, B), ...t(M), ...g(1), b, ...s(M)]), 11, ...t(x), ...g(4), b, ...s(x)]), ...j([...t(x), ...t(y), R], [...f(x, k), ...t(x), ...g(1), b, ...s(x)]), ...t(k), ...g(e), b, ...s(k)]), ...t(m), ...g(e), b, ...s(m)]), ...t(o), ...g(e), b, ...s(o)])];
  return Fe([[25, pe], [1, r ? Ae : je], [11, dt]], _);
}
function Gt() {
  const r = [...Le(3), ...De(1.75), ...fe(20), ...s(7), ...t(3), ...g(2), Be, ...s(5), ...g(0), ...s(4), ...j([...t(4), ...t(5), ke], [...t(4), ...g(3), U, ...s(6), ...t(0), ...t(6), b, ...t(1), ...t(6), b, ...ee(3, 0), ...t(7), ...t(2), ...t(6), b, ...ee(3, 0), ...Oe(!0), ...Ke(!0), ...se(3, 0), ...t(4), ...g(2), b, ...s(4)]), ...j([...t(4), ...t(3), R], [...t(4), ...g(3), U, ...s(6), ...t(0), ...t(6), b, ...t(1), ...t(6), b, ...O(!0, 0), ...De(1.75), ...t(2), ...t(6), b, ...O(!0, 0), ue(!0), de(!0), ...ne(!0, 0), ...t(4), ...g(1), b, ...s(4)])];
  return Fe([[3, pe], [1, dt]], r);
}
const tt = /* @__PURE__ */ new Map();
function Ue(r = 32) {
  const e = Math.max(4, Math.min(512, Math.trunc(r))), a = tt.get(e);
  if (a) return a;
  const i = [{ name: "gemm_f64_naive_ijk", body: Je(!0) }, { name: "gemm_f64_reordered_ikj", body: Ze(!0) }, { name: "gemm_f64_tiled_b32", body: Qe(!0, e) }, { name: "gemm_f64_simd128", body: et(!0, e) }, { name: "gemm_f32_naive_ijk", body: Je(!1) }, { name: "gemm_f32_reordered_ikj", body: Ze(!1) }, { name: "gemm_f32_tiled_b32", body: Qe(!1, e) }, { name: "gemm_f32_simd128", body: et(!1, e) }, { name: "stream_triad_f64", body: Gt() }], n = Me(1, [1, 96, 4, pe, pe, pe, pe, 0]), d = Me(2, [1, ...Te("env"), ...Te("memory"), 2, 0, ...E(1)]), c = Me(3, [...E(i.length), ...i.map(() => 0)]), l = Me(7, [...E(i.length), ...i.flatMap((m, o) => [...Te(m.name), 0, ...E(o)])]), p = Me(10, [...E(i.length), ...i.flatMap((m) => m.body)]), u = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, ...n, ...d, ...c, ...l, ...p]);
  return tt.set(e, u), u;
}
function Tt(r, e) {
  return `gemm_${r}_${e}`;
}
function rt(r, e = 32) {
  const a = Ue(e), i = new WebAssembly.Module(a), n = new WebAssembly.Instance(i, { env: { memory: r } });
  return { bytes: a, exports: n.exports };
}
const at = `'use strict';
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
class zt {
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
  constructor(e = {}) {
    this.options = e, this.wasmBytes = Ue();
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
    const e = this.options.calibrateBandwidth ?? !0, a = this.trySpawnWorker();
    if (a) try {
      const n = this.nextRequestId++, d = new Promise((p, u) => {
        this.pending.set(n, { resolve: (m) => p(m), reject: u });
      }), c = this.wasmBytes.slice();
      a.postMessage({ type: "init", id: n, wasmBytes: c.buffer, calibrateBandwidth: e }, [c.buffer]);
      const l = await d;
      this.worker = a, this.calibratedBwGBps = l.calibratedBandwidthGBps;
      return;
    } catch {
      a.terminate(), this.revokeBlobUrl();
    }
    this.inlineMemory = new WebAssembly.Memory({ initial: 128 });
    const i = rt(this.inlineMemory, 32);
    this.inlineExports = i.exports, this.inlineExportsByTile.set(32, i.exports), e && (this.calibratedBwGBps = this.measureInlineStreamBandwidth());
  }
  trySpawnWorker() {
    if (this.options.workerFactory) {
      const e = this.options.workerFactory(at);
      return this.attachWorkerListeners(e), e;
    }
    if (typeof globalThis.Worker == "function" && typeof globalThis.Blob == "function" && typeof URL < "u" && typeof URL.createObjectURL == "function") try {
      const e = new Blob([at], { type: "application/javascript" });
      this.blobUrl = URL.createObjectURL(e);
      const a = new globalThis.Worker(this.blobUrl);
      return this.attachWorkerListeners(a), a;
    } catch {
      return this.revokeBlobUrl(), null;
    }
    return null;
  }
  attachWorkerListeners(e) {
    e.onmessage = (a) => {
      const i = a.data;
      if (!i || typeof i.id != "number") return;
      const n = this.pending.get(i.id);
      n && (this.pending.delete(i.id), i.type === "error" ? n.reject(new Error(i.message)) : n.resolve(i));
    }, e.onerror = (a) => {
      const i = new Error(a.message ?? "Dedicated Wasm Worker error");
      for (const [, n] of this.pending) n.reject(i);
      this.pending.clear();
    };
  }
  ensureInlineCapacity(e) {
    const a = this.inlineMemory, i = a.buffer.byteLength;
    return e > i && a.grow(Math.ceil((e - i) / 65536)), a;
  }
  measureInlineStreamBandwidth() {
    const e = this.ensureInlineCapacity(3145792), a = this.inlineExports, i = 0, n = 1048576, d = 1048576 * 2;
    new Float64Array(e.buffer, n, 131072).fill(1.25), new Float64Array(e.buffer, d, 131072).fill(0.5), a.stream_triad_f64(i, n, d, 131072);
    const c = [];
    for (let p = 0; p < 5; p++) {
      const u = performance.now();
      a.stream_triad_f64(i, n, d, 131072), c.push(performance.now() - u);
    }
    c.sort((p, u) => p - u);
    const l = Math.max(c[2], 0.01);
    return 3 * 1048576 / (l * 1e6);
  }
  async run(e) {
    if (await this.ready(), this.disposed) throw new Error("CpuWasmRunner has been disposed");
    const a = e.tileSize ?? 32, i = Ue(a), n = Tt(e.precision, e.kernelId), d = Math.max(1, Math.trunc(e.warmupRuns)), c = Math.max(5, Math.trunc(e.timedRuns)), l = e.precision === "f64";
    if (this.worker) {
      const B = this.nextRequestId++, P = l ? e.aF64.slice() : Float32Array.from(e.aF64), M = l ? e.bF64.slice() : Float32Array.from(e.bF64), A = this.workerLoadedTiles.has(a) ? null : i.slice(), N = await new Promise((S, C) => {
        this.pending.set(B, { resolve: ($) => S($), reject: C });
        const W = [P.buffer, M.buffer];
        A && W.push(A.buffer), this.worker.postMessage({ type: "run", id: B, exportName: n, precision: e.precision, n: e.n, tileSize: a, wasmBytes: A ? A.buffer : void 0, aBuffer: P.buffer, bBuffer: M.buffer, warmupRuns: d, timedRuns: c }, W);
      });
      return this.workerLoadedTiles.add(a), { cOutput: l ? new Float64Array(N.cBuffer) : new Float32Array(N.cBuffer), samplesMs: N.samplesMs, warmupRuns: N.warmups, executionContext: "dedicated-worker", wasmByteLength: i.byteLength };
    }
    const p = e.n * e.n, u = Math.ceil(p * (l ? 8 : 4) / 16) * 16, m = this.ensureInlineCapacity(u * 3 + 64), o = 0, k = u, y = u * 2;
    l ? (new Float64Array(m.buffer, o, p).set(e.aF64), new Float64Array(m.buffer, k, p).set(e.bF64)) : (new Float32Array(m.buffer, o, p).set(e.aF64), new Float32Array(m.buffer, k, p).set(e.bF64));
    let h = this.inlineExportsByTile.get(a);
    h || (h = rt(m, a).exports, this.inlineExportsByTile.set(a, h));
    const v = h[n];
    for (let B = 0; B < d; B++) v(o, k, y, e.n);
    const x = [];
    for (let B = 0; B < c; B++) {
      const P = performance.now();
      v(o, k, y, e.n), x.push(performance.now() - P);
    }
    return { cOutput: l ? new Float64Array(m.buffer, y, p).slice() : new Float32Array(m.buffer, y, p).slice(), samplesMs: x, warmupRuns: d, executionContext: "inline-wasm", wasmByteLength: i.byteLength };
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
    const e = new Error("CpuWasmRunner disposed");
    for (const [, a] of this.pending) a.reject(e);
    this.pending.clear();
  }
}
const pt = [8, 16, 32, 64, 128], ie = { MAP_READ: 1, COPY_SRC: 4, COPY_DST: 8, UNIFORM: 64, STORAGE: 128 }, it = 1;
class Ie extends Error {
  diagnostics;
  constructor(e, a) {
    super(e), this.name = "WgslCompilationError", this.diagnostics = a;
  }
}
function Wt(r) {
  const e = r.replace(/\/\/[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, ""), a = e.match(/@workgroup_size\(\s*(\d+)u?(?:\s*,\s*(\d+)u?(?:\s*,\s*(\d+)u?)?)?\s*\)/), i = a?.[1] ? Math.max(1, Number.parseInt(a[1], 10)) : 16, n = a?.[2] ? Math.max(1, Number.parseInt(a[2], 10)) : 16, d = a?.[3] ? Math.max(1, Number.parseInt(a[3], 10)) : 1;
  return { entryPoint: e.match(/@compute(?:\s+@workgroup_size\([^)]*\))?\s+fn\s+([A-Za-z_]\w*)/)?.[1] ?? "main", workgroupX: i, workgroupY: n, workgroupZ: d };
}
function Dt(r) {
  return r ? [r.description, r.device, r.vendor, r.architecture].filter((e) => !!(e && e.trim()))[0] ?? "WebGPU Adapter" : "WebGPU Adapter";
}
class Kt {
  injectedGpu;
  device = null;
  status = { available: !1, adapterLabel: "Probing WebGPU…" };
  probePromise = null;
  disposed = !1;
  constructor(e = {}) {
    this.injectedGpu = e.gpu;
  }
  get supportStatus() {
    return this.status;
  }
  async probe() {
    return this.probePromise || (this.probePromise = this.initDevice()), this.probePromise;
  }
  async initDevice() {
    const e = this.injectedGpu !== void 0 ? this.injectedGpu : globalThis.navigator?.gpu ?? null;
    if (!e || typeof e.requestAdapter != "function") return this.status = { available: !1, adapterLabel: "WebGPU unavailable", reason: "navigator.gpu is not exposed in this browser or headless runtime (CPU Wasm SIMD128 active)." }, this.status;
    try {
      const a = await e.requestAdapter({ powerPreference: "high-performance" });
      if (!a) return this.status = { available: !1, adapterLabel: "No WebGPU adapter", reason: "Browser exposes navigator.gpu, but no compatible GPU adapter was returned." }, this.status;
      let i = a.info;
      if (!i && typeof a.requestAdapterInfo == "function") try {
        i = await a.requestAdapterInfo();
      } catch {
      }
      return this.device = await a.requestDevice(), this.status = { available: !0, adapterLabel: Dt(i) }, this.status;
    } catch (a) {
      return this.status = { available: !1, adapterLabel: "WebGPU initialization failed", reason: a instanceof Error ? a.message : String(a) }, this.status;
    }
  }
  async run(e) {
    const a = await this.probe();
    if (this.disposed) throw new Error("WebGpuRunner has been disposed");
    if (!a.available || !this.device) throw new Error(a.reason ?? "WebGPU is not available on this device");
    const i = this.device, n = Wt(e.wgslSource), d = performance.now();
    i.pushErrorScope?.("validation");
    const c = i.createShaderModule({ code: e.wgslSource }), l = [];
    if (typeof c.getCompilationInfo == "function") {
      const S = await c.getCompilationInfo();
      for (const C of S.messages) l.push({ severity: C.type, line: C.lineNum, column: C.linePos, message: C.message });
    }
    const p = l.find((S) => S.severity === "error");
    if (p) throw await i.popErrorScope?.(), new Ie(`WGSL compile error (line ${p.line}:${p.column}): ${p.message}`, l);
    let u;
    try {
      typeof i.createComputePipelineAsync == "function" ? u = await i.createComputePipelineAsync({ layout: "auto", compute: { module: c, entryPoint: n.entryPoint } }) : u = i.createComputePipeline({ layout: "auto", compute: { module: c, entryPoint: n.entryPoint } });
    } catch (S) {
      await i.popErrorScope?.();
      const C = S instanceof Error ? S.message : String(S);
      throw new Ie(C, [...l, { severity: "error", line: 1, column: 1, message: C }]);
    }
    const m = await i.popErrorScope?.();
    if (m) throw new Ie(m.message, [...l, { severity: "error", line: 1, column: 1, message: m.message }]);
    const o = performance.now() - d, k = e.n * e.n, y = Math.max(16, k * 4), h = Float32Array.from(e.aF64), v = Float32Array.from(e.bF64), x = new Uint32Array([e.n, 0, 0, 0]), B = i.createBuffer({ size: 16, usage: ie.UNIFORM | ie.COPY_DST }), P = i.createBuffer({ size: y, usage: ie.STORAGE | ie.COPY_DST }), M = i.createBuffer({ size: y, usage: ie.STORAGE | ie.COPY_DST }), A = i.createBuffer({ size: y, usage: ie.STORAGE | ie.COPY_SRC | ie.COPY_DST }), N = i.createBuffer({ size: y, usage: ie.MAP_READ | ie.COPY_DST });
    try {
      i.queue.writeBuffer(B, 0, x), i.queue.writeBuffer(P, 0, h), i.queue.writeBuffer(M, 0, v);
      const S = i.createBindGroup({ layout: u.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: B } }, { binding: 1, resource: { buffer: P } }, { binding: 2, resource: { buffer: M } }, { binding: 3, resource: { buffer: A } }] }), C = Math.ceil(e.n / n.workgroupX), W = Math.ceil(e.n / n.workgroupY), $ = Math.max(1, Math.trunc(e.warmupRuns)), D = Math.max(5, Math.trunc(e.timedRuns)), q = async () => {
        const L = i.createCommandEncoder(), V = L.beginComputePass();
        V.setPipeline(u), V.setBindGroup(0, S), V.dispatchWorkgroups(C, W, 1), V.end(), typeof i.queue.onSubmittedWorkDone == "function" ? (i.queue.submit([L.finish()]), await i.queue.onSubmittedWorkDone()) : (L.copyBufferToBuffer(A, 0, N, 0, 16), i.queue.submit([L.finish()]), await N.mapAsync(it), N.unmap());
      };
      for (let L = 0; L < $; L++) await q();
      const G = [];
      for (let L = 0; L < D; L++) {
        const V = performance.now();
        await q(), G.push(performance.now() - V);
      }
      const K = i.createCommandEncoder();
      K.copyBufferToBuffer(A, 0, N, 0, k * 4), i.queue.submit([K.finish()]), await N.mapAsync(it);
      const H = new Float32Array(N.getMappedRange(), 0, k).slice();
      return N.unmap(), { cOutput: H, samplesMs: G, warmupRuns: $, shaderCompileMs: o, diagnostics: l };
    } finally {
      B.destroy(), P.destroy(), M.destroy(), A.destroy(), N.destroy();
    }
  }
  dispose() {
    this.disposed || (this.disposed = !0, this.device?.destroy?.(), this.device = null);
  }
}
function Ce(r) {
  return r === "wgsl_naive" || r === "wgsl_workgroup_tiled";
}
function ze(r, e = 32) {
  return r !== void 0 && pt.includes(r) ? r : e;
}
function ot(r, e) {
  return r.id === "tiled_b32" ? e === 32 ? "tiled_b32" : `tiled_b${e}` : r.id === "simd128" ? e === 32 ? "simd128" : `simd128_b${e}` : r.shortLabel;
}
function Ot() {
  try {
    const r = globalThis.localStorage;
    if (r && typeof r.getItem == "function" && typeof r.setItem == "function") return r;
  } catch {
  }
  return null;
}
class Ut {
  presets = Ct;
  mission;
  cpuRunner;
  webgpuRunner;
  ceilingOverrides;
  storagePrefix;
  storage;
  listeners = /* @__PURE__ */ new Set();
  datasetCache = /* @__PURE__ */ new Map();
  selectedKernelId;
  precision;
  n;
  tileSize;
  warmupRuns;
  timedRuns;
  wgslSources;
  running = !1;
  history = [];
  lastError = null;
  nextRunId = 1;
  readyPromise = null;
  constructor(e = {}) {
    this.mission = e.mission ?? null, this.storagePrefix = e.storageKeyPrefix ?? null, this.storage = this.storagePrefix !== null ? e.storage !== void 0 ? e.storage : Ot() : null;
    const a = this.loadPersistedKnobs(), i = e.initialKernelId ?? a?.kernelId ?? this.mission?.initialKernelId ?? "naive_ijk";
    this.selectedKernelId = this.presets.some((l) => l.id === i) ? i : "naive_ijk";
    const n = this.getPreset(this.selectedKernelId), d = e.initialPrecision ?? a?.precision ?? this.mission?.initialPrecision ?? "f64";
    this.precision = n.supportedPrecisions.includes(d) ? d : n.supportedPrecisions[0];
    const c = e.initialMatrixSize ?? a?.n ?? this.mission?.initialMatrixSize ?? 256;
    this.n = Math.max(1, Math.min(1024, Math.trunc(c))), this.tileSize = ze(e.initialTileSize ?? a?.tileSize ?? this.mission?.initialTileSize, 32), this.warmupRuns = Math.max(1, Math.trunc(e.warmupRuns ?? 2)), this.timedRuns = Math.max(5, Math.trunc(e.timedRuns ?? 7)), this.wgslSources = { wgsl_naive: this.loadPersistedWgsl("wgsl_naive") ?? Pe.wgsl_naive, wgsl_workgroup_tiled: this.loadPersistedWgsl("wgsl_workgroup_tiled") ?? Pe.wgsl_workgroup_tiled }, this.ceilingOverrides = e.ceilingOverrides, this.cpuRunner = new zt({ workerFactory: e.workerFactory, calibrateBandwidth: e.calibrateBandwidth ?? !0 }), this.webgpuRunner = new Kt({ gpu: e.gpu });
  }
  get state() {
    return { selectedKernelId: this.selectedKernelId, precision: this.precision, n: this.n, tileSize: this.tileSize, warmupRuns: this.warmupRuns, timedRuns: this.timedRuns, wgslSources: { ...this.wgslSources }, running: this.running, webgpu: this.webgpuRunner.supportStatus, history: [...this.history], lastError: this.lastError, wasmByteLength: this.cpuRunner.wasmByteLength };
  }
  async ready() {
    return this.readyPromise || (this.readyPromise = Promise.all([this.cpuRunner.ready(), this.webgpuRunner.probe()]).then(() => {
      this.emit();
    })), this.readyPromise;
  }
  selectKernel(e) {
    const a = this.getPreset(e);
    this.selectedKernelId = a.id, a.supportedPrecisions.includes(this.precision) || (this.precision = a.supportedPrecisions[0]), this.lastError = null, this.savePersistedKnobs(), this.emit();
  }
  setPrecision(e) {
    this.getPreset(this.selectedKernelId).supportedPrecisions.includes(e) && (this.precision = e, this.savePersistedKnobs(), this.emit());
  }
  setMatrixSize(e) {
    const a = Math.max(1, Math.min(1024, Math.trunc(e)));
    Number.isFinite(a) && (this.n = a, this.savePersistedKnobs(), this.emit());
  }
  setTileSize(e) {
    const a = ze(e, this.tileSize);
    this.tileSize = a, this.lastError = null, this.savePersistedKnobs(), this.emit();
  }
  setWgslSource(e, a) {
    this.wgslSources[e] = a, this.lastError = null, this.savePersistedWgsl(e, a), this.emit();
  }
  resetWgslSource(e) {
    e ? (this.wgslSources[e] = Pe[e], this.removePersistedWgsl(e)) : (this.wgslSources = { ...Pe }, this.removePersistedWgsl("wgsl_naive"), this.removePersistedWgsl("wgsl_workgroup_tiled")), this.lastError = null, this.emit();
  }
  evaluateMission() {
    return this.mission ? this.mission.evaluate(this.state) : null;
  }
  clearHistory() {
    this.history = [], this.lastError = null, this.emit();
  }
  async run(e = {}) {
    await this.ready();
    const a = e.kernelId ?? this.selectedKernelId, i = this.getPreset(a), n = e.precision ?? this.precision, d = i.supportedPrecisions.includes(n) ? n : i.supportedPrecisions[0], c = Math.max(1, Math.min(1024, Math.trunc(e.n ?? this.n))), l = ze(e.tileSize, this.tileSize), p = Math.max(1, Math.trunc(e.warmupRuns ?? this.warmupRuns)), u = Math.max(5, Math.trunc(e.timedRuns ?? this.timedRuns));
    this.selectedKernelId = a, this.precision = d, this.n = c, this.tileSize = l, this.savePersistedKnobs(), this.running = !0, this.lastError = null, this.emit();
    try {
      const m = this.getOrComputeDataset(c), o = Ce(a) ? e.wgslSource ?? this.wgslSources[a] : void 0;
      Ce(a) && e.wgslSource !== void 0 && (this.wgslSources[a] = e.wgslSource, this.savePersistedWgsl(a, e.wgslSource));
      let k, y, h, v, x, B, P;
      if (Ce(a)) {
        const L = await this.webgpuRunner.run({ wgslSource: o, n: c, aF64: m.a, bF64: m.b, warmupRuns: p, timedRuns: u });
        k = L.cOutput, y = L.samplesMs, h = L.warmupRuns, v = "webgpu-device", B = L.shaderCompileMs, P = L.diagnostics;
      } else {
        const L = await this.cpuRunner.run({ kernelId: a, precision: d, n: c, tileSize: l, aF64: m.a, bF64: m.b, warmupRuns: p, timedRuns: u });
        k = L.cOutput, y = L.samplesMs, h = L.warmupRuns, v = L.executionContext, x = L.wasmByteLength;
      }
      const M = xt(y, c, h), A = vt(k, m.referenceF64, d), { layout: N, effectiveBytes: S, arithmeticIntensity: C } = We(a, d, c, { tileSize: l, wgslSource: o }), W = this.nextRunId++, $ = ot(i, l), D = this.computeActiveCeilings(i.backend, d, M.gflops, C), q = Ee({ runId: W, kernelId: a, label: $, backend: i.backend, precision: d, n: c, arithmeticIntensity: C, effectiveBytes: S, flops: M.flops, gflops: M.gflops, passedAccuracy: A.passed, isLatest: !0, ceilings: D }), G = this.findBaselineGflops(i.backend, d, c, a, M.gflops), K = G > 0 ? M.gflops / G : 1, H = { runId: W, kernelId: a, label: $, backend: i.backend, precision: d, n: c, tileSize: l, timing: M, accuracy: A, rooflinePoint: q, memoryLayout: N, executionContext: v, wasmByteLength: x, shaderCompileMs: B, wgslDiagnostics: P, speedupVsBaseline: K };
      return this.history.push(H), this.recomputeHistoryRooflineAndSpeedups(), this.history.at(-1);
    } catch (m) {
      const o = m instanceof Ie || m instanceof Error ? m.message : String(m);
      throw this.lastError = o, m;
    } finally {
      this.running = !1, this.emit();
    }
  }
  async runLadder(e) {
    await this.ready();
    const a = (e ?? (Ce(this.selectedKernelId) ? "webgpu" : "wasm-cpu")) === "webgpu" ? ["wgsl_naive", "wgsl_workgroup_tiled"] : ["naive_ijk", "reordered_ikj", "tiled_b32", "simd128"], i = [];
    for (const n of a) {
      const d = await this.run({ kernelId: n });
      i.push(d);
    }
    return i;
  }
  panels() {
    const e = this.history.at(-1), a = this.getPreset(this.selectedKernelId), i = Ce(this.selectedKernelId) ? this.wgslSources[this.selectedKernelId] : void 0, n = We(this.selectedKernelId, this.precision, this.n, { tileSize: this.tileSize, wgslSource: i }), d = this.computeActiveCeilings(a.backend, this.precision), c = { id: "timing", kind: "table", title: "Execution Timing & Throughput", subtitle: `Warmup ${this.warmupRuns}× + ${this.timedRuns}× performance.now() runs · 2N³ = ${(2 * this.n ** 3).toLocaleString("en-US")} FLOPs`, columns: ["Kernel", "Track", "Prec", "N", "Median", "±Std", "GFLOP/s", "Speedup"], rows: [...this.history].reverse().map((h, v) => ({ cells: [h.label, h.backend === "webgpu" ? "WebGPU" : "Wasm", h.precision.toUpperCase(), String(h.n), `${h.timing.medianMs.toFixed(2)} ms`, `±${h.timing.stdDevMs.toFixed(2)}`, h.timing.gflops.toFixed(2), `${h.speedupVsBaseline.toFixed(2)}×`], tone: h.accuracy.passed ? v === 0 || h.speedupVsBaseline >= 2 ? "good" : "neutral" : "bad" })), emptyText: 'No kernel runs recorded yet. Click "Run Kernel" or "Run Optimization Ladder".', latest: e?.timing }, l = { id: "accuracy", kind: "fields", title: "Numerical Accuracy (vs FP64 Reference)", subtitle: "Frobenius relative error ||C − C_ref||_F / ||C_ref||_F", latest: e?.accuracy, fields: e ? [{ key: "Verification Verdict", value: e.accuracy.passed ? `PASS (${e.precision.toUpperCase()} < ${e.accuracy.threshold.toExponential(0)})` : `FAIL (exceeded ${e.accuracy.threshold.toExponential(0)})`, tone: e.accuracy.passed ? "good" : "bad" }, { key: "Frobenius Rel Error", value: e.accuracy.frobeniusRelError.toExponential(3), tone: e.accuracy.passed ? "good" : "bad" }, { key: "Max |C_ij − C_ref,ij|", value: e.accuracy.maxAbsError.toExponential(3) }, { key: "Reference ||C_ref||_F", value: e.accuracy.referenceFrobeniusNorm.toFixed(4), sub: `Golden FP64 ikj reference (${e.n}×${e.n})` }] : [{ key: "Verification Verdict", value: "Pending first kernel run", tone: "warn" }, { key: "Acceptance Thresholds", value: "FP64 < 1e-12 · FP32 < 1e-5" }] }, p = this.history.map((h, v) => Ee({ runId: h.runId, kernelId: h.kernelId, label: h.label, backend: h.backend, precision: h.precision, n: h.n, arithmeticIntensity: h.rooflinePoint.arithmeticIntensity, effectiveBytes: h.rooflinePoint.effectiveBytes, flops: h.timing.flops, gflops: h.timing.gflops, passedAccuracy: h.accuracy.passed, isLatest: v === this.history.length - 1, ceilings: d })), u = p.at(-1), m = { id: "roofline", kind: "roofline", title: "Roofline Model (I, GFLOP/s)", subtitle: `Peak BW ${d.peakBandwidthGBps.toFixed(1)} GB/s · Ridge I* = ${d.ridgePointFlopsPerByte.toFixed(2)} FLOP/B`, ceilings: d, points: p, fields: [{ key: "Memory Bandwidth Ceiling", value: `${d.peakBandwidthGBps.toFixed(1)} GB/s`, sub: d.calibratedFromHardware ? "STREAM triad calibrated" : "Reference profile" }, { key: "Compute Roof (Active)", value: `${d.activeComputePeakGflops.toFixed(1)} GFLOP/s` }, { key: "Ridge Point (I*)", value: `${d.ridgePointFlopsPerByte.toFixed(2)} FLOP/Byte` }, { key: "Current Regime", value: u ? `${u.regime} (I = ${u.arithmeticIntensity.toFixed(2)} FLOP/B · ${u.pctOfRoof.toFixed(0)}% of roof)` : `Projected I = ${n.arithmeticIntensity.toFixed(2)} FLOP/B`, tone: u?.regime === "compute-bound" ? "good" : "warn" }] }, o = n.layout, k = o.localityPattern === "l1-spill-to-l2", y = { id: "memory-layout", kind: "memory-layout", title: "Memory Layout & Cache Locality", subtitle: `${ot(a, this.tileSize)} · ${this.n}×${this.n} ${this.precision.toUpperCase()} (${te(o.totalFootprintBytes)} total A+B+C)`, layout: o, fields: [{ key: "Loop / Dispatch Order", value: o.loopOrder }, { key: "Inner Access (A / B)", value: `A: ${o.strideA} · B: ${o.strideB}`, tone: o.localityPattern === "strided-cache-thrash" || o.localityPattern === "global-vram-naive" || k ? "warn" : "good" }, { key: "Tile / Register Blocking", value: `${o.tileShape} (${o.vectorLanes} lane${o.vectorLanes === 1 ? "" : "s"})`, tone: k ? "warn" : "neutral" }, { key: "Active Tile Working Set", value: o.tileWorkingSetBytes > 0 ? k ? `${te(o.tileWorkingSetBytes)} (exceeds 48 KiB L1d → L2 spill!)` : `${te(o.tileWorkingSetBytes)} (vs 32–48 KiB L1d / SRAM)` : `${te(o.totalFootprintBytes)} uncached global stream`, tone: o.tileWorkingSetBytes > 0 ? o.tileWorkingSetBytes <= he ? "good" : "warn" : "neutral" }, { key: "Operational Intensity (I)", value: `${n.arithmeticIntensity.toFixed(2)} FLOP/Byte` }] };
    return [c, l, m, y];
  }
  subscribe(e) {
    return this.listeners.add(e), () => {
      this.listeners.delete(e);
    };
  }
  dispose() {
    this.listeners.clear(), this.datasetCache.clear(), this.cpuRunner.dispose(), this.webgpuRunner.dispose();
  }
  emit() {
    for (const e of this.listeners) e();
  }
  knobsStorageKey() {
    return this.storagePrefix ? this.mission ? `${this.storagePrefix}:knobs:${this.mission.id}` : `${this.storagePrefix}:knobs` : null;
  }
  wgslStorageKey(e) {
    return this.storagePrefix ? `${this.storagePrefix}:wgsl:${e}` : null;
  }
  loadPersistedKnobs() {
    const e = this.knobsStorageKey();
    if (!this.storage || !e) return null;
    try {
      const a = this.storage.getItem(e);
      return a ? JSON.parse(a) : null;
    } catch {
      return null;
    }
  }
  savePersistedKnobs() {
    const e = this.knobsStorageKey();
    if (!(!this.storage || !e)) try {
      const a = { kernelId: this.selectedKernelId, precision: this.precision, n: this.n, tileSize: this.tileSize };
      this.storage.setItem(e, JSON.stringify(a));
    } catch {
    }
  }
  loadPersistedWgsl(e) {
    const a = this.wgslStorageKey(e);
    if (!this.storage || !a) return null;
    try {
      return this.storage.getItem(a);
    } catch {
      return null;
    }
  }
  savePersistedWgsl(e, a) {
    const i = this.wgslStorageKey(e);
    if (!(!this.storage || !i)) try {
      a === Pe[e] ? this.storage.removeItem(i) : this.storage.setItem(i, a);
    } catch {
    }
  }
  removePersistedWgsl(e) {
    const a = this.wgslStorageKey(e);
    if (!(!this.storage || !a)) try {
      this.storage.removeItem(a);
    } catch {
    }
  }
  getPreset(e) {
    const a = this.presets.find((i) => i.id === e);
    if (!a) throw new Error(`Unknown kernel preset "${e}"`);
    return a;
  }
  getOrComputeDataset(e) {
    const a = this.datasetCache.get(e);
    if (a) return a;
    const { a: i, b: n } = yt(e), d = wt(i, n, e), c = { n: e, a: i, b: n, referenceF64: d };
    return this.datasetCache.set(e, c), c;
  }
  findBaselineGflops(e, a, i, n, d) {
    const c = e === "webgpu" ? "wgsl_naive" : "naive_ijk", l = this.history.find((o) => o.kernelId === c && o.precision === a && o.n === i);
    if (l) return l.timing.gflops;
    if (n === c && a === "f64") return d;
    const p = this.history.find((o) => o.kernelId === c && o.n === i);
    if (p) return p.timing.gflops;
    if (n === c) return d;
    const u = this.history.find((o) => o.backend === e && o.precision === a && o.n === i);
    if (u) return u.timing.gflops;
    const m = this.history.find((o) => o.backend === e && o.n === i);
    return m ? m.timing.gflops : d;
  }
  computeActiveCeilings(e, a, i, n) {
    let d = null, c = null, l = this.cpuRunner.calibratedBandwidthGBps ?? 0;
    for (const u of this.history) if (u.backend === "wasm-cpu" && u.precision === a && (d === null || u.timing.gflops > d) && (d = u.timing.gflops), u.backend === "webgpu" && (c === null || u.timing.gflops > c) && (c = u.timing.gflops), u.rooflinePoint.arithmeticIntensity <= 2.5) {
      const m = u.timing.gflops / Math.max(u.rooflinePoint.arithmeticIntensity, 0.05);
      m > l && (l = m * 1.08);
    }
    i !== void 0 && (e === "webgpu" ? c = Math.max(c ?? 0, i) : d = Math.max(d ?? 0, i), n !== void 0 && n <= 2.5 && (l = Math.max(l, i / Math.max(n, 0.05) * 1.08)));
    const p = this.cpuRunner.calibratedBandwidthGBps !== null ? Math.max(this.cpuRunner.calibratedBandwidthGBps, l) : l > 0 ? l : null;
    return _t({ backend: e, precision: a, calibratedBandwidthGBps: p, observedSimdGflops: d, observedWebGpuGflops: c, overrides: this.ceilingOverrides });
  }
  recomputeHistoryRooflineAndSpeedups() {
    this.history = this.history.map((e, a) => {
      const i = this.computeActiveCeilings(e.backend, e.precision), n = Ee({ runId: e.runId, kernelId: e.kernelId, label: e.label, backend: e.backend, precision: e.precision, n: e.n, arithmeticIntensity: e.rooflinePoint.arithmeticIntensity, effectiveBytes: e.rooflinePoint.effectiveBytes, flops: e.timing.flops, gflops: e.timing.gflops, passedAccuracy: e.accuracy.passed, isLatest: a === this.history.length - 1, ceilings: i }), d = this.findBaselineGflops(e.backend, e.precision, e.n, e.kernelId, e.timing.gflops);
      return { ...e, rooflinePoint: n, speedupVsBaseline: d > 0 ? e.timing.gflops / d : 1 };
    });
  }
}
function qt(r = {}) {
  return new Ut(r);
}
const Ht = [64, 128, 256, 384, 512], st = "sb-kernels-arena-styles";
function z(r) {
  return r.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function nt(r) {
  return z(r).replace(/`([^`]+)`/g, "<code>$1</code>");
}
function Vt(r) {
  if (r.getElementById(st)) return;
  const e = r.createElement("style");
  e.id = st, e.textContent = ht, r.head.appendChild(e);
}
function ve(r) {
  return r === "wgsl_naive" || r === "wgsl_workgroup_tiled";
}
async function Yt(r, e = {}) {
  Vt(r.ownerDocument);
  const a = !e.session, i = e.session ?? qt({ ...e, storageKeyPrefix: e.storageKeyPrefix === void 0 ? "hpc4-kernels" : e.storageKeyPrefix });
  await i.ready();
  const n = i.mission, d = e.chrome ?? "standalone", c = d === "standalone" ? "main" : "div", l = e.theme ? ` data-theme="${e.theme}"` : "", p = new AbortController(), u = { signal: p.signal }, m = (i.state.wasmByteLength / 1024).toFixed(1), o = i.presets.filter((f) => f.backend === "wasm-cpu"), k = i.presets.filter((f) => f.backend === "webgpu"), y = d === "standalone" ? `<header class="ka-topbar">
          <div class="ka-brand">
            <span class="ka-mark" aria-hidden="true"></span>
            <span class="ka-title">${z(e.title ?? (n ? "HPC4 Guided Kernel Lab" : "HPC4 Compute Kernel Arena"))}</span>
            <span class="ka-badge" data-tone="good">wasm32+simd128 · ${m} KB · Worker</span>
            <span class="ka-badge" data-role="webgpu-badge">WebGPU</span>
            <span class="ka-badge" data-role="accuracy-badge">FP64 / FP32 Reference</span>
            ${n ? `<span class="ka-badge" data-role="progress-badge" data-tone="warn">Checkpoints: 0 / ${n.checkpoints.length}</span>` : ""}
          </div>
          <div class="ka-actions">
            <button type="button" class="ka-btn ka-btn-primary" data-action="run-kernel">Run Kernel</button>
            <button type="button" class="ka-btn" data-action="run-ladder" title="Sweep all kernels on the active track and watch them climb the Roofline">Run Optimization Ladder</button>
            <button type="button" class="ka-btn" data-action="clear-history">Clear Runs</button>
          </div>
        </header>` : "", h = n ? `<section class="ka-brief" aria-label="Kernel lab brief">
        <div>
          <p class="ka-eyebrow">${z(n.eyebrow)}</p>
          <h2 class="ka-brief-title">${z(n.title)}</h2>
          <p class="ka-objective">${z(n.objective)}</p>
          <details class="ka-hints">
            <summary>Need a nudge? (${n.hints.length} progressive hints)</summary>
            <ol>
              ${n.hints.map((f) => `<li>${nt(f)}</li>`).join("")}
            </ol>
          </details>
        </div>
        <div>
          <ul class="ka-checkpoints" data-role="checkpoint-list" aria-label="Mission checkpoints"></ul>
          <div class="ka-complete-banner" data-role="complete-banner" hidden></div>
        </div>
      </section>` : "";
  r.innerHTML = `
    <div class="sb-root" data-chrome="${d}"${l}>
      <${c} class="ka-shell" data-chrome="${d}">
        ${y}
        ${h}
        <section class="ka-controls" aria-label="Kernel controls">
          <div class="ka-stepper">
            <span class="ka-group-label">CPU Wasm:</span>
            ${o.map((f) => `<button type="button" class="ka-preset-btn" data-backend="wasm-cpu" data-preset="${z(f.id)}" aria-pressed="false">${z(`${f.stepNumber}. ${f.shortLabel}`)}</button>`).join("")}
            <span class="ka-group-label" style="margin-left:6px">WebGPU WGSL:</span>
            ${k.map((f, _) => `<button type="button" class="ka-preset-btn" data-backend="webgpu" data-preset="${z(f.id)}" aria-pressed="false">${z(`G${_ + 1}. ${f.shortLabel}`)}</button>`).join("")}
          </div>
          <div class="ka-knobs">
            <div>
              <span class="ka-group-label">N:</span>
              <div class="ka-seg" role="group" aria-label="Matrix size N">
                ${Ht.map((f) => `<button type="button" class="ka-seg-btn" data-size="${f}" aria-pressed="false">${f}</button>`).join("")}
              </div>
            </div>
            <div title="Cache-blocking tile dimension B for Step 3 (tiled) and Step 4 (simd128) — try B=32 (fits L1d) vs B=128 (spills L1d)">
              <span class="ka-group-label">Tile B:</span>
              <div class="ka-seg" role="group" aria-label="CPU cache block size B">
                ${pt.map((f) => `<button type="button" class="ka-seg-btn" data-tile="${f}" aria-pressed="false">${f}</button>`).join("")}
              </div>
            </div>
            <div>
              <span class="ka-group-label">Precision:</span>
              <div class="ka-seg" role="group" aria-label="Floating point precision">
                <button type="button" class="ka-seg-btn" data-precision="f64" aria-pressed="false">FP64</button>
                <button type="button" class="ka-seg-btn" data-precision="f32" aria-pressed="false">FP32</button>
              </div>
            </div>
            ${d === "embedded" ? `<div class="ka-actions">
                    <button type="button" class="ka-btn ka-btn-primary" data-action="run-kernel">Run</button>
                    <button type="button" class="ka-btn" data-action="run-ladder">Run Ladder</button>
                    <button type="button" class="ka-btn" data-action="clear-history">Clear</button>
                  </div>` : ""}
          </div>
        </section>

        <div class="ka-grid">
          <section class="ka-left" aria-label="Kernel implementation">
            <div class="ka-pane-head">
              <span class="ka-pane-title" data-role="editor-title">Micro-Kernel Source</span>
              <div style="display:flex;align-items:center;gap:8px">
                <span class="ka-pane-meta" data-role="editor-meta"></span>
                <button type="button" class="ka-btn" data-action="reset-wgsl" style="padding:2px 7px;font-size:11px" hidden>Reset WGSL</button>
              </div>
            </div>
            <div class="ka-summary-strip">
              <p data-role="preset-summary"></p>
              <p class="ka-summary-hint" data-role="preset-hint"></p>
            </div>
            <textarea class="ka-code-editor" data-role="code-editor" spellcheck="false" aria-label="Kernel source code"></textarea>
            <div class="ka-error-banner" data-role="error-banner" hidden></div>
            <div class="ka-editor-foot">
              <span data-role="foot-left">Warmup + ≥5 performance.now() runs</span>
              <span data-role="foot-right">Ctrl/Cmd+Enter to run</span>
            </div>
          </section>

          <section class="ka-right" aria-label="Roofline and structured inspector panels">
            <div class="ka-roofline-card" data-panel="roofline">
              <div class="ka-card-head">
                <h3 data-role="roofline-title">Roofline Model (I, GFLOP/s)</h3>
                <span class="ka-card-sub" data-role="roofline-sub"></span>
              </div>
              <div data-role="roofline-svg-host"></div>
            </div>
            <div class="ka-panels" data-role="inspector-panels"></div>
          </section>
        </div>
      </${c}>
    </div>
  `;
  const v = r.querySelector('[data-role="webgpu-badge"]'), x = r.querySelector('[data-role="accuracy-badge"]'), B = r.querySelector('[data-role="progress-badge"]'), P = r.querySelector('[data-role="checkpoint-list"]'), M = r.querySelector('[data-role="complete-banner"]'), A = r.querySelector('[data-role="editor-title"]'), N = r.querySelector('[data-role="editor-meta"]'), S = r.querySelector('[data-action="reset-wgsl"]'), C = r.querySelector('[data-role="preset-summary"]'), W = r.querySelector('[data-role="preset-hint"]'), $ = r.querySelector('[data-role="code-editor"]'), D = r.querySelector('[data-role="error-banner"]'), q = r.querySelector('[data-role="foot-left"]'), G = r.querySelector('[data-role="roofline-title"]'), K = r.querySelector('[data-role="roofline-sub"]'), H = r.querySelector('[data-role="roofline-svg-host"]'), L = r.querySelector('[data-role="inspector-panels"]'), V = [...r.querySelectorAll('[data-action="run-kernel"]')], re = [...r.querySelectorAll('[data-action="run-ladder"]')], w = [...r.querySelectorAll('[data-action="clear-history"]')], T = [...r.querySelectorAll("[data-preset]")], J = [...r.querySelectorAll("[data-size]")], Q = [...r.querySelectorAll("[data-tile]")], ae = [...r.querySelectorAll("[data-precision]")];
  let le = !1, me = "", ce = !1;
  function _e(f, _, F) {
    const Y = f.rows.length ? `<table class="ka-table">
          <thead><tr>${f.columns.map((Z) => `<th>${z(Z)}</th>`).join("")}</tr></thead>
          <tbody>
            ${f.rows.map((Z) => `<tr data-tone="${Z.tone ?? "neutral"}">${Z.cells.map((be) => `<td>${z(be)}</td>`).join("")}</tr>`).join("")}
          </tbody>
        </table>` : `<p class="ka-empty">${z(f.emptyText)}</p>`, oe = (Z) => `<div class="ka-fields">
        ${Z.map((be) => `<div>
              <div class="ka-field-key">${z(be.key)}</div>
              <div class="ka-field-val" data-tone="${be.tone ?? "neutral"}">${z(be.value)}</div>
            </div>`).join("")}
      </div>`;
    return `
      <section class="ka-panel" data-panel="accuracy">
        <h3>${z(_.title)}</h3>
        <p class="ka-panel-sub">${z(_.subtitle)}</p>
        ${oe(_.fields)}
      </section>
      <section class="ka-panel" data-panel="memory-layout">
        <h3>${z(F.title)}</h3>
        <p class="ka-panel-sub">${z(F.subtitle)}</p>
        ${oe(F.fields)}
        <ul class="ka-notes">
          ${F.layout.notes.map((Z) => `<li>${z(Z)}</li>`).join("")}
        </ul>
      </section>
      <section class="ka-panel" data-panel="timing">
        <h3>${z(f.title)}</h3>
        <p class="ka-panel-sub">${z(f.subtitle)}</p>
        ${Y}
      </section>
    `;
  }
  function Se(f) {
    if (!f) return;
    const _ = f.checkpoints.filter((F) => F.passed).length;
    B && (B.textContent = `Checkpoints: ${_} / ${f.checkpoints.length}`, B.dataset.tone = f.completed ? "good" : "warn"), P && (P.innerHTML = f.checkpoints.map((F) => `<li class="ka-checkpoint" data-passed="${F.passed}">
            <span class="ka-check-icon" aria-hidden="true">${F.passed ? "✓" : "·"}</span>
            <div>
              <strong>${z(F.label)}</strong>
              <small>${nt(F.detail)}</small>
            </div>
          </li>`).join("")), M && (f.completed ? (M.hidden = !1, M.textContent = f.summary) : M.hidden = !0), f.completed && !ce ? (ce = !0, e.onComplete?.(f)) : f.completed || (ce = !1);
  }
  function $e() {
    const f = i.state, _ = i.presets.find((I) => I.id === f.selectedKernelId), F = ve(_.id), Y = _.id === "tiled_b32" || _.id === "simd128", oe = !F || f.webgpu.available;
    v && (f.webgpu.available ? (v.textContent = `WebGPU · ${f.webgpu.adapterLabel}`, v.dataset.tone = "good") : (v.textContent = "WebGPU N/A · CPU Wasm Active", v.dataset.tone = "neutral"));
    const Z = f.history.at(-1);
    x && (Z ? Z.accuracy.passed ? (x.textContent = `Verified: relErr ${Z.accuracy.frobeniusRelError.toExponential(2)}`, x.dataset.tone = "good") : (x.textContent = `Accuracy FAIL: ${Z.accuracy.frobeniusRelError.toExponential(2)}`, x.dataset.tone = "bad") : (x.textContent = "Ref: FP64 < 1e-12 · FP32 < 1e-5", x.dataset.tone = "neutral")), Se(i.evaluateMission());
    for (const I of T) I.setAttribute("aria-pressed", String(I.dataset.preset === f.selectedKernelId));
    for (const I of J) I.setAttribute("aria-pressed", String(Number(I.dataset.size) === f.n)), I.disabled = f.running;
    for (const I of Q) I.setAttribute("aria-pressed", String(Number(I.dataset.tile) === f.tileSize)), I.disabled = f.running || !Y;
    for (const I of ae) {
      const Ye = I.dataset.precision;
      I.setAttribute("aria-pressed", String(Ye === f.precision)), I.disabled = f.running || !_.supportedPrecisions.includes(Ye);
    }
    for (const I of V) I.disabled = f.running || !oe, I.textContent = f.running ? "Running…" : oe ? F ? "Compile & Run WGSL" : "Run Kernel" : "WebGPU Unavailable";
    for (const I of re) I.disabled = f.running || !oe;
    for (const I of w) I.disabled = f.running || f.history.length === 0;
    A.textContent = F ? `Live WebGPU Compute Shader · ${_.shortLabel}.wgsl` : Y ? `Freestanding C + SIMD128 Reference · ${_.shortLabel} (B=${f.tileSize}, ${f.precision.toUpperCase()}).c` : `Freestanding C + SIMD128 Reference · ${_.shortLabel} (${f.precision.toUpperCase()}).c`, N.textContent = F ? f.webgpu.available ? "Editable WGSL · compiled natively via GPUDevice" : "Read/Edit preview · navigator.gpu unavailable here" : `Synthesized to ${m} KB freestanding wasm32`, S.hidden = !F, C.textContent = _.summary, W.textContent = `Next step → ${_.optimizationHint}`, $.readOnly = !_.editable;
    const be = F ? _.id : `${_.id}:${f.tileSize}:${f.precision}`, He = F ? f.wgslSources[_.id] : Lt(_, f.tileSize, f.precision);
    (!le || me !== be) && ($.value !== He && ($.value = He), me = be);
    const Ve = f.lastError ?? (oe ? null : f.webgpu.reason ?? "WebGPU unavailable.");
    Ve ? (D.hidden = !1, D.textContent = Ve) : (D.hidden = !0, D.textContent = ""), q.textContent = `${f.warmupRuns} warmup + ${f.timedRuns} timed runs · 2N³ = ${(2 * f.n ** 3).toLocaleString("en-US")} FLOPs`;
    const Ne = i.panels(), mt = Ne.find((I) => I.id === "timing"), bt = Ne.find((I) => I.id === "accuracy"), Re = Ne.find((I) => I.id === "roofline"), ft = Ne.find((I) => I.id === "memory-layout"), gt = We(f.selectedKernelId, f.precision, f.n, { tileSize: f.tileSize, wgslSource: F ? f.wgslSources[_.id] : void 0 });
    G.textContent = Re.title, K.textContent = Re.subtitle, H.innerHTML = Ft(Re, { projectedIntensity: gt.arithmeticIntensity }), L.innerHTML = _e(mt, bt, ft);
  }
  async function ge() {
    const f = i.state.selectedKernelId;
    ve(f) && i.setWgslSource(f, $.value);
    const _ = await i.run();
    return e.onRunComplete?.(_), _;
  }
  async function ye() {
    const f = i.state.selectedKernelId;
    ve(f) && i.setWgslSource(f, $.value);
    const _ = await i.runLadder(), F = _.at(-1);
    return F && e.onRunComplete?.(F), _;
  }
  r.addEventListener("click", (f) => {
    const _ = f.target?.closest("button");
    if (!_) return;
    if (_.dataset.preset) {
      i.selectKernel(_.dataset.preset);
      return;
    }
    if (_.dataset.size) {
      i.setMatrixSize(Number(_.dataset.size));
      return;
    }
    if (_.dataset.tile) {
      i.setTileSize(Number(_.dataset.tile));
      return;
    }
    if (_.dataset.precision) {
      i.setPrecision(_.dataset.precision);
      return;
    }
    const F = _.dataset.action;
    if (F === "run-kernel") ge().catch(() => {
    });
    else if (F === "run-ladder") ye().catch(() => {
    });
    else if (F === "clear-history") i.clearHistory();
    else if (F === "reset-wgsl") {
      const Y = i.state.selectedKernelId;
      ve(Y) && (i.resetWgslSource(Y), $.value = i.state.wgslSources[Y]);
    }
  }, u), $.addEventListener("focus", () => {
    le = !0;
  }, u), $.addEventListener("blur", () => {
    le = !1;
  }, u), $.addEventListener("input", () => {
    const f = i.state.selectedKernelId;
    ve(f) && i.setWgslSource(f, $.value);
  }, u), $.addEventListener("keydown", (f) => {
    if ((f.ctrlKey || f.metaKey) && f.key === "Enter") {
      f.preventDefault(), ge().catch(() => {
      });
      return;
    }
    if (f.key === "Tab" && !$.readOnly) {
      f.preventDefault();
      const _ = $.selectionStart, F = $.selectionEnd;
      $.value = `${$.value.slice(0, _)}  ${$.value.slice(F)}`, $.selectionStart = $.selectionEnd = _ + 2;
      const Y = i.state.selectedKernelId;
      ve(Y) && i.setWgslSource(Y, $.value);
    }
  }, u);
  const we = i.subscribe(() => {
    $e();
  });
  return $e(), e.autoRunInitial && await ge().catch(() => {
  }), { session: i, runSelected: ge, runLadder: ye, dispose() {
    p.abort(), we(), a && i.dispose(), r.innerHTML = "";
  } };
}
const Xt = { id: "climb-the-roofline", eyebrow: "Guided Kernel Lab · Cache Blocking, SIMD128 & Roofline Physics", title: "Climb the GEMM Roofline from Cache Thrash to Vector Peak", summary: "Measure stride-N L1d cache thrashing, tune cache-blocking Tile B against the 48 KiB L1d ceiling, cross Ridge Point I* with 128-bit SIMD, and double lane throughput in FP32 or WebGPU shared SRAM.", objective: "Complete all 4 Roofline milestones at N ≥ 256 while keeping Frobenius relative error within strict verification bounds (< 1e-12 for FP64, < 1e-5 for FP32).", initialKernelId: "naive_ijk", initialPrecision: "f64", initialMatrixSize: 256, initialTileSize: 32, hints: ["Start by clicking `Run Kernel` on `1. naive_ijk` (`N = 256`, `FP64`) to anchor your memory-bound baseline (`I ≈ 0.25 FLOP/B`).", "Select `3. tiled_b32` (or `4. simd128`) and compare `Tile B = 32` (`24.0 KiB`, fits inside `48 KiB` L1d) against `Tile B = 128` (`384.0 KiB`, spills L1d to L2!). Watch both the Memory Layout panel and sustained GFLOP/s.", "Run `4. simd128` with an L1d-resident tile (`B = 16` or `32`, `N ≥ 256`) so 8 × 128-bit vector accumulators push Operational Intensity `I` past Ridge Point `I*` into the green `compute-bound` zone.", "Switch `Precision` from `FP64` to `FP32` and run `4. simd128` (`f32x4` packs 4 floats per 128-bit register instead of 2 doubles) — or run `G2. wgsl_tiled` on WebGPU — verifying `frobeniusRelError < 1e-5`."], checkpoints: [{ id: "measure-baseline", label: "Measure stride-N cache-thrashing baseline", detail: "Run `1. naive_ijk` at `N ≥ 256` to record the memory-bound dot-product baseline." }, { id: "explore-tile-sizes", label: "Compare Tile B sizes & fit working set inside 48 KiB L1d", detail: "Run `3. tiled_b32` or `4. simd128` at `N ≥ 256` across at least 2 different `Tile B` sizes, including one L1d-resident tile (`≤ 48 KiB`)." }, { id: "cross-ridge-simd", label: "Cross Ridge Point I* into the compute-bound regime", detail: "Reach `compute-bound` at `N ≥ 256` using `4. simd128` (`v128` register tile) or `G2. wgsl_tiled` with verified accuracy." }, { id: "double-lanes-fp32", label: "Double SIMD lane density in FP32 (or WebGPU var<workgroup>)", detail: "Run `4. simd128` in `FP32` (`f32x4`) or `G2. wgsl_tiled` at `N ≥ 256` with Frobenius relative error `< 1e-5`." }], evaluate(r) {
  const e = r.history.some((o) => o.kernelId === "naive_ijk" && o.n >= 256 && o.accuracy.passed), a = r.history.filter((o) => (o.kernelId === "tiled_b32" || o.kernelId === "simd128") && o.n >= 256 && o.accuracy.passed), i = new Set(a.map((o) => o.tileSize)), n = a.some((o) => o.memoryLayout.tileWorkingSetBytes > 0 && o.memoryLayout.tileWorkingSetBytes <= he), d = i.size >= 2 && n, c = r.history.some((o) => (o.kernelId === "simd128" || o.kernelId === "wgsl_workgroup_tiled") && o.n >= 256 && o.accuracy.passed && o.rooflinePoint.regime === "compute-bound"), l = r.history.some((o) => (o.kernelId === "simd128" || o.kernelId === "wgsl_workgroup_tiled") && o.precision === "f32" && o.n >= 256 && o.accuracy.passed), p = [{ ...this.checkpoints[0], passed: e }, { ...this.checkpoints[1], passed: d }, { ...this.checkpoints[2], passed: c }, { ...this.checkpoints[3], passed: l }], u = p.filter((o) => o.passed).length, m = u === p.length;
  return { completed: m, checkpoints: p, summary: m ? "Roofline climbed! You diagnosed stride-N L1d thrashing, sized tiles for the 48 KiB L1d budget, crossed Ridge Point I* with SIMD128, and doubled lane throughput in FP32." : `${u} / ${p.length} Roofline checkpoints complete` };
} };
export {
  kt as ACCURACY_THRESHOLDS,
  pt as CPU_TILE_SIZES,
  at as CPU_WASM_WORKER_SOURCE,
  zt as CpuWasmRunner,
  Pe as DEFAULT_WGSL_SOURCES,
  ie as GPU_BUFFER_USAGE,
  it as GPU_MAP_MODE_READ,
  ht as KERNEL_ARENA_CSS,
  Ct as KERNEL_PRESETS,
  Ut as KernelBenchmarkSession,
  he as L1D_CACHE_CAPACITY_BYTES,
  lt as WGSL_NAIVE_SHADER,
  ct as WGSL_WORKGROUP_TILED_SHADER,
  Kt as WebGpuRunner,
  Ie as WgslCompilationError,
  Bt as analyzeWgslSource,
  Ue as buildFreestandingGemmWasmBinary,
  Ee as buildRooflinePoint,
  Xt as climbTheRooflineMission,
  wt as computeReferenceGemmF64,
  _t as computeRooflineCeilings,
  xt as computeTimingStats,
  qt as createKernelSession,
  We as describeMemoryAndIntensity,
  yt as fillDeterministicMatricesF64,
  te as formatBytes,
  Lt as formatCpuKernelSource,
  Tt as getWasmGemmExportName,
  rt as instantiateFreestandingGemmWasm,
  Yt as mountKernelArena,
  Wt as parseWgslDispatchSpec,
  Ft as renderRooflineSvg,
  vt as verifyFrobeniusAccuracy
};
