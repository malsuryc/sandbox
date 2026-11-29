import { K as Fe, D as T, C as Ie, W as Be, c as Re, v as Le, d as ne, b as se, a as Ce, L as fe, f as ee, e as Me, g as _e, h as Ke, i as ke, j as Ge } from "./webgpu-runner.js";
import { A as Ve, k as Ye, G as Je, l as Qe, m as Xe, n as Ze, o as et, p as tt, q as rt, r as at, s as st, t as it } from "./webgpu-runner.js";
const ze = `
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
  background: var(--editor-bg);
  color: var(--editor-ink);
  outline: none;
  tab-size: 2;
}

.sb-root .ka-code-editor[readonly] {
  background: var(--surface-subtle);
  color: var(--editor-ink);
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
`;
function ie(a) {
  return a.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function be(a) {
  return a >= 100 ? String(Math.round(a)) : a >= 1 ? Number.isInteger(a) ? String(a) : a.toFixed(1) : a.toFixed(a < 0.2 ? 3 : 2).replace(/0+$/, "").replace(/\.$/, "");
}
function Ee(a, e = {}) {
  const { ceilings: r, points: s } = a;
  let l = 0.125, o = 32;
  for (const n of s) n.arithmeticIntensity < l * 1.15 && (l = Math.min(l, n.arithmeticIntensity * 0.75)), n.arithmeticIntensity > o * 0.85 && (o = Math.max(o, n.arithmeticIntensity * 1.35));
  e.projectedIntensity !== void 0 && (l = Math.min(l, e.projectedIntensity * 0.75), o = Math.max(o, e.projectedIntensity * 1.35)), o = Math.max(o, r.ridgePointFlopsPerByte * 2.4);
  let c = 0.5, b = Math.max(r.activeComputePeakGflops * 1.55, 64);
  for (const n of s) n.gflops > 0 && (c = Math.min(c, n.gflops * 0.65), b = Math.max(b, n.gflops * 1.45));
  c = Math.max(0.05, c);
  const x = Math.log10(l), p = Math.log10(o), m = Math.log10(c), i = Math.log10(b), v = (n) => {
    const $ = Math.max(l, Math.min(o, n));
    return 56 + (Math.log10($) - x) / (p - x) * 542;
  }, S = (n) => {
    const $ = Math.max(c, Math.min(b, n));
    return 252 - (Math.log10($) - m) / (i - m) * 230;
  }, g = [0.125, 0.25, 0.5, 1, 2, 4, 8, 16, 32, 64].filter((n) => n >= l && n <= o), w = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1e3, 2e3].filter((n) => n >= c && n <= b), P = r.ridgePointFlopsPerByte, K = v(P), L = S(r.activeComputePeakGflops), C = Math.min(r.peakBandwidthGBps * l, r.activeComputePeakGflops), I = v(l), E = S(C), M = v(o), B = Math.max(I, Math.min(M, K)), O = `${I.toFixed(1)},${E.toFixed(1)} ${B.toFixed(1)},${L.toFixed(1)} ${M.toFixed(1)},${L.toFixed(1)}`, f = r.cpuScalarPeakGflops > c && r.cpuScalarPeakGflops < r.activeComputePeakGflops * 0.85, _ = r.cpuScalarPeakGflops / r.peakBandwidthGBps, U = v(Math.max(l, _)), W = S(r.cpuScalarPeakGflops), G = s.filter((n) => n.gflops > 0), N = G.length >= 2 ? G.map((n) => `${v(n.arithmeticIntensity).toFixed(1)},${S(n.gflops).toFixed(1)}`).join(" ") : "", q = [...g.map((n) => {
    const $ = v(n).toFixed(1);
    return `<line x1="${$}" y1="22" x2="${$}" y2="252" class="ka-rf-grid" />
              <text x="${$}" y="267" text-anchor="middle" class="ka-rf-tick">${be(n)}</text>`;
  }), ...w.map((n) => {
    const $ = S(n).toFixed(1);
    return `<line x1="56" y1="${$}" x2="598" y2="${$}" class="ka-rf-grid" />
              <text x="49" y="${(Number($) + 3.5).toFixed(1)}" text-anchor="end" class="ka-rf-tick">${be(n)}</text>`;
  })].join(`
`), y = e.projectedIntensity !== void 0 ? (() => {
    const n = v(e.projectedIntensity).toFixed(1);
    return `<line x1="${n}" y1="22" x2="${n}" y2="252" class="ka-rf-projected" />
                  <text x="${n}" y="246" text-anchor="middle" class="ka-rf-proj-label">I=${e.projectedIntensity.toFixed(2)}</text>`;
  })() : "", te = G.map((n, $) => {
    const A = v(n.arithmeticIntensity), H = S(n.gflops), re = n.passedAccuracy ? n.backend === "webgpu" ? "gpu" : n.regime === "compute-bound" ? "compute" : "memory" : "bad", V = $ % 2 === 0 ? -10 : 15, Q = A > 503 ? "end" : A < 111 ? "start" : "middle", Y = `${n.label} (${n.precision.toUpperCase()}, N=${n.n}) — I=${n.arithmeticIntensity.toFixed(2)} FLOP/B, ${n.gflops.toFixed(2)} GFLOP/s (${n.pctOfRoof.toFixed(0)}% of roof, ${n.regime})`;
    return `
        <g class="ka-rf-point" data-tone="${re}" data-latest="${n.isLatest}" data-kernel="${ie(n.kernelId)}">
          <title>${ie(Y)}</title>
          ${n.isLatest ? `<circle cx="${A.toFixed(1)}" cy="${H.toFixed(1)}" r="9.5" class="ka-rf-ring" />` : ""}
          <circle cx="${A.toFixed(1)}" cy="${H.toFixed(1)}" r="${n.isLatest ? "5.2" : "4.2"}" class="ka-rf-dot" />
          <text x="${A.toFixed(1)}" y="${(H + V).toFixed(1)}" text-anchor="${Q}" class="ka-rf-pt-label">${ie(n.label)} (${n.gflops.toFixed(1)})</text>
        </g>
      `;
  }).join(`
`);
  return `
    <svg class="ka-roofline-svg" viewBox="0 0 620 290" role="img" aria-label="Log-log Roofline plot of Operational Intensity (FLOP/Byte) versus Throughput (GFLOP/s)">
      <rect x="56" y="22" width="${Math.max(0, B - 56).toFixed(1)}" height="230" class="ka-rf-zone-mem" />
      <rect x="${B.toFixed(1)}" y="22" width="${Math.max(0, 598 - B).toFixed(1)}" height="230" class="ka-rf-zone-comp" />
      ${q}
      <rect x="56" y="22" width="542" height="230" class="ka-rf-frame" />

      <line x1="${B.toFixed(1)}" y1="22" x2="${B.toFixed(1)}" y2="252" class="ka-rf-ridge" />
      <text x="${(B + 5).toFixed(1)}" y="35" class="ka-rf-ridge-label">Ridge I*=${P.toFixed(2)}</text>

      ${f ? `<line x1="${U.toFixed(1)}" y1="${W.toFixed(1)}" x2="${M.toFixed(1)}" y2="${W.toFixed(1)}" class="ka-rf-scalar" />
             <text x="${(M - 4).toFixed(1)}" y="${(W - 4).toFixed(1)}" text-anchor="end" class="ka-rf-scalar-label">Scalar roof ${r.cpuScalarPeakGflops.toFixed(1)} GFLOP/s</text>` : ""}

      <polyline points="${O}" class="ka-rf-envelope" />
      <text x="${64 .toFixed(1)}" y="${Math.max(36, E - 6).toFixed(1)}" class="ka-rf-roof-label">BW ${r.peakBandwidthGBps.toFixed(1)} GB/s × I</text>
      <text x="${(M - 5).toFixed(1)}" y="${Math.max(35, L - 5).toFixed(1)}" text-anchor="end" class="ka-rf-roof-label">Peak ${r.activeComputePeakGflops.toFixed(1)} GFLOP/s</text>

      ${y}
      ${N ? `<polyline points="${N}" class="ka-rf-trajectory" />` : ""}
      ${te}

      <text x="${56 + 542 / 2}" y="284" text-anchor="middle" class="ka-rf-axis-title">Operational Intensity I (FLOP / Byte, log₁₀)</text>
      <text x="15" y="${22 + 230 / 2}" text-anchor="middle" transform="rotate(-90 15 ${22 + 230 / 2})" class="ka-rf-axis-title">Sustained GFLOP/s (log₁₀)</text>
    </svg>
  `.trim();
}
function J(a) {
  return a === "wgsl_naive" || a === "wgsl_workgroup_tiled" || a === "wgsl_coarsened_4x4";
}
function oe(a, e = 32) {
  return a !== void 0 && ke.includes(a) ? a : e;
}
function ge(a, e) {
  return a.id === "tiled_b32" ? e === 32 ? "tiled_b32" : `tiled_b${e}` : a.id === "simd128" ? e === 32 ? "simd128" : `simd128_b${e}` : a.shortLabel;
}
function We() {
  try {
    const a = globalThis.localStorage;
    if (a && typeof a.getItem == "function" && typeof a.setItem == "function") return a;
  } catch {
  }
  return null;
}
class Ae {
  presets = Fe;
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
    this.mission = e.mission ?? null, this.storagePrefix = e.storageKeyPrefix ?? null, this.storage = this.storagePrefix !== null ? e.storage !== void 0 ? e.storage : We() : null;
    const r = this.loadPersistedKnobs(), s = e.initialKernelId ?? r?.kernelId ?? this.mission?.initialKernelId ?? "naive_ijk";
    this.selectedKernelId = this.presets.some((b) => b.id === s) ? s : "naive_ijk";
    const l = this.getPreset(this.selectedKernelId), o = e.initialPrecision ?? r?.precision ?? this.mission?.initialPrecision ?? "f64";
    this.precision = l.supportedPrecisions.includes(o) ? o : l.supportedPrecisions[0];
    const c = e.initialMatrixSize ?? r?.n ?? this.mission?.initialMatrixSize ?? 256;
    this.n = Math.max(1, Math.min(1024, Math.trunc(c))), this.tileSize = oe(e.initialTileSize ?? r?.tileSize ?? this.mission?.initialTileSize, 32), this.warmupRuns = Math.max(1, Math.trunc(e.warmupRuns ?? 2)), this.timedRuns = Math.max(5, Math.trunc(e.timedRuns ?? 7)), this.wgslSources = { wgsl_naive: this.loadPersistedWgsl("wgsl_naive") ?? T.wgsl_naive, wgsl_workgroup_tiled: this.loadPersistedWgsl("wgsl_workgroup_tiled") ?? T.wgsl_workgroup_tiled, wgsl_coarsened_4x4: this.loadPersistedWgsl("wgsl_coarsened_4x4") ?? T.wgsl_coarsened_4x4 }, this.ceilingOverrides = e.ceilingOverrides, this.cpuRunner = new Ie({ workerFactory: e.workerFactory, calibrateBandwidth: e.calibrateBandwidth ?? !0 }), this.webgpuRunner = new Be({ gpu: e.gpu });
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
    const r = this.getPreset(e);
    this.selectedKernelId = r.id, r.supportedPrecisions.includes(this.precision) || (this.precision = r.supportedPrecisions[0]), this.lastError = null, this.savePersistedKnobs(), this.emit();
  }
  setPrecision(e) {
    this.getPreset(this.selectedKernelId).supportedPrecisions.includes(e) && (this.precision = e, this.savePersistedKnobs(), this.emit());
  }
  setMatrixSize(e) {
    const r = Math.max(1, Math.min(1024, Math.trunc(e)));
    Number.isFinite(r) && (this.n = r, this.savePersistedKnobs(), this.emit());
  }
  setTileSize(e) {
    const r = oe(e, this.tileSize);
    this.tileSize = r, this.lastError = null, this.savePersistedKnobs(), this.emit();
  }
  setWgslSource(e, r) {
    this.wgslSources[e] = r, this.lastError = null, this.savePersistedWgsl(e, r), this.emit();
  }
  resetWgslSource(e) {
    e ? (this.wgslSources[e] = T[e], this.removePersistedWgsl(e)) : (this.wgslSources = { ...T }, this.removePersistedWgsl("wgsl_naive"), this.removePersistedWgsl("wgsl_workgroup_tiled"), this.removePersistedWgsl("wgsl_coarsened_4x4")), this.lastError = null, this.emit();
  }
  evaluateMission() {
    return this.mission ? this.mission.evaluate(this.state) : null;
  }
  clearHistory() {
    this.history = [], this.lastError = null, this.emit();
  }
  async run(e = {}) {
    await this.ready();
    const r = e.kernelId ?? this.selectedKernelId, s = this.getPreset(r), l = e.precision ?? this.precision, o = s.supportedPrecisions.includes(l) ? l : s.supportedPrecisions[0], c = Math.max(1, Math.min(1024, Math.trunc(e.n ?? this.n))), b = oe(e.tileSize, this.tileSize), x = Math.max(1, Math.trunc(e.warmupRuns ?? this.warmupRuns)), p = Math.max(5, Math.trunc(e.timedRuns ?? this.timedRuns));
    this.selectedKernelId = r, this.precision = o, this.n = c, this.tileSize = b, this.savePersistedKnobs(), this.running = !0, this.lastError = null, this.emit();
    try {
      const m = this.getOrComputeDataset(c), i = J(r) ? e.wgslSource ?? this.wgslSources[r] : void 0;
      J(r) && e.wgslSource !== void 0 && (this.wgslSources[r] = e.wgslSource, this.savePersistedWgsl(r, e.wgslSource));
      let v, S, g, w, P, K, L, C;
      if (J(r)) {
        const y = await this.webgpuRunner.run({ wgslSource: i, n: c, aF64: m.a, bF64: m.b, warmupRuns: x, timedRuns: p });
        v = y.cOutput, S = y.samplesMs, g = y.warmupRuns, w = "webgpu-device", P = y.timingSource, L = y.shaderCompileMs, C = y.diagnostics;
      } else {
        const y = await this.cpuRunner.run({ kernelId: r, precision: o, n: c, tileSize: b, aF64: m.a, bF64: m.b, warmupRuns: x, timedRuns: p });
        v = y.cOutput, S = y.samplesMs, g = y.warmupRuns, w = y.executionContext, P = "cpu-perf-now", K = y.wasmByteLength;
      }
      const I = Re(S, c, g), E = Le(v, m.referenceF64, o), { layout: M, effectiveBytes: B, arithmeticIntensity: O } = ne(r, o, c, { tileSize: b, wgslSource: i }), f = this.nextRunId++, _ = ge(s, b), U = this.computeActiveCeilings(s.backend, o, I.gflops, O), W = se({ runId: f, kernelId: r, label: _, backend: s.backend, precision: o, n: c, arithmeticIntensity: O, effectiveBytes: B, flops: I.flops, gflops: I.gflops, passedAccuracy: E.passed, isLatest: !0, ceilings: U }), G = this.findBaselineGflops(s.backend, o, c, r, I.gflops), N = G > 0 ? I.gflops / G : 1, q = { runId: f, kernelId: r, label: _, backend: s.backend, precision: o, n: c, tileSize: b, timing: I, accuracy: E, rooflinePoint: W, memoryLayout: M, executionContext: w, timingSource: P, wasmByteLength: K, shaderCompileMs: L, wgslDiagnostics: C, speedupVsBaseline: N };
      return this.history.push(q), this.recomputeHistoryRooflineAndSpeedups(), this.history.at(-1);
    } catch (m) {
      const i = m instanceof Ce || m instanceof Error ? m.message : String(m);
      throw this.lastError = i, m;
    } finally {
      this.running = !1, this.emit();
    }
  }
  async runLadder(e) {
    await this.ready();
    const r = (e ?? (J(this.selectedKernelId) ? "webgpu" : "wasm-cpu")) === "webgpu" ? ["wgsl_naive", "wgsl_workgroup_tiled", "wgsl_coarsened_4x4"] : ["naive_ijk", "reordered_ikj", "tiled_b32", "simd128"], s = [];
    for (const l of r) {
      const o = await this.run({ kernelId: l });
      s.push(o);
    }
    return s;
  }
  panels() {
    const e = this.history.at(-1), r = this.getPreset(this.selectedKernelId), s = J(this.selectedKernelId) ? this.wgslSources[this.selectedKernelId] : void 0, l = ne(this.selectedKernelId, this.precision, this.n, { tileSize: this.tileSize, wgslSource: s }), o = this.computeActiveCeilings(r.backend, this.precision), c = { id: "timing", kind: "table", title: "Execution Timing & Throughput", subtitle: `Warmup ${this.warmupRuns}× + ${this.timedRuns}× performance.now() runs · 2N³ = ${(2 * this.n ** 3).toLocaleString("en-US")} FLOPs`, columns: ["Kernel", "Track", "Prec", "N", "Median", "±Std", "GFLOP/s", "Speedup"], rows: [...this.history].reverse().map((g, w) => ({ cells: [g.label, g.backend === "webgpu" ? "WebGPU" : "Wasm", g.precision.toUpperCase(), String(g.n), `${g.timing.medianMs.toFixed(2)} ms`, `±${g.timing.stdDevMs.toFixed(2)}`, g.timing.gflops.toFixed(2), `${g.speedupVsBaseline.toFixed(2)}×`], tone: g.accuracy.passed ? w === 0 || g.speedupVsBaseline >= 2 ? "good" : "neutral" : "bad" })), emptyText: 'No kernel runs recorded yet. Click "Run Kernel" or "Run Optimization Ladder".', latest: e?.timing }, b = { id: "accuracy", kind: "fields", title: "Numerical Accuracy (vs FP64 Reference)", subtitle: "Frobenius relative error ||C − C_ref||_F / ||C_ref||_F", latest: e?.accuracy, fields: e ? [{ key: "Verification Verdict", value: e.accuracy.passed ? `PASS (${e.precision.toUpperCase()} < ${e.accuracy.threshold.toExponential(0)})` : `FAIL (exceeded ${e.accuracy.threshold.toExponential(0)})`, tone: e.accuracy.passed ? "good" : "bad" }, { key: "Frobenius Rel Error", value: e.accuracy.frobeniusRelError.toExponential(3), tone: e.accuracy.passed ? "good" : "bad" }, { key: "Max |C_ij − C_ref,ij|", value: e.accuracy.maxAbsError.toExponential(3) }, { key: "Reference ||C_ref||_F", value: e.accuracy.referenceFrobeniusNorm.toFixed(4), sub: `Golden FP64 ikj reference (${e.n}×${e.n})` }] : [{ key: "Verification Verdict", value: "Pending first kernel run", tone: "warn" }, { key: "Acceptance Thresholds", value: "FP64 < 1e-12 · FP32 < 1e-5" }] }, x = this.history.map((g, w) => se({ runId: g.runId, kernelId: g.kernelId, label: g.label, backend: g.backend, precision: g.precision, n: g.n, arithmeticIntensity: g.rooflinePoint.arithmeticIntensity, effectiveBytes: g.rooflinePoint.effectiveBytes, flops: g.timing.flops, gflops: g.timing.gflops, passedAccuracy: g.accuracy.passed, isLatest: w === this.history.length - 1, ceilings: o })), p = x.at(-1), m = { id: "roofline", kind: "roofline", title: "Roofline Model (I, GFLOP/s)", subtitle: `Peak BW ${o.peakBandwidthGBps.toFixed(1)} GB/s · Ridge I* = ${o.ridgePointFlopsPerByte.toFixed(2)} FLOP/B`, ceilings: o, points: x, fields: [{ key: "Memory Bandwidth Ceiling", value: `${o.peakBandwidthGBps.toFixed(1)} GB/s`, sub: o.calibratedFromHardware ? "STREAM triad calibrated" : "Reference profile" }, { key: "Compute Roof (Active)", value: `${o.activeComputePeakGflops.toFixed(1)} GFLOP/s` }, { key: "Ridge Point (I*)", value: `${o.ridgePointFlopsPerByte.toFixed(2)} FLOP/Byte` }, { key: "Current Regime", value: p ? `${p.regime} (I = ${p.arithmeticIntensity.toFixed(2)} FLOP/B · ${p.pctOfRoof.toFixed(0)}% of roof)` : `Projected I = ${l.arithmeticIntensity.toFixed(2)} FLOP/B`, tone: p?.regime === "compute-bound" ? "good" : "warn" }] }, i = l.layout, v = i.localityPattern === "l1-spill-to-l2", S = { id: "memory-layout", kind: "memory-layout", title: "Memory Layout & Cache Locality", subtitle: `${ge(r, this.tileSize)} · ${this.n}×${this.n} ${this.precision.toUpperCase()} (${ee(i.totalFootprintBytes)} total A+B+C)`, layout: i, fields: [{ key: "Loop / Dispatch Order", value: i.loopOrder }, { key: "Inner Access (A / B)", value: `A: ${i.strideA} · B: ${i.strideB}`, tone: i.localityPattern === "strided-cache-thrash" || i.localityPattern === "global-vram-naive" || v ? "warn" : "good" }, { key: "Tile / Register Blocking", value: `${i.tileShape} (${i.vectorLanes} lane${i.vectorLanes === 1 ? "" : "s"})`, tone: v ? "warn" : "neutral" }, { key: "Active Tile Working Set", value: i.tileWorkingSetBytes > 0 ? v ? `${ee(i.tileWorkingSetBytes)} (exceeds 48 KiB L1d → L2 spill!)` : `${ee(i.tileWorkingSetBytes)} (vs 32–48 KiB L1d / SRAM)` : `${ee(i.totalFootprintBytes)} uncached global stream`, tone: i.tileWorkingSetBytes > 0 ? i.tileWorkingSetBytes <= fe ? "good" : "warn" : "neutral" }, { key: "Operational Intensity (I)", value: `${l.arithmeticIntensity.toFixed(2)} FLOP/Byte` }] };
    return [c, b, m, S];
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
      const r = this.storage.getItem(e);
      return r ? JSON.parse(r) : null;
    } catch {
      return null;
    }
  }
  savePersistedKnobs() {
    const e = this.knobsStorageKey();
    if (!(!this.storage || !e)) try {
      const r = { kernelId: this.selectedKernelId, precision: this.precision, n: this.n, tileSize: this.tileSize };
      this.storage.setItem(e, JSON.stringify(r));
    } catch {
    }
  }
  loadPersistedWgsl(e) {
    const r = this.wgslStorageKey(e);
    if (!this.storage || !r) return null;
    try {
      return this.storage.getItem(r);
    } catch {
      return null;
    }
  }
  savePersistedWgsl(e, r) {
    const s = this.wgslStorageKey(e);
    if (!(!this.storage || !s)) try {
      r === T[e] ? this.storage.removeItem(s) : this.storage.setItem(s, r);
    } catch {
    }
  }
  removePersistedWgsl(e) {
    const r = this.wgslStorageKey(e);
    if (!(!this.storage || !r)) try {
      this.storage.removeItem(r);
    } catch {
    }
  }
  getPreset(e) {
    const r = this.presets.find((s) => s.id === e);
    if (!r) throw new Error(`Unknown kernel preset "${e}"`);
    return r;
  }
  getOrComputeDataset(e) {
    const r = this.datasetCache.get(e);
    if (r) return r;
    const { a: s, b: l } = Me(e), o = _e(s, l, e), c = { n: e, a: s, b: l, referenceF64: o };
    return this.datasetCache.set(e, c), c;
  }
  findBaselineGflops(e, r, s, l, o) {
    const c = e === "webgpu" ? "wgsl_naive" : "naive_ijk", b = this.history.find((i) => i.kernelId === c && i.precision === r && i.n === s);
    if (b) return b.timing.gflops;
    if (l === c && r === "f64") return o;
    const x = this.history.find((i) => i.kernelId === c && i.n === s);
    if (x) return x.timing.gflops;
    if (l === c) return o;
    const p = this.history.find((i) => i.backend === e && i.precision === r && i.n === s);
    if (p) return p.timing.gflops;
    const m = this.history.find((i) => i.backend === e && i.n === s);
    return m ? m.timing.gflops : o;
  }
  computeActiveCeilings(e, r, s, l) {
    let o = null, c = null, b = this.cpuRunner.calibratedBandwidthGBps ?? 0;
    for (const p of this.history) if (p.backend === "wasm-cpu" && p.precision === r && (o === null || p.timing.gflops > o) && (o = p.timing.gflops), p.backend === "webgpu" && (c === null || p.timing.gflops > c) && (c = p.timing.gflops), p.rooflinePoint.arithmeticIntensity <= 2.5) {
      const m = p.timing.gflops / Math.max(p.rooflinePoint.arithmeticIntensity, 0.05);
      m > b && (b = m * 1.08);
    }
    s !== void 0 && (e === "webgpu" ? c = Math.max(c ?? 0, s) : o = Math.max(o ?? 0, s), l !== void 0 && l <= 2.5 && (b = Math.max(b, s / Math.max(l, 0.05) * 1.08)));
    const x = this.cpuRunner.calibratedBandwidthGBps !== null ? Math.max(this.cpuRunner.calibratedBandwidthGBps, b) : b > 0 ? b : null;
    return Ke({ backend: e, precision: r, calibratedBandwidthGBps: x, observedSimdGflops: o, observedWebGpuGflops: c, overrides: this.ceilingOverrides });
  }
  recomputeHistoryRooflineAndSpeedups() {
    this.history = this.history.map((e, r) => {
      const s = this.computeActiveCeilings(e.backend, e.precision), l = se({ runId: e.runId, kernelId: e.kernelId, label: e.label, backend: e.backend, precision: e.precision, n: e.n, arithmeticIntensity: e.rooflinePoint.arithmeticIntensity, effectiveBytes: e.rooflinePoint.effectiveBytes, flops: e.timing.flops, gflops: e.timing.gflops, passedAccuracy: e.accuracy.passed, isLatest: r === this.history.length - 1, ceilings: s }), o = this.findBaselineGflops(e.backend, e.precision, e.n, e.kernelId, e.timing.gflops);
      return { ...e, rooflinePoint: l, speedupVsBaseline: o > 0 ? e.timing.gflops / o : 1 };
    });
  }
}
function je(a = {}) {
  return new Ae(a);
}
const Oe = [64, 128, 256, 384, 512], he = "sb-kernels-arena-styles";
function k(a) {
  return a.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function me(a) {
  return k(a).replace(/`([^`]+)`/g, "<code>$1</code>");
}
function Ne(a) {
  if (a.getElementById(he)) return;
  const e = a.createElement("style");
  e.id = he, e.textContent = ze, a.head.appendChild(e);
}
function D(a) {
  return a === "wgsl_naive" || a === "wgsl_workgroup_tiled" || a === "wgsl_coarsened_4x4";
}
async function De(a, e = {}) {
  Ne(a.ownerDocument);
  const r = !e.session, s = e.session ?? je({ ...e, storageKeyPrefix: e.storageKeyPrefix === void 0 ? "hpc4-kernels" : e.storageKeyPrefix });
  await s.ready();
  const l = s.mission, o = e.chrome ?? "standalone", c = o === "standalone" ? "main" : "div", b = e.theme ? ` data-theme="${e.theme}"` : "", x = new AbortController(), p = { signal: x.signal }, m = (s.state.wasmByteLength / 1024).toFixed(1), i = s.presets.filter((t) => t.backend === "wasm-cpu"), v = s.presets.filter((t) => t.backend === "webgpu"), S = o === "standalone" ? `<header class="ka-topbar">
          <div class="ka-brand">
            <span class="ka-mark" aria-hidden="true"></span>
            <span class="ka-title">${k(e.title ?? (l ? "HPC4 Guided Kernel Lab" : "HPC4 Compute Kernel Arena"))}</span>
            <span class="ka-badge" data-tone="good">wasm32+simd128 · ${m} KB · Worker</span>
            <span class="ka-badge" data-role="webgpu-badge">WebGPU</span>
            <span class="ka-badge" data-role="accuracy-badge">FP64 / FP32 Reference</span>
            ${l ? `<span class="ka-badge" data-role="progress-badge" data-tone="warn">Checkpoints: 0 / ${l.checkpoints.length}</span>` : ""}
          </div>
          <div class="ka-actions">
            <button type="button" class="ka-btn ka-btn-primary" data-action="run-kernel">Run Kernel</button>
            <button type="button" class="ka-btn" data-action="run-ladder" title="Sweep all kernels on the active track and watch them climb the Roofline">Run Optimization Ladder</button>
            <button type="button" class="ka-btn" data-action="clear-history">Clear Runs</button>
          </div>
        </header>` : "", g = l ? `<section class="ka-brief" aria-label="Kernel lab brief">
        <div>
          <p class="ka-eyebrow">${k(l.eyebrow)}</p>
          <h2 class="ka-brief-title">${k(l.title)}</h2>
          <p class="ka-objective">${k(l.objective)}</p>
          <details class="ka-hints">
            <summary>Need a nudge? (${l.hints.length} progressive hints)</summary>
            <ol>
              ${l.hints.map((t) => `<li>${me(t)}</li>`).join("")}
            </ol>
          </details>
        </div>
        <div>
          <ul class="ka-checkpoints" data-role="checkpoint-list" aria-label="Mission checkpoints"></ul>
          <div class="ka-complete-banner" data-role="complete-banner" hidden></div>
        </div>
      </section>` : "";
  a.innerHTML = `
    <div class="sb-root" data-chrome="${o}"${b}>
      <${c} class="ka-shell" data-chrome="${o}">
        ${S}
        ${g}
        <section class="ka-controls" aria-label="Kernel controls">
          <div class="ka-stepper">
            <span class="ka-group-label">CPU Wasm:</span>
            ${i.map((t) => `<button type="button" class="ka-preset-btn" data-backend="wasm-cpu" data-preset="${k(t.id)}" aria-pressed="false">${k(`${t.stepNumber}. ${t.shortLabel}`)}</button>`).join("")}
            <span class="ka-group-label" style="margin-left:6px">WebGPU WGSL:</span>
            ${v.map((t, d) => `<button type="button" class="ka-preset-btn" data-backend="webgpu" data-preset="${k(t.id)}" aria-pressed="false">${k(`G${d + 1}. ${t.shortLabel}`)}</button>`).join("")}
          </div>
          <div class="ka-knobs">
            <div>
              <span class="ka-group-label">N:</span>
              <div class="ka-seg" role="group" aria-label="Matrix size N">
                ${Oe.map((t) => `<button type="button" class="ka-seg-btn" data-size="${t}" aria-pressed="false">${t}</button>`).join("")}
              </div>
            </div>
            <div title="Cache-blocking tile dimension B for Step 3 (tiled) and Step 4 (simd128) — try B=32 (fits L1d) vs B=128 (spills L1d)">
              <span class="ka-group-label">Tile B:</span>
              <div class="ka-seg" role="group" aria-label="CPU cache block size B">
                ${ke.map((t) => `<button type="button" class="ka-seg-btn" data-tile="${t}" aria-pressed="false">${t}</button>`).join("")}
              </div>
            </div>
            <div>
              <span class="ka-group-label">Precision:</span>
              <div class="ka-seg" role="group" aria-label="Floating point precision">
                <button type="button" class="ka-seg-btn" data-precision="f64" aria-pressed="false">FP64</button>
                <button type="button" class="ka-seg-btn" data-precision="f32" aria-pressed="false">FP32</button>
              </div>
            </div>
            ${o === "embedded" ? `<div class="ka-actions">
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
  const w = a.querySelector('[data-role="webgpu-badge"]'), P = a.querySelector('[data-role="accuracy-badge"]'), K = a.querySelector('[data-role="progress-badge"]'), L = a.querySelector('[data-role="checkpoint-list"]'), C = a.querySelector('[data-role="complete-banner"]'), I = a.querySelector('[data-role="editor-title"]'), E = a.querySelector('[data-role="editor-meta"]'), M = a.querySelector('[data-action="reset-wgsl"]'), B = a.querySelector('[data-role="preset-summary"]'), O = a.querySelector('[data-role="preset-hint"]'), f = a.querySelector('[data-role="code-editor"]'), _ = a.querySelector('[data-role="error-banner"]'), U = a.querySelector('[data-role="foot-left"]'), W = a.querySelector('[data-role="roofline-title"]'), G = a.querySelector('[data-role="roofline-sub"]'), N = a.querySelector('[data-role="roofline-svg-host"]'), q = a.querySelector('[data-role="inspector-panels"]'), y = [...a.querySelectorAll('[data-action="run-kernel"]')], te = [...a.querySelectorAll('[data-action="run-ladder"]')], n = [...a.querySelectorAll('[data-action="clear-history"]')], $ = [...a.querySelectorAll("[data-preset]")], A = [...a.querySelectorAll("[data-size]")], H = [...a.querySelectorAll("[data-tile]")], re = [...a.querySelectorAll("[data-precision]")];
  let V = !1, Q = "", Y = !1;
  function xe(t, d, h) {
    const R = t.rows.length ? `<table class="ka-table">
          <thead><tr>${t.columns.map((F) => `<th>${k(F)}</th>`).join("")}</tr></thead>
          <tbody>
            ${t.rows.map((F) => `<tr data-tone="${F.tone ?? "neutral"}">${F.cells.map((z) => `<td>${k(z)}</td>`).join("")}</tr>`).join("")}
          </tbody>
        </table>` : `<p class="ka-empty">${k(t.emptyText)}</p>`, j = (F) => `<div class="ka-fields">
        ${F.map((z) => `<div>
              <div class="ka-field-key">${k(z.key)}</div>
              <div class="ka-field-val" data-tone="${z.tone ?? "neutral"}">${k(z.value)}</div>
            </div>`).join("")}
      </div>`;
    return `
      <section class="ka-panel" data-panel="accuracy">
        <h3>${k(d.title)}</h3>
        <p class="ka-panel-sub">${k(d.subtitle)}</p>
        ${j(d.fields)}
      </section>
      <section class="ka-panel" data-panel="memory-layout">
        <h3>${k(h.title)}</h3>
        <p class="ka-panel-sub">${k(h.subtitle)}</p>
        ${j(h.fields)}
        <ul class="ka-notes">
          ${h.layout.notes.map((F) => `<li>${k(F)}</li>`).join("")}
        </ul>
      </section>
      <section class="ka-panel" data-panel="timing">
        <h3>${k(t.title)}</h3>
        <p class="ka-panel-sub">${k(t.subtitle)}</p>
        ${R}
      </section>
    `;
  }
  function ve(t) {
    if (!t) return;
    const d = t.checkpoints.filter((h) => h.passed).length;
    K && (K.textContent = `Checkpoints: ${d} / ${t.checkpoints.length}`, K.dataset.tone = t.completed ? "good" : "warn"), L && (L.innerHTML = t.checkpoints.map((h) => `<li class="ka-checkpoint" data-passed="${h.passed}">
            <span class="ka-check-icon" aria-hidden="true">${h.passed ? "✓" : "·"}</span>
            <div>
              <strong>${k(h.label)}</strong>
              <small>${me(h.detail)}</small>
            </div>
          </li>`).join("")), C && (t.completed ? (C.hidden = !1, C.textContent = t.summary) : C.hidden = !0), t.completed && !Y ? (Y = !0, e.onComplete?.(t)) : t.completed || (Y = !1);
  }
  function le() {
    const t = s.state, d = s.presets.find((u) => u.id === t.selectedKernelId), h = D(d.id), R = d.id === "tiled_b32" || d.id === "simd128", j = !h || t.webgpu.available;
    if (w) if (t.webgpu.available) {
      const u = t.webgpu.timestampQuery ? " · hw-ns" : "";
      w.textContent = `WebGPU · ${t.webgpu.adapterLabel}${u}`, w.dataset.tone = "good";
    } else w.textContent = "WebGPU N/A · CPU Wasm Active", w.dataset.tone = "neutral";
    const F = t.history.at(-1);
    P && (F ? F.accuracy.passed ? (P.textContent = `Verified: relErr ${F.accuracy.frobeniusRelError.toExponential(2)}`, P.dataset.tone = "good") : (P.textContent = `Accuracy FAIL: ${F.accuracy.frobeniusRelError.toExponential(2)}`, P.dataset.tone = "bad") : (P.textContent = "Ref: FP64 < 1e-12 · FP32 < 1e-5", P.dataset.tone = "neutral")), ve(s.evaluateMission());
    for (const u of $) u.setAttribute("aria-pressed", String(u.dataset.preset === t.selectedKernelId));
    for (const u of A) u.setAttribute("aria-pressed", String(Number(u.dataset.size) === t.n)), u.disabled = t.running;
    for (const u of H) u.setAttribute("aria-pressed", String(Number(u.dataset.tile) === t.tileSize)), u.disabled = t.running || !R;
    for (const u of re) {
      const ue = u.dataset.precision;
      u.setAttribute("aria-pressed", String(ue === t.precision)), u.disabled = t.running || !d.supportedPrecisions.includes(ue);
    }
    for (const u of y) u.disabled = t.running || !j, u.textContent = t.running ? "Running…" : j ? h ? "Compile & Run WGSL" : "Run Kernel" : "WebGPU Unavailable";
    for (const u of te) u.disabled = t.running || !j;
    for (const u of n) u.disabled = t.running || t.history.length === 0;
    I.textContent = h ? `Live WebGPU Compute Shader · ${d.shortLabel}.wgsl` : R ? `Freestanding C + SIMD128 Reference · ${d.shortLabel} (B=${t.tileSize}, ${t.precision.toUpperCase()}).c` : `Freestanding C + SIMD128 Reference · ${d.shortLabel} (${t.precision.toUpperCase()}).c`, E.textContent = h ? t.webgpu.available ? "Editable WGSL · compiled natively via GPUDevice" : "Read/Edit preview · navigator.gpu unavailable here" : `Synthesized to ${m} KB freestanding wasm32`, M.hidden = !h, B.textContent = d.summary, O.textContent = `Next step → ${d.optimizationHint}`, f.readOnly = !d.editable;
    const z = h ? d.id : `${d.id}:${t.tileSize}:${t.precision}`, ce = h ? t.wgslSources[d.id] : Ge(d, t.tileSize, t.precision);
    (!V || Q !== z) && (f.value !== ce && (f.value = ce), Q = z);
    const pe = t.lastError ?? (j ? null : t.webgpu.reason ?? "WebGPU unavailable.");
    pe ? (_.hidden = !1, _.textContent = pe) : (_.hidden = !0, _.textContent = ""), U.textContent = `${t.warmupRuns} warmup + ${t.timedRuns} timed runs · 2N³ = ${(2 * t.n ** 3).toLocaleString("en-US")} FLOPs`;
    const Z = s.panels(), we = Z.find((u) => u.id === "timing"), $e = Z.find((u) => u.id === "accuracy"), ae = Z.find((u) => u.id === "roofline"), Se = Z.find((u) => u.id === "memory-layout"), Pe = ne(t.selectedKernelId, t.precision, t.n, { tileSize: t.tileSize, wgslSource: h ? t.wgslSources[d.id] : void 0 });
    W.textContent = ae.title, G.textContent = ae.subtitle, N.innerHTML = Ee(ae, { projectedIntensity: Pe.arithmeticIntensity }), q.innerHTML = xe(we, $e, Se);
  }
  async function X() {
    const t = s.state.selectedKernelId;
    D(t) && s.setWgslSource(t, f.value);
    const d = await s.run();
    return e.onRunComplete?.(d), d;
  }
  async function de() {
    const t = s.state.selectedKernelId;
    D(t) && s.setWgslSource(t, f.value);
    const d = await s.runLadder(), h = d.at(-1);
    return h && e.onRunComplete?.(h), d;
  }
  a.addEventListener("click", (t) => {
    const d = t.target?.closest("button");
    if (!d) return;
    if (d.dataset.preset) {
      s.selectKernel(d.dataset.preset);
      return;
    }
    if (d.dataset.size) {
      s.setMatrixSize(Number(d.dataset.size));
      return;
    }
    if (d.dataset.tile) {
      s.setTileSize(Number(d.dataset.tile));
      return;
    }
    if (d.dataset.precision) {
      s.setPrecision(d.dataset.precision);
      return;
    }
    const h = d.dataset.action;
    if (h === "run-kernel") X().catch(() => {
    });
    else if (h === "run-ladder") de().catch(() => {
    });
    else if (h === "clear-history") s.clearHistory();
    else if (h === "reset-wgsl") {
      const R = s.state.selectedKernelId;
      D(R) && (s.resetWgslSource(R), f.value = s.state.wgslSources[R]);
    }
  }, p), f.addEventListener("focus", () => {
    V = !0;
  }, p), f.addEventListener("blur", () => {
    V = !1;
  }, p), f.addEventListener("input", () => {
    const t = s.state.selectedKernelId;
    D(t) && s.setWgslSource(t, f.value);
  }, p), f.addEventListener("keydown", (t) => {
    if ((t.ctrlKey || t.metaKey) && t.key === "Enter") {
      t.preventDefault(), X().catch(() => {
      });
      return;
    }
    if (t.key === "Tab" && !f.readOnly) {
      t.preventDefault();
      const d = f.selectionStart, h = f.selectionEnd;
      f.value = `${f.value.slice(0, d)}  ${f.value.slice(h)}`, f.selectionStart = f.selectionEnd = d + 2;
      const R = s.state.selectedKernelId;
      D(R) && s.setWgslSource(R, f.value);
    }
  }, p);
  const ye = s.subscribe(() => {
    le();
  });
  return le(), e.autoRunInitial && await X().catch(() => {
  }), { session: s, runSelected: X, runLadder: de, dispose() {
    x.abort(), ye(), r && s.dispose(), a.innerHTML = "";
  } };
}
const Ue = { id: "climb-the-roofline", eyebrow: "Guided Kernel Lab · Cache Blocking, SIMD128 & Roofline Physics", title: "Climb the GEMM Roofline from Cache Thrash to Vector Peak", summary: "Measure stride-N L1d cache thrashing, tune cache-blocking Tile B against the 48 KiB L1d ceiling, cross Ridge Point I* with 128-bit SIMD, and double lane throughput in FP32 or WebGPU shared SRAM.", objective: "Complete all 4 Roofline milestones at N ≥ 256 while keeping Frobenius relative error within strict verification bounds (< 1e-12 for FP64, < 1e-5 for FP32).", initialKernelId: "naive_ijk", initialPrecision: "f64", initialMatrixSize: 256, initialTileSize: 32, hints: ["Start by clicking `Run Kernel` on `1. naive_ijk` (`N = 256`, `FP64`) to anchor your memory-bound baseline (`I ≈ 0.25 FLOP/B`).", "Select `3. tiled_b32` (or `4. simd128`) and compare `Tile B = 32` (`24.0 KiB`, fits inside `48 KiB` L1d) against `Tile B = 128` (`384.0 KiB`, spills L1d to L2!). Watch both the Memory Layout panel and sustained GFLOP/s.", "Run `4. simd128` with an L1d-resident tile (`B = 16` or `32`, `N ≥ 256`) so 8 × 128-bit vector accumulators push Operational Intensity `I` past Ridge Point `I*` into the green `compute-bound` zone.", "Switch `Precision` from `FP64` to `FP32` and run `4. simd128` (`f32x4` packs 4 floats per 128-bit register instead of 2 doubles) — or run `G2. wgsl_tiled` on WebGPU — verifying `frobeniusRelError < 1e-5`."], checkpoints: [{ id: "measure-baseline", label: "Measure stride-N cache-thrashing baseline", detail: "Run `1. naive_ijk` at `N ≥ 256` to record the memory-bound dot-product baseline." }, { id: "explore-tile-sizes", label: "Compare Tile B sizes & fit working set inside 48 KiB L1d", detail: "Run `3. tiled_b32` or `4. simd128` at `N ≥ 256` across at least 2 different `Tile B` sizes, including one L1d-resident tile (`≤ 48 KiB`)." }, { id: "cross-ridge-simd", label: "Cross Ridge Point I* into the compute-bound regime", detail: "Reach `compute-bound` at `N ≥ 256` using `4. simd128` (`v128` register tile) or `G2. wgsl_tiled` with verified accuracy." }, { id: "double-lanes-fp32", label: "Double SIMD lane density in FP32 (or WebGPU var<workgroup>)", detail: "Run `4. simd128` in `FP32` (`f32x4`) or `G2. wgsl_tiled` at `N ≥ 256` with Frobenius relative error `< 1e-5`." }], evaluate(a) {
  const e = a.history.some((i) => i.kernelId === "naive_ijk" && i.n >= 256 && i.accuracy.passed), r = a.history.filter((i) => (i.kernelId === "tiled_b32" || i.kernelId === "simd128") && i.n >= 256 && i.accuracy.passed), s = new Set(r.map((i) => i.tileSize)), l = r.some((i) => i.memoryLayout.tileWorkingSetBytes > 0 && i.memoryLayout.tileWorkingSetBytes <= fe), o = s.size >= 2 && l, c = a.history.some((i) => (i.kernelId === "simd128" || i.kernelId === "wgsl_workgroup_tiled" || i.kernelId === "wgsl_coarsened_4x4") && i.n >= 256 && i.accuracy.passed && i.rooflinePoint.regime === "compute-bound"), b = a.history.some((i) => (i.kernelId === "simd128" || i.kernelId === "wgsl_workgroup_tiled" || i.kernelId === "wgsl_coarsened_4x4") && i.precision === "f32" && i.n >= 256 && i.accuracy.passed), x = [{ ...this.checkpoints[0], passed: e }, { ...this.checkpoints[1], passed: o }, { ...this.checkpoints[2], passed: c }, { ...this.checkpoints[3], passed: b }], p = x.filter((i) => i.passed).length, m = p === x.length;
  return { completed: m, checkpoints: x, summary: m ? "Roofline climbed! You diagnosed stride-N L1d thrashing, sized tiles for the 48 KiB L1d budget, crossed Ridge Point I* with SIMD128, and doubled lane throughput in FP32." : `${p} / ${x.length} Roofline checkpoints complete` };
} };
export {
  Ve as ACCURACY_THRESHOLDS,
  ke as CPU_TILE_SIZES,
  Ye as CPU_WASM_WORKER_SOURCE,
  Ie as CpuWasmRunner,
  T as DEFAULT_WGSL_SOURCES,
  Je as GPU_BUFFER_USAGE,
  Qe as GPU_MAP_MODE_READ,
  ze as KERNEL_ARENA_CSS,
  Fe as KERNEL_PRESETS,
  Ae as KernelBenchmarkSession,
  fe as L1D_CACHE_CAPACITY_BYTES,
  Xe as WGSL_COARSENED_4X4_SHADER,
  Ze as WGSL_NAIVE_SHADER,
  et as WGSL_WORKGROUP_TILED_SHADER,
  Be as WebGpuRunner,
  Ce as WgslCompilationError,
  tt as analyzeWgslSource,
  rt as buildFreestandingGemmWasmBinary,
  se as buildRooflinePoint,
  Ue as climbTheRooflineMission,
  _e as computeReferenceGemmF64,
  Ke as computeRooflineCeilings,
  Re as computeTimingStats,
  je as createKernelSession,
  ne as describeMemoryAndIntensity,
  Me as fillDeterministicMatricesF64,
  ee as formatBytes,
  Ge as formatCpuKernelSource,
  at as getWasmGemmExportName,
  st as instantiateFreestandingGemmWasm,
  De as mountKernelArena,
  it as parseWgslDispatchSpec,
  Ee as renderRooflineSvg,
  Le as verifyFrobeniusAccuracy
};
