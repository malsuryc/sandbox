import { K as Be, D as U, C as Re, W as Ce, c as Le, v as Me, d as le, b as oe, a as _e, L as xe, f as X, e as Ge, g as Ke, h as ze, i as ve, j as We } from "./webgpu-runner.js";
import { A as Je, k as Qe, G as Xe, l as Ze, m as et, n as tt, o as rt, p as at, q as st, r as ot, s as it, t as nt } from "./webgpu-runner.js";
const Ee = `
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
  overflow-wrap: anywhere;
}

.sb-root .ka-brief > *,
.sb-root .ka-checkpoint > * {
  min-width: 0;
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
  overflow-y: auto;
  border: 0;
  resize: none;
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
  cursor: default;
}

.sb-root .ka-code-editor:not([readonly]):focus {
  box-shadow: inset 3px 0 0 var(--green);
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
  flex-wrap: wrap;
  gap: 8px;
  font: 11px var(--mono);
  color: var(--muted);
}

.sb-root .ka-foot-link {
  cursor: pointer;
  border: 0;
  background: transparent;
  padding: 0;
  font: inherit;
  color: var(--blue);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.sb-root .ka-foot-link:hover {
  color: var(--ink);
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
    grid-template-columns: minmax(0, 1fr);
  }
  .sb-root .ka-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .sb-root .ka-left {
    border-right: 0;
    border-bottom: 1px solid var(--line);
  }
  .sb-root .ka-panels {
    grid-template-columns: minmax(0, 1fr);
  }
}
`;
function ie(a) {
  return a.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function he(a) {
  return a >= 100 ? String(Math.round(a)) : a >= 1 ? Number.isInteger(a) ? String(a) : a.toFixed(1) : a.toFixed(a < 0.2 ? 3 : 2).replace(/0+$/, "").replace(/\.$/, "");
}
function Ae(a, e = {}) {
  const { ceilings: r, points: s } = a;
  let l = 0.125, i = 32;
  for (const n of s) n.arithmeticIntensity < l * 1.15 && (l = Math.min(l, n.arithmeticIntensity * 0.75)), n.arithmeticIntensity > i * 0.85 && (i = Math.max(i, n.arithmeticIntensity * 1.35));
  e.projectedIntensity !== void 0 && (l = Math.min(l, e.projectedIntensity * 0.75), i = Math.max(i, e.projectedIntensity * 1.35)), i = Math.max(i, r.ridgePointFlopsPerByte * 2.4);
  let c = 0.5, g = Math.max(r.activeComputePeakGflops * 1.55, 64);
  for (const n of s) n.gflops > 0 && (c = Math.min(c, n.gflops * 0.65), g = Math.max(g, n.gflops * 1.45));
  c = Math.max(0.05, c);
  const x = Math.log10(l), b = Math.log10(i), m = Math.log10(c), o = Math.log10(g), v = (n) => {
    const $ = Math.max(l, Math.min(i, n));
    return 56 + (Math.log10($) - x) / (b - x) * 542;
  }, S = (n) => {
    const $ = Math.max(c, Math.min(g, n));
    return 252 - (Math.log10($) - m) / (o - m) * 230;
  }, h = [0.125, 0.25, 0.5, 1, 2, 4, 8, 16, 32, 64].filter((n) => n >= l && n <= i), w = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1e3, 2e3].filter((n) => n >= c && n <= g), P = r.ridgePointFlopsPerByte, G = v(P), C = S(r.activeComputePeakGflops), L = Math.min(r.peakBandwidthGBps * l, r.activeComputePeakGflops), B = v(l), K = S(L), M = v(i), R = Math.max(B, Math.min(M, G)), O = `${B.toFixed(1)},${K.toFixed(1)} ${R.toFixed(1)},${C.toFixed(1)} ${M.toFixed(1)},${C.toFixed(1)}`, N = r.cpuScalarPeakGflops > c && r.cpuScalarPeakGflops < r.activeComputePeakGflops * 0.85, f = r.cpuScalarPeakGflops / r.peakBandwidthGBps, z = v(Math.max(l, f)), E = S(r.cpuScalarPeakGflops), _ = s.filter((n) => n.gflops > 0), T = _.length >= 2 ? _.map((n) => `${v(n.arithmeticIntensity).toFixed(1)},${S(n.gflops).toFixed(1)}`).join(" ") : "", q = [...h.map((n) => {
    const $ = v(n).toFixed(1);
    return `<line x1="${$}" y1="22" x2="${$}" y2="252" class="ka-rf-grid" />
              <text x="${$}" y="267" text-anchor="middle" class="ka-rf-tick">${he(n)}</text>`;
  }), ...w.map((n) => {
    const $ = S(n).toFixed(1);
    return `<line x1="56" y1="${$}" x2="598" y2="${$}" class="ka-rf-grid" />
              <text x="49" y="${(Number($) + 3.5).toFixed(1)}" text-anchor="end" class="ka-rf-tick">${he(n)}</text>`;
  })].join(`
`), y = e.projectedIntensity !== void 0 ? (() => {
    const n = v(e.projectedIntensity).toFixed(1);
    return `<line x1="${n}" y1="22" x2="${n}" y2="252" class="ka-rf-projected" />
                  <text x="${n}" y="246" text-anchor="middle" class="ka-rf-proj-label">I=${e.projectedIntensity.toFixed(2)}</text>`;
  })() : "", Z = _.map((n, $) => {
    const A = v(n.arithmeticIntensity), H = S(n.gflops), ee = n.passedAccuracy ? n.backend === "webgpu" ? "gpu" : n.regime === "compute-bound" ? "compute" : "memory" : "bad", te = $ % 2 === 0 ? -10 : 15, re = A > 503 ? "end" : A < 111 ? "start" : "middle", V = `${n.label} (${n.precision.toUpperCase()}, N=${n.n}) — I=${n.arithmeticIntensity.toFixed(2)} FLOP/B, ${n.gflops.toFixed(2)} GFLOP/s (${n.pctOfRoof.toFixed(0)}% of roof, ${n.regime})`;
    return `
        <g class="ka-rf-point" data-tone="${ee}" data-latest="${n.isLatest}" data-kernel="${ie(n.kernelId)}">
          <title>${ie(V)}</title>
          ${n.isLatest ? `<circle cx="${A.toFixed(1)}" cy="${H.toFixed(1)}" r="9.5" class="ka-rf-ring" />` : ""}
          <circle cx="${A.toFixed(1)}" cy="${H.toFixed(1)}" r="${n.isLatest ? "5.2" : "4.2"}" class="ka-rf-dot" />
          <text x="${A.toFixed(1)}" y="${(H + te).toFixed(1)}" text-anchor="${re}" class="ka-rf-pt-label">${ie(n.label)} (${n.gflops.toFixed(1)})</text>
        </g>
      `;
  }).join(`
`);
  return `
    <svg class="ka-roofline-svg" viewBox="0 0 620 290" role="img" aria-label="Log-log Roofline plot of Operational Intensity (FLOP/Byte) versus Throughput (GFLOP/s)">
      <rect x="56" y="22" width="${Math.max(0, R - 56).toFixed(1)}" height="230" class="ka-rf-zone-mem" />
      <rect x="${R.toFixed(1)}" y="22" width="${Math.max(0, 598 - R).toFixed(1)}" height="230" class="ka-rf-zone-comp" />
      ${q}
      <rect x="56" y="22" width="542" height="230" class="ka-rf-frame" />

      <line x1="${R.toFixed(1)}" y1="22" x2="${R.toFixed(1)}" y2="252" class="ka-rf-ridge" />
      <text x="${(R + 5).toFixed(1)}" y="35" class="ka-rf-ridge-label">Ridge I*=${P.toFixed(2)}</text>

      ${N ? `<line x1="${z.toFixed(1)}" y1="${E.toFixed(1)}" x2="${M.toFixed(1)}" y2="${E.toFixed(1)}" class="ka-rf-scalar" />
             <text x="${(M - 4).toFixed(1)}" y="${(E - 4).toFixed(1)}" text-anchor="end" class="ka-rf-scalar-label">Scalar roof ${r.cpuScalarPeakGflops.toFixed(1)} GFLOP/s</text>` : ""}

      <polyline points="${O}" class="ka-rf-envelope" />
      <text x="${64 .toFixed(1)}" y="${Math.max(36, K - 6).toFixed(1)}" class="ka-rf-roof-label">BW ${r.peakBandwidthGBps.toFixed(1)} GB/s × I</text>
      <text x="${(M - 5).toFixed(1)}" y="${Math.max(35, C - 5).toFixed(1)}" text-anchor="end" class="ka-rf-roof-label">Peak ${r.activeComputePeakGflops.toFixed(1)} GFLOP/s</text>

      ${y}
      ${T ? `<polyline points="${T}" class="ka-rf-trajectory" />` : ""}
      ${Z}

      <text x="${56 + 542 / 2}" y="284" text-anchor="middle" class="ka-rf-axis-title">Operational Intensity I (FLOP / Byte, log₁₀)</text>
      <text x="15" y="${22 + 230 / 2}" text-anchor="middle" transform="rotate(-90 15 ${22 + 230 / 2})" class="ka-rf-axis-title">Sustained GFLOP/s (log₁₀)</text>
    </svg>
  `.trim();
}
function Y(a) {
  return a === "wgsl_naive" || a === "wgsl_workgroup_tiled" || a === "wgsl_coarsened_4x4";
}
function ne(a, e = 32) {
  return a !== void 0 && ve.includes(a) ? a : e;
}
function me(a, e) {
  return a.id === "tiled_b32" ? e === 32 ? "tiled_b32" : `tiled_b${e}` : a.id === "simd128" ? e === 32 ? "simd128" : `simd128_b${e}` : a.shortLabel;
}
function je() {
  try {
    const a = globalThis.localStorage;
    if (a && typeof a.getItem == "function" && typeof a.setItem == "function") return a;
  } catch {
  }
  return null;
}
class Oe {
  presets = Be;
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
    this.mission = e.mission ?? null, this.storagePrefix = e.storageKeyPrefix ?? null, this.storage = this.storagePrefix !== null ? e.storage !== void 0 ? e.storage : je() : null;
    const r = this.loadPersistedKnobs(), s = e.initialKernelId ?? r?.kernelId ?? this.mission?.initialKernelId ?? "naive_ijk";
    this.selectedKernelId = this.presets.some((g) => g.id === s) ? s : "naive_ijk";
    const l = this.getPreset(this.selectedKernelId), i = e.initialPrecision ?? r?.precision ?? this.mission?.initialPrecision ?? "f64";
    this.precision = l.supportedPrecisions.includes(i) ? i : l.supportedPrecisions[0];
    const c = e.initialMatrixSize ?? r?.n ?? this.mission?.initialMatrixSize ?? 256;
    this.n = Math.max(1, Math.min(1024, Math.trunc(c))), this.tileSize = ne(e.initialTileSize ?? r?.tileSize ?? this.mission?.initialTileSize, 32), this.warmupRuns = Math.max(1, Math.trunc(e.warmupRuns ?? 2)), this.timedRuns = Math.max(5, Math.trunc(e.timedRuns ?? 7)), this.wgslSources = { wgsl_naive: this.loadPersistedWgsl("wgsl_naive") ?? U.wgsl_naive, wgsl_workgroup_tiled: this.loadPersistedWgsl("wgsl_workgroup_tiled") ?? U.wgsl_workgroup_tiled, wgsl_coarsened_4x4: this.loadPersistedWgsl("wgsl_coarsened_4x4") ?? U.wgsl_coarsened_4x4 }, this.ceilingOverrides = e.ceilingOverrides, this.cpuRunner = new Re({ workerFactory: e.workerFactory, calibrateBandwidth: e.calibrateBandwidth ?? !0 }), this.webgpuRunner = new Ce({ gpu: e.gpu });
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
    const r = ne(e, this.tileSize);
    this.tileSize = r, this.lastError = null, this.savePersistedKnobs(), this.emit();
  }
  setWgslSource(e, r) {
    this.wgslSources[e] = r, this.lastError = null, this.savePersistedWgsl(e, r), this.emit();
  }
  resetWgslSource(e) {
    e ? (this.wgslSources[e] = U[e], this.removePersistedWgsl(e)) : (this.wgslSources = { ...U }, this.removePersistedWgsl("wgsl_naive"), this.removePersistedWgsl("wgsl_workgroup_tiled"), this.removePersistedWgsl("wgsl_coarsened_4x4")), this.lastError = null, this.emit();
  }
  evaluateMission() {
    return this.mission ? this.mission.evaluate(this.state) : null;
  }
  clearHistory() {
    this.history = [], this.lastError = null, this.emit();
  }
  async run(e = {}) {
    await this.ready();
    const r = e.kernelId ?? this.selectedKernelId, s = this.getPreset(r), l = e.precision ?? this.precision, i = s.supportedPrecisions.includes(l) ? l : s.supportedPrecisions[0], c = Math.max(1, Math.min(1024, Math.trunc(e.n ?? this.n))), g = ne(e.tileSize, this.tileSize), x = Math.max(1, Math.trunc(e.warmupRuns ?? this.warmupRuns)), b = Math.max(5, Math.trunc(e.timedRuns ?? this.timedRuns));
    this.selectedKernelId = r, this.precision = i, this.n = c, this.tileSize = g, this.savePersistedKnobs(), this.running = !0, this.lastError = null, this.emit();
    try {
      const m = this.getOrComputeDataset(c), o = Y(r) ? e.wgslSource ?? this.wgslSources[r] : void 0;
      Y(r) && e.wgslSource !== void 0 && (this.wgslSources[r] = e.wgslSource, this.savePersistedWgsl(r, e.wgslSource));
      let v, S, h, w, P, G, C, L;
      if (Y(r)) {
        const y = await this.webgpuRunner.run({ wgslSource: o, n: c, aF64: m.a, bF64: m.b, warmupRuns: x, timedRuns: b });
        v = y.cOutput, S = y.samplesMs, h = y.warmupRuns, w = "webgpu-device", P = y.timingSource, C = y.shaderCompileMs, L = y.diagnostics;
      } else {
        const y = await this.cpuRunner.run({ kernelId: r, precision: i, n: c, tileSize: g, aF64: m.a, bF64: m.b, warmupRuns: x, timedRuns: b });
        v = y.cOutput, S = y.samplesMs, h = y.warmupRuns, w = y.executionContext, P = "cpu-perf-now", G = y.wasmByteLength;
      }
      const B = Le(S, c, h), K = Me(v, m.referenceF64, i), { layout: M, effectiveBytes: R, arithmeticIntensity: O } = le(r, i, c, { tileSize: g, wgslSource: o }), N = this.nextRunId++, f = me(s, g), z = this.computeActiveCeilings(s.backend, i, B.gflops, O), E = oe({ runId: N, kernelId: r, label: f, backend: s.backend, precision: i, n: c, arithmeticIntensity: O, effectiveBytes: R, flops: B.flops, gflops: B.gflops, passedAccuracy: K.passed, isLatest: !0, ceilings: z }), _ = this.findBaselineGflops(s.backend, i, c, r, B.gflops), T = _ > 0 ? B.gflops / _ : 1, q = { runId: N, kernelId: r, label: f, backend: s.backend, precision: i, n: c, tileSize: g, timing: B, accuracy: K, rooflinePoint: E, memoryLayout: M, executionContext: w, timingSource: P, wasmByteLength: G, shaderCompileMs: C, wgslDiagnostics: L, speedupVsBaseline: T };
      return this.history.push(q), this.recomputeHistoryRooflineAndSpeedups(), this.history.at(-1);
    } catch (m) {
      const o = m instanceof _e || m instanceof Error ? m.message : String(m);
      throw this.lastError = o, m;
    } finally {
      this.running = !1, this.emit();
    }
  }
  async runLadder(e) {
    await this.ready();
    const r = (e ?? (Y(this.selectedKernelId) ? "webgpu" : "wasm-cpu")) === "webgpu" ? ["wgsl_naive", "wgsl_workgroup_tiled", "wgsl_coarsened_4x4"] : ["naive_ijk", "reordered_ikj", "tiled_b32", "simd128"], s = [];
    for (const l of r) {
      const i = await this.run({ kernelId: l });
      s.push(i);
    }
    return s;
  }
  panels() {
    const e = this.history.at(-1), r = this.getPreset(this.selectedKernelId), s = Y(this.selectedKernelId) ? this.wgslSources[this.selectedKernelId] : void 0, l = le(this.selectedKernelId, this.precision, this.n, { tileSize: this.tileSize, wgslSource: s }), i = this.computeActiveCeilings(r.backend, this.precision), c = { id: "timing", kind: "table", title: "Execution Timing & Throughput", subtitle: `Warmup ${this.warmupRuns}× + ${this.timedRuns}× performance.now() runs · 2N³ = ${(2 * this.n ** 3).toLocaleString("en-US")} FLOPs`, columns: ["Kernel", "Track", "Prec", "N", "Median", "±Std", "GFLOP/s", "Speedup"], rows: [...this.history].reverse().map((h, w) => ({ cells: [h.label, h.backend === "webgpu" ? "WebGPU" : "Wasm", h.precision.toUpperCase(), String(h.n), `${h.timing.medianMs.toFixed(2)} ms`, `±${h.timing.stdDevMs.toFixed(2)}`, h.timing.gflops.toFixed(2), `${h.speedupVsBaseline.toFixed(2)}×`], tone: h.accuracy.passed ? w === 0 || h.speedupVsBaseline >= 2 ? "good" : "neutral" : "bad" })), emptyText: 'No kernel runs recorded yet. Click "Run Kernel" or "Run Optimization Ladder".', latest: e?.timing }, g = { id: "accuracy", kind: "fields", title: "Numerical Accuracy (vs FP64 Reference)", subtitle: "Frobenius relative error ||C − C_ref||_F / ||C_ref||_F", latest: e?.accuracy, fields: e ? [{ key: "Verification Verdict", value: e.accuracy.passed ? `PASS (${e.precision.toUpperCase()} < ${e.accuracy.threshold.toExponential(0)})` : `FAIL (exceeded ${e.accuracy.threshold.toExponential(0)})`, tone: e.accuracy.passed ? "good" : "bad" }, { key: "Frobenius Rel Error", value: e.accuracy.frobeniusRelError.toExponential(3), tone: e.accuracy.passed ? "good" : "bad" }, { key: "Max |C_ij − C_ref,ij|", value: e.accuracy.maxAbsError.toExponential(3) }, { key: "Reference ||C_ref||_F", value: e.accuracy.referenceFrobeniusNorm.toFixed(4), sub: `Golden FP64 ikj reference (${e.n}×${e.n})` }] : [{ key: "Verification Verdict", value: "Pending first kernel run", tone: "warn" }, { key: "Acceptance Thresholds", value: "FP64 < 1e-12 · FP32 < 1e-5" }] }, x = this.history.map((h, w) => oe({ runId: h.runId, kernelId: h.kernelId, label: h.label, backend: h.backend, precision: h.precision, n: h.n, arithmeticIntensity: h.rooflinePoint.arithmeticIntensity, effectiveBytes: h.rooflinePoint.effectiveBytes, flops: h.timing.flops, gflops: h.timing.gflops, passedAccuracy: h.accuracy.passed, isLatest: w === this.history.length - 1, ceilings: i })), b = x.at(-1), m = { id: "roofline", kind: "roofline", title: "Roofline Model (I, GFLOP/s)", subtitle: `Peak BW ${i.peakBandwidthGBps.toFixed(1)} GB/s · Ridge I* = ${i.ridgePointFlopsPerByte.toFixed(2)} FLOP/B`, ceilings: i, points: x, fields: [{ key: "Memory Bandwidth Ceiling", value: `${i.peakBandwidthGBps.toFixed(1)} GB/s`, sub: i.calibratedFromHardware ? "STREAM triad calibrated" : "Reference profile" }, { key: "Compute Roof (Active)", value: `${i.activeComputePeakGflops.toFixed(1)} GFLOP/s` }, { key: "Ridge Point (I*)", value: `${i.ridgePointFlopsPerByte.toFixed(2)} FLOP/Byte` }, { key: "Current Regime", value: b ? `${b.regime} (I = ${b.arithmeticIntensity.toFixed(2)} FLOP/B · ${b.pctOfRoof.toFixed(0)}% of roof)` : `Projected I = ${l.arithmeticIntensity.toFixed(2)} FLOP/B`, tone: b?.regime === "compute-bound" ? "good" : "warn" }] }, o = l.layout, v = o.localityPattern === "l1-spill-to-l2", S = { id: "memory-layout", kind: "memory-layout", title: "Memory Layout & Cache Locality", subtitle: `${me(r, this.tileSize)} · ${this.n}×${this.n} ${this.precision.toUpperCase()} (${X(o.totalFootprintBytes)} total A+B+C)`, layout: o, fields: [{ key: "Loop / Dispatch Order", value: o.loopOrder }, { key: "Inner Access (A / B)", value: `A: ${o.strideA} · B: ${o.strideB}`, tone: o.localityPattern === "strided-cache-thrash" || o.localityPattern === "global-vram-naive" || v ? "warn" : "good" }, { key: "Tile / Register Blocking", value: `${o.tileShape} (${o.vectorLanes} lane${o.vectorLanes === 1 ? "" : "s"})`, tone: v ? "warn" : "neutral" }, { key: "Active Tile Working Set", value: o.tileWorkingSetBytes > 0 ? v ? `${X(o.tileWorkingSetBytes)} (exceeds 48 KiB L1d → L2 spill!)` : `${X(o.tileWorkingSetBytes)} (vs 32–48 KiB L1d / SRAM)` : `${X(o.totalFootprintBytes)} uncached global stream`, tone: o.tileWorkingSetBytes > 0 ? o.tileWorkingSetBytes <= xe ? "good" : "warn" : "neutral" }, { key: "Operational Intensity (I)", value: `${l.arithmeticIntensity.toFixed(2)} FLOP/Byte` }] };
    return [c, g, m, S];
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
      r === U[e] ? this.storage.removeItem(s) : this.storage.setItem(s, r);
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
    const { a: s, b: l } = Ge(e), i = Ke(s, l, e), c = { n: e, a: s, b: l, referenceF64: i };
    return this.datasetCache.set(e, c), c;
  }
  findBaselineGflops(e, r, s, l, i) {
    const c = e === "webgpu" ? "wgsl_naive" : "naive_ijk", g = this.history.find((o) => o.kernelId === c && o.precision === r && o.n === s);
    if (g) return g.timing.gflops;
    if (l === c && r === "f64") return i;
    const x = this.history.find((o) => o.kernelId === c && o.n === s);
    if (x) return x.timing.gflops;
    if (l === c) return i;
    const b = this.history.find((o) => o.backend === e && o.precision === r && o.n === s);
    if (b) return b.timing.gflops;
    const m = this.history.find((o) => o.backend === e && o.n === s);
    return m ? m.timing.gflops : i;
  }
  computeActiveCeilings(e, r, s, l) {
    let i = null, c = null, g = this.cpuRunner.calibratedBandwidthGBps ?? 0;
    for (const b of this.history) if (b.backend === "wasm-cpu" && b.precision === r && (i === null || b.timing.gflops > i) && (i = b.timing.gflops), b.backend === "webgpu" && (c === null || b.timing.gflops > c) && (c = b.timing.gflops), b.rooflinePoint.arithmeticIntensity <= 2.5) {
      const m = b.timing.gflops / Math.max(b.rooflinePoint.arithmeticIntensity, 0.05);
      m > g && (g = m * 1.08);
    }
    s !== void 0 && (e === "webgpu" ? c = Math.max(c ?? 0, s) : i = Math.max(i ?? 0, s), l !== void 0 && l <= 2.5 && (g = Math.max(g, s / Math.max(l, 0.05) * 1.08)));
    const x = this.cpuRunner.calibratedBandwidthGBps !== null ? Math.max(this.cpuRunner.calibratedBandwidthGBps, g) : g > 0 ? g : null;
    return ze({ backend: e, precision: r, calibratedBandwidthGBps: x, observedSimdGflops: i, observedWebGpuGflops: c, overrides: this.ceilingOverrides });
  }
  recomputeHistoryRooflineAndSpeedups() {
    this.history = this.history.map((e, r) => {
      const s = this.computeActiveCeilings(e.backend, e.precision), l = oe({ runId: e.runId, kernelId: e.kernelId, label: e.label, backend: e.backend, precision: e.precision, n: e.n, arithmeticIntensity: e.rooflinePoint.arithmeticIntensity, effectiveBytes: e.rooflinePoint.effectiveBytes, flops: e.timing.flops, gflops: e.timing.gflops, passedAccuracy: e.accuracy.passed, isLatest: r === this.history.length - 1, ceilings: s }), i = this.findBaselineGflops(e.backend, e.precision, e.n, e.kernelId, e.timing.gflops);
      return { ...e, rooflinePoint: l, speedupVsBaseline: i > 0 ? e.timing.gflops / i : 1 };
    });
  }
}
function Ne(a = {}) {
  return new Oe(a);
}
const Te = [64, 128, 256, 384, 512], fe = "sb-kernels-arena-styles";
function k(a) {
  return a.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function ke(a) {
  return k(a).replace(/`([^`]+)`/g, "<code>$1</code>");
}
function Ue(a) {
  if (a.getElementById(fe)) return;
  const e = a.createElement("style");
  e.id = fe, e.textContent = Ee, a.head.appendChild(e);
}
function D(a) {
  return a === "wgsl_naive" || a === "wgsl_workgroup_tiled" || a === "wgsl_coarsened_4x4";
}
async function qe(a, e = {}) {
  Ue(a.ownerDocument);
  const r = !e.session, s = e.session ?? Ne({ ...e, storageKeyPrefix: e.storageKeyPrefix === void 0 ? "hpc4-kernels" : e.storageKeyPrefix });
  await s.ready();
  const l = s.mission, i = e.chrome ?? "standalone", c = i === "standalone" ? "main" : "div", g = e.theme ? ` data-theme="${e.theme}"` : "", x = new AbortController(), b = { signal: x.signal }, m = (s.state.wasmByteLength / 1024).toFixed(1), o = s.presets.filter((t) => t.backend === "wasm-cpu"), v = s.presets.filter((t) => t.backend === "webgpu"), S = i === "standalone" ? `<header class="ka-topbar">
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
        </header>` : "", h = l ? `<section class="ka-brief" aria-label="Kernel lab brief">
        <div>
          <p class="ka-eyebrow">${k(l.eyebrow)}</p>
          <h2 class="ka-brief-title">${k(l.title)}</h2>
          <p class="ka-objective">${k(l.objective)}</p>
          <details class="ka-hints">
            <summary>Need a nudge? (${l.hints.length} progressive hints)</summary>
            <ol>
              ${l.hints.map((t) => `<li>${ke(t)}</li>`).join("")}
            </ol>
          </details>
        </div>
        <div>
          <ul class="ka-checkpoints" data-role="checkpoint-list" aria-label="Mission checkpoints"></ul>
          <div class="ka-complete-banner" data-role="complete-banner" hidden></div>
        </div>
      </section>` : "";
  a.innerHTML = `
    <div class="sb-root" data-chrome="${i}"${g}>
      <${c} class="ka-shell" data-chrome="${i}">
        ${S}
        ${h}
        <section class="ka-controls" aria-label="Kernel controls">
          <div class="ka-stepper">
            <span class="ka-group-label">CPU Wasm:</span>
            ${o.map((t) => `<button type="button" class="ka-preset-btn" data-backend="wasm-cpu" data-preset="${k(t.id)}" aria-pressed="false">${k(`${t.stepNumber}. ${t.shortLabel}`)}</button>`).join("")}
            <span class="ka-group-label" style="margin-left:6px">WebGPU WGSL:</span>
            ${v.map((t, d) => `<button type="button" class="ka-preset-btn" data-backend="webgpu" data-preset="${k(t.id)}" aria-pressed="false">${k(`G${d + 1}. ${t.shortLabel}`)}</button>`).join("")}
          </div>
          <div class="ka-knobs">
            <div>
              <span class="ka-group-label">N:</span>
              <div class="ka-seg" role="group" aria-label="Matrix size N">
                ${Te.map((t) => `<button type="button" class="ka-seg-btn" data-size="${t}" aria-pressed="false">${t}</button>`).join("")}
              </div>
            </div>
            <div title="Cache-blocking tile dimension B for Step 3 (tiled) and Step 4 (simd128) — try B=32 (fits L1d) vs B=128 (spills L1d)">
              <span class="ka-group-label">Tile B:</span>
              <div class="ka-seg" role="group" aria-label="CPU cache block size B">
                ${ve.map((t) => `<button type="button" class="ka-seg-btn" data-tile="${t}" aria-pressed="false">${t}</button>`).join("")}
              </div>
            </div>
            <div>
              <span class="ka-group-label">Precision:</span>
              <div class="ka-seg" role="group" aria-label="Floating point precision">
                <button type="button" class="ka-seg-btn" data-precision="f64" aria-pressed="false">FP64</button>
                <button type="button" class="ka-seg-btn" data-precision="f32" aria-pressed="false">FP32</button>
              </div>
            </div>
            ${i === "embedded" ? `<div class="ka-actions">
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
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                <span class="ka-badge" data-role="editor-mode-badge">Read-only C reference</span>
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
  const w = a.querySelector('[data-role="webgpu-badge"]'), P = a.querySelector('[data-role="accuracy-badge"]'), G = a.querySelector('[data-role="progress-badge"]'), C = a.querySelector('[data-role="checkpoint-list"]'), L = a.querySelector('[data-role="complete-banner"]'), B = a.querySelector('[data-role="editor-title"]'), K = a.querySelector('[data-role="editor-mode-badge"]'), M = a.querySelector('[data-role="editor-meta"]'), R = a.querySelector('[data-action="reset-wgsl"]'), O = a.querySelector('[data-role="preset-summary"]'), N = a.querySelector('[data-role="preset-hint"]'), f = a.querySelector('[data-role="code-editor"]'), z = a.querySelector('[data-role="error-banner"]'), E = a.querySelector('[data-role="foot-left"]'), _ = a.querySelector('[data-role="foot-right"]'), T = a.querySelector('[data-role="roofline-title"]'), q = a.querySelector('[data-role="roofline-sub"]'), y = a.querySelector('[data-role="roofline-svg-host"]'), Z = a.querySelector('[data-role="inspector-panels"]'), n = [...a.querySelectorAll('[data-action="run-kernel"]')], $ = [...a.querySelectorAll('[data-action="run-ladder"]')], A = [...a.querySelectorAll('[data-action="clear-history"]')], H = [...a.querySelectorAll("[data-preset]")], ee = [...a.querySelectorAll("[data-size]")], te = [...a.querySelectorAll("[data-tile]")], re = [...a.querySelectorAll("[data-precision]")];
  let V = !1, de = "", ae = !1;
  function ye(t, d, u) {
    const I = t.rows.length ? `<table class="ka-table">
          <thead><tr>${t.columns.map((F) => `<th>${k(F)}</th>`).join("")}</tr></thead>
          <tbody>
            ${t.rows.map((F) => `<tr data-tone="${F.tone ?? "neutral"}">${F.cells.map((W) => `<td>${k(W)}</td>`).join("")}</tr>`).join("")}
          </tbody>
        </table>` : `<p class="ka-empty">${k(t.emptyText)}</p>`, j = (F) => `<div class="ka-fields">
        ${F.map((W) => `<div>
              <div class="ka-field-key">${k(W.key)}</div>
              <div class="ka-field-val" data-tone="${W.tone ?? "neutral"}">${k(W.value)}</div>
            </div>`).join("")}
      </div>`;
    return `
      <section class="ka-panel" data-panel="accuracy">
        <h3>${k(d.title)}</h3>
        <p class="ka-panel-sub">${k(d.subtitle)}</p>
        ${j(d.fields)}
      </section>
      <section class="ka-panel" data-panel="memory-layout">
        <h3>${k(u.title)}</h3>
        <p class="ka-panel-sub">${k(u.subtitle)}</p>
        ${j(u.fields)}
        <ul class="ka-notes">
          ${u.layout.notes.map((F) => `<li>${k(F)}</li>`).join("")}
        </ul>
      </section>
      <section class="ka-panel" data-panel="timing">
        <h3>${k(t.title)}</h3>
        <p class="ka-panel-sub">${k(t.subtitle)}</p>
        ${I}
      </section>
    `;
  }
  function we(t) {
    if (!t) return;
    const d = t.checkpoints.filter((u) => u.passed).length;
    G && (G.textContent = `Checkpoints: ${d} / ${t.checkpoints.length}`, G.dataset.tone = t.completed ? "good" : "warn"), C && (C.innerHTML = t.checkpoints.map((u) => `<li class="ka-checkpoint" data-passed="${u.passed}">
            <span class="ka-check-icon" aria-hidden="true">${u.passed ? "✓" : "·"}</span>
            <div>
              <strong>${k(u.label)}</strong>
              <small>${ke(u.detail)}</small>
            </div>
          </li>`).join("")), L && (t.completed ? (L.hidden = !1, L.textContent = t.summary) : L.hidden = !0), t.completed && !ae ? (ae = !0, e.onComplete?.(t)) : t.completed || (ae = !1);
  }
  function ce() {
    const t = s.state, d = s.presets.find((p) => p.id === t.selectedKernelId), u = D(d.id), I = d.id === "tiled_b32" || d.id === "simd128", j = !u || t.webgpu.available;
    if (w) if (t.webgpu.available) {
      const p = t.webgpu.timestampQuery ? " · hw-ns" : "";
      w.textContent = `WebGPU · ${t.webgpu.adapterLabel}${p}`, w.dataset.tone = "good";
    } else w.textContent = "WebGPU N/A · CPU Wasm Active", w.dataset.tone = "neutral";
    const F = t.history.at(-1);
    P && (F ? F.accuracy.passed ? (P.textContent = `Verified: relErr ${F.accuracy.frobeniusRelError.toExponential(2)}`, P.dataset.tone = "good") : (P.textContent = `Accuracy FAIL: ${F.accuracy.frobeniusRelError.toExponential(2)}`, P.dataset.tone = "bad") : (P.textContent = "Ref: FP64 < 1e-12 · FP32 < 1e-5", P.dataset.tone = "neutral")), we(s.evaluateMission());
    for (const p of H) p.setAttribute("aria-pressed", String(p.dataset.preset === t.selectedKernelId));
    for (const p of ee) p.setAttribute("aria-pressed", String(Number(p.dataset.size) === t.n)), p.disabled = t.running;
    for (const p of te) p.setAttribute("aria-pressed", String(Number(p.dataset.tile) === t.tileSize)), p.disabled = t.running || !I;
    for (const p of re) {
      const ge = p.dataset.precision;
      p.setAttribute("aria-pressed", String(ge === t.precision)), p.disabled = t.running || !d.supportedPrecisions.includes(ge);
    }
    for (const p of n) p.disabled = t.running || !j, p.textContent = t.running ? "Running…" : j ? u ? "Compile & Run WGSL" : "Run Kernel" : "WebGPU Unavailable";
    for (const p of $) p.disabled = t.running || !j;
    for (const p of A) p.disabled = t.running || t.history.length === 0;
    B.textContent = u ? `Live WebGPU Compute Shader · ${d.shortLabel}.wgsl` : I ? `Freestanding C + SIMD128 Reference · ${d.shortLabel} (B=${t.tileSize}, ${t.precision.toUpperCase()}).c` : `Freestanding C + SIMD128 Reference · ${d.shortLabel} (${t.precision.toUpperCase()}).c`, K.textContent = u ? "Editable WGSL" : "Read-only C reference", K.dataset.tone = u ? "good" : "neutral", M.textContent = u ? t.webgpu.available ? "Compiled natively via GPUDevice" : "navigator.gpu unavailable here" : `Synthesized to ${m} KB wasm32`, R.hidden = !u, O.textContent = d.summary, N.textContent = `Next step → ${d.optimizationHint}`, f.readOnly = !d.editable, f.setAttribute("aria-label", u ? "Editable WebGPU WGSL shader source" : "Read-only C and SIMD128 reference source");
    const W = u ? d.id : `${d.id}:${t.tileSize}:${t.precision}`, ue = u ? t.wgslSources[d.id] : We(d, t.tileSize, t.precision);
    (!V || de !== W) && (f.value !== ue && (f.value = ue), de = W);
    const be = t.lastError ?? (j ? null : t.webgpu.reason ?? "WebGPU unavailable.");
    if (be ? (z.hidden = !1, z.textContent = be) : (z.hidden = !0, z.textContent = ""), E.textContent = `${t.warmupRuns} warmup + ${t.timedRuns} timed runs · 2N³ = ${(2 * t.n ** 3).toLocaleString("en-US")} FLOPs`, u) _.textContent = "Ctrl/Cmd+Enter to compile & run";
    else {
      const p = I ? "Use N / Tile B / Precision knobs" : "Use N / Precision knobs";
      _.innerHTML = `${p} · <button type="button" class="ka-foot-link" data-preset="wgsl_naive">Switch to G1–G3 WGSL to edit code →</button>`;
    }
    const Q = s.panels(), Se = Q.find((p) => p.id === "timing"), Pe = Q.find((p) => p.id === "accuracy"), se = Q.find((p) => p.id === "roofline"), Fe = Q.find((p) => p.id === "memory-layout"), Ie = le(t.selectedKernelId, t.precision, t.n, { tileSize: t.tileSize, wgslSource: u ? t.wgslSources[d.id] : void 0 });
    T.textContent = se.title, q.textContent = se.subtitle, y.innerHTML = Ae(se, { projectedIntensity: Ie.arithmeticIntensity }), Z.innerHTML = ye(Se, Pe, Fe);
  }
  async function J() {
    const t = s.state.selectedKernelId;
    D(t) && s.setWgslSource(t, f.value);
    const d = await s.run();
    return e.onRunComplete?.(d), d;
  }
  async function pe() {
    const t = s.state.selectedKernelId;
    D(t) && s.setWgslSource(t, f.value);
    const d = await s.runLadder(), u = d.at(-1);
    return u && e.onRunComplete?.(u), d;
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
    const u = d.dataset.action;
    if (u === "run-kernel") J().catch(() => {
    });
    else if (u === "run-ladder") pe().catch(() => {
    });
    else if (u === "clear-history") s.clearHistory();
    else if (u === "reset-wgsl") {
      const I = s.state.selectedKernelId;
      D(I) && (s.resetWgslSource(I), f.value = s.state.wgslSources[I]);
    }
  }, b), f.addEventListener("focus", () => {
    V = !0;
  }, b), f.addEventListener("blur", () => {
    V = !1;
  }, b), f.addEventListener("input", () => {
    const t = s.state.selectedKernelId;
    D(t) && s.setWgslSource(t, f.value);
  }, b), f.addEventListener("keydown", (t) => {
    if ((t.ctrlKey || t.metaKey) && t.key === "Enter") {
      t.preventDefault(), J().catch(() => {
      });
      return;
    }
    if (t.key === "Tab" && !f.readOnly) {
      t.preventDefault();
      const d = f.selectionStart, u = f.selectionEnd;
      f.value = `${f.value.slice(0, d)}  ${f.value.slice(u)}`, f.selectionStart = f.selectionEnd = d + 2;
      const I = s.state.selectedKernelId;
      D(I) && s.setWgslSource(I, f.value);
    }
  }, b);
  const $e = s.subscribe(() => {
    ce();
  });
  return ce(), e.autoRunInitial && await J().catch(() => {
  }), { session: s, runSelected: J, runLadder: pe, dispose() {
    x.abort(), $e(), r && s.dispose(), a.innerHTML = "";
  } };
}
const He = { id: "climb-the-roofline", eyebrow: "Guided Kernel Lab · Cache Blocking, SIMD128 & Roofline Physics", title: "Climb the GEMM Roofline from Cache Thrash to Vector Peak", summary: "Measure stride-N L1d cache thrashing, tune cache-blocking Tile B against the 48 KiB L1d ceiling, cross Ridge Point I* with 128-bit SIMD, and double lane throughput in FP32 or WebGPU shared SRAM.", objective: "Complete all 4 Roofline milestones at N ≥ 256 while keeping Frobenius relative error within strict verification bounds (< 1e-12 for FP64, < 1e-5 for FP32).", initialKernelId: "naive_ijk", initialPrecision: "f64", initialMatrixSize: 256, initialTileSize: 32, hints: ["Start by clicking `Run Kernel` on `1. naive_ijk` (`N = 256`, `FP64`) to anchor your memory-bound baseline (`I ≈ 0.25 FLOP/B`).", "Select `3. tiled_b32` (or `4. simd128`) and compare `Tile B = 32` (`24.0 KiB`, fits inside `48 KiB` L1d) against `Tile B = 128` (`384.0 KiB`, spills L1d to L2!). Watch both the Memory Layout panel and sustained GFLOP/s.", "Run `4. simd128` with an L1d-resident tile (`B = 16` or `32`, `N ≥ 256`) so 8 × 128-bit vector accumulators push Operational Intensity `I` past Ridge Point `I*` into the green `compute-bound` zone.", "Switch `Precision` from `FP64` to `FP32` and run `4. simd128` (`f32x4` packs 4 floats per 128-bit register instead of 2 doubles) — or run `G2. wgsl_tiled` on WebGPU — verifying `frobeniusRelError < 1e-5`."], checkpoints: [{ id: "measure-baseline", label: "Measure stride-N cache-thrashing baseline", detail: "Run `1. naive_ijk` at `N ≥ 256` to record the memory-bound dot-product baseline." }, { id: "explore-tile-sizes", label: "Compare Tile B sizes & fit working set inside 48 KiB L1d", detail: "Run `3. tiled_b32` or `4. simd128` at `N ≥ 256` across at least 2 different `Tile B` sizes, including one L1d-resident tile (`≤ 48 KiB`)." }, { id: "cross-ridge-simd", label: "Cross Ridge Point I* into the compute-bound regime", detail: "Reach `compute-bound` at `N ≥ 256` using `4. simd128` (`v128` register tile) or `G2. wgsl_tiled` with verified accuracy." }, { id: "double-lanes-fp32", label: "Double SIMD lane density in FP32 (or WebGPU var<workgroup>)", detail: "Run `4. simd128` in `FP32` (`f32x4`) or `G2. wgsl_tiled` at `N ≥ 256` with Frobenius relative error `< 1e-5`." }], evaluate(a) {
  const e = a.history.some((o) => o.kernelId === "naive_ijk" && o.n >= 256 && o.accuracy.passed), r = a.history.filter((o) => (o.kernelId === "tiled_b32" || o.kernelId === "simd128") && o.n >= 256 && o.accuracy.passed), s = new Set(r.map((o) => o.tileSize)), l = r.some((o) => o.memoryLayout.tileWorkingSetBytes > 0 && o.memoryLayout.tileWorkingSetBytes <= xe), i = s.size >= 2 && l, c = a.history.some((o) => (o.kernelId === "simd128" || o.kernelId === "wgsl_workgroup_tiled" || o.kernelId === "wgsl_coarsened_4x4") && o.n >= 256 && o.accuracy.passed && o.rooflinePoint.regime === "compute-bound"), g = a.history.some((o) => (o.kernelId === "simd128" || o.kernelId === "wgsl_workgroup_tiled" || o.kernelId === "wgsl_coarsened_4x4") && o.precision === "f32" && o.n >= 256 && o.accuracy.passed), x = [{ ...this.checkpoints[0], passed: e }, { ...this.checkpoints[1], passed: i }, { ...this.checkpoints[2], passed: c }, { ...this.checkpoints[3], passed: g }], b = x.filter((o) => o.passed).length, m = b === x.length;
  return { completed: m, checkpoints: x, summary: m ? "Roofline climbed! You diagnosed stride-N L1d thrashing, sized tiles for the 48 KiB L1d budget, crossed Ridge Point I* with SIMD128, and doubled lane throughput in FP32." : `${b} / ${x.length} Roofline checkpoints complete` };
} };
export {
  Je as ACCURACY_THRESHOLDS,
  ve as CPU_TILE_SIZES,
  Qe as CPU_WASM_WORKER_SOURCE,
  Re as CpuWasmRunner,
  U as DEFAULT_WGSL_SOURCES,
  Xe as GPU_BUFFER_USAGE,
  Ze as GPU_MAP_MODE_READ,
  Ee as KERNEL_ARENA_CSS,
  Be as KERNEL_PRESETS,
  Oe as KernelBenchmarkSession,
  xe as L1D_CACHE_CAPACITY_BYTES,
  et as WGSL_COARSENED_4X4_SHADER,
  tt as WGSL_NAIVE_SHADER,
  rt as WGSL_WORKGROUP_TILED_SHADER,
  Ce as WebGpuRunner,
  _e as WgslCompilationError,
  at as analyzeWgslSource,
  st as buildFreestandingGemmWasmBinary,
  oe as buildRooflinePoint,
  He as climbTheRooflineMission,
  Ke as computeReferenceGemmF64,
  ze as computeRooflineCeilings,
  Le as computeTimingStats,
  Ne as createKernelSession,
  le as describeMemoryAndIntensity,
  Ge as fillDeterministicMatricesF64,
  X as formatBytes,
  We as formatCpuKernelSource,
  ot as getWasmGemmExportName,
  it as instantiateFreestandingGemmWasm,
  qe as mountKernelArena,
  nt as parseWgslDispatchSpec,
  Ae as renderRooflineSvg,
  Me as verifyFrobeniusAccuracy
};
