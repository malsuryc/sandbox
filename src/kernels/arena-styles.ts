/**
 * Strictly `.sb-root`-scoped CSS for `mountKernelArena`.
 * Never emits `:root`, `html`, `body`, `*`, or bare element selectors so it embeds safely anywhere.
 */
export const KERNEL_ARENA_CSS = `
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
`
