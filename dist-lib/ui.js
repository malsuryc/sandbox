import { S as ie } from "./session.js";
function z(r) {
  return r.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function Q(r, v) {
  const a = Math.max(0, Math.min(r.length, v)), m = r.slice(0, a), q = (m.match(/\n/g)?.length ?? 0) + 1, S = m.lastIndexOf(`
`) + 1, i = r.indexOf(`
`, a), b = i < 0 ? r.length : i;
  return { line: q, col: a - S + 1, lineStart: S, lineEnd: b };
}
function U(r, v, a) {
  const m = r.split(`
`), q = Math.max(1, Math.min(m.length, v));
  let S = 0;
  for (let b = 0; b < q - 1; b++) S += m[b].length + 1;
  const i = m[q - 1].length;
  return S + Math.max(0, Math.min(i, a - 1));
}
function re(r, v, a, m) {
  let q = a.initialContent, S = !1, i = a.kind === "vim" ? "normal" : "insert", b = "", k = !1;
  const x = [a.initialContent];
  r.innerHTML = `
    <div class="sb-tedit" data-editor-kind="${a.kind}">
      <div class="sb-tedit-bar">
        <span class="sb-tedit-title">
          ${a.kind === "nano" ? "GNU nano" : "VIM"} · ${z(a.displayPath)}
          <em data-role="dirty-flag">${a.isNewFile ? "[New File]" : ""}</em>
        </span>
        <div class="sb-tedit-quick">
          ${a.kind === "vim" ? `<button type="button" class="sb-tedit-btn" data-ed-action="vim-insert">i Insert</button>
                 <button type="button" class="sb-tedit-btn" data-ed-action="vim-wq">:wq Save &amp; Quit</button>
                 <button type="button" class="sb-tedit-btn" data-ed-action="vim-qbang">:q! Quit</button>` : `<button type="button" class="sb-tedit-btn" data-ed-action="nano-save">^O Write Out</button>
                 <button type="button" class="sb-tedit-btn" data-ed-action="nano-exit">^X Exit</button>`}
        </div>
      </div>
      <textarea
        class="sb-tedit-area"
        data-role="tedit-area"
        spellcheck="false"
        aria-label="${a.kind} buffer for ${z(a.displayPath)}"
      ></textarea>
      <div class="sb-tedit-foot">
        <span class="sb-tedit-status" data-role="tedit-status"></span>
        <input
          class="sb-tedit-ex"
          data-role="tedit-ex"
          type="text"
          spellcheck="false"
          autocomplete="off"
          hidden
          aria-label="Vim command line"
        />
        <span class="sb-tedit-pos" data-role="tedit-pos">Ln 1, Col 1</span>
      </div>
    </div>
  `;
  const n = r.querySelector('[data-role="tedit-area"]'), D = r.querySelector('[data-role="dirty-flag"]'), L = r.querySelector('[data-role="tedit-status"]'), w = r.querySelector('[data-role="tedit-ex"]'), j = r.querySelector('[data-role="tedit-pos"]');
  n.value = a.initialContent, n.setSelectionRange(0, 0);
  function f() {
    const { line: t, col: o } = Q(n.value, n.selectionStart);
    j.textContent = `Ln ${t}, Col ${o}`;
  }
  function C(t, o = !1) {
    L.textContent = t, L.dataset.error = o ? "true" : "false";
  }
  function F() {
    S = n.value !== q, D.textContent = S ? "[Modified]" : a.isNewFile && q === "" ? "[New File]" : "";
  }
  function y(t, o) {
    i = t, b = "", t === "normal" ? (n.readOnly = !0, w.hidden = !0, L.hidden = !1, C(o ?? '-- NORMAL -- (press "i" to edit, ":wq" to save & quit)'), n.focus()) : t === "insert" ? (n.readOnly = !1, w.hidden = !0, L.hidden = !1, C(o ?? "-- INSERT -- (press Esc for Normal mode)"), n.focus()) : (n.readOnly = !0, L.hidden = !0, w.hidden = !1, w.value = ":", w.focus(), w.setSelectionRange(1, 1));
  }
  async function T() {
    const t = n.value.endsWith(`
`) || n.value === "" ? n.value : `${n.value}
`;
    return n.value = t, await v.saveEditor(t), q = t, F(), t === "" ? 0 : t.split(`
`).length - (t.endsWith(`
`) ? 1 : 0);
  }
  function M(t) {
    v.closeEditor(), m(t);
  }
  a.kind === "nano" ? (n.readOnly = !1, C("^O Write Out (Ctrl+S)   ^X Exit (Esc)")) : y("normal"), f(), n.addEventListener("input", () => {
    x.at(-1) !== n.value && (x.push(n.value), x.length > 50 && x.shift()), k = !1, F(), f();
  }), n.addEventListener("click", f), n.addEventListener("keyup", f), n.addEventListener("keydown", (t) => {
    if (a.kind === "nano") {
      if (k) {
        if (t.key.toLowerCase() === "y") {
          t.preventDefault(), T().then((u) => M(`[nano: saved ${a.displayPath} (${u} lines)]`));
          return;
        }
        if (t.key.toLowerCase() === "n") {
          t.preventDefault(), M(`[nano: closed ${a.displayPath} without saving]`);
          return;
        }
        if (t.key === "Escape" || t.ctrlKey && t.key.toLowerCase() === "c") {
          t.preventDefault(), k = !1, C("^O Write Out (Ctrl+S)   ^X Exit (Esc)");
          return;
        }
      }
      if ((t.ctrlKey || t.metaKey) && (t.key.toLowerCase() === "o" || t.key.toLowerCase() === "s")) {
        t.preventDefault(), T().then((u) => {
          C(`[ Wrote ${u} lines to ${a.displayPath} ]   ^X Exit`);
        });
        return;
      }
      ((t.ctrlKey || t.metaKey) && t.key.toLowerCase() === "x" || t.key === "Escape") && (t.preventDefault(), S ? (k = !0, C("Save modified buffer before exit? Press Y (Yes), N (No), or Esc (Cancel)", !0)) : M());
      return;
    }
    if (i === "insert") {
      (t.key === "Escape" || t.ctrlKey && t.key === "[") && (t.preventDefault(), y("normal"));
      return;
    }
    if (i !== "normal" || t.ctrlKey || t.metaKey || t.altKey) return;
    const o = n.selectionStart, s = Q(n.value, o);
    if (b === "d") {
      if (t.preventDefault(), b = "", t.key === "d") {
        x.push(n.value);
        const u = s.lineEnd < n.value.length, A = u ? s.lineStart : Math.max(0, s.lineStart - 1), W = u ? s.lineEnd + 1 : s.lineEnd;
        n.value = n.value.slice(0, A) + n.value.slice(W);
        const N = Math.min(s.lineStart, n.value.length);
        n.setSelectionRange(N, N), F(), f(), C("1 line deleted");
      }
      return;
    }
    if (b === "g") {
      t.preventDefault(), b = "", t.key === "g" && (n.setSelectionRange(0, 0), f());
      return;
    }
    if (b === "Z") {
      t.preventDefault(), b = "", t.key === "Z" && T().then((u) => M(`[vim: "${a.displayPath}" ${u}L written]`));
      return;
    }
    switch (t.key) {
      case "i":
        t.preventDefault(), y("insert");
        break;
      case "a": {
        t.preventDefault();
        const u = Math.min(s.lineEnd, o + 1);
        n.setSelectionRange(u, u), y("insert");
        break;
      }
      case "I":
        t.preventDefault(), n.setSelectionRange(s.lineStart, s.lineStart), y("insert");
        break;
      case "A":
        t.preventDefault(), n.setSelectionRange(s.lineEnd, s.lineEnd), y("insert");
        break;
      case "o": {
        t.preventDefault(), x.push(n.value), n.value = `${n.value.slice(0, s.lineEnd)}
${n.value.slice(s.lineEnd)}`;
        const u = s.lineEnd + 1;
        n.setSelectionRange(u, u), F(), y("insert");
        break;
      }
      case "h":
        t.preventDefault(), n.setSelectionRange(Math.max(s.lineStart, o - 1), Math.max(s.lineStart, o - 1)), f();
        break;
      case "l":
        t.preventDefault(), n.setSelectionRange(Math.min(s.lineEnd, o + 1), Math.min(s.lineEnd, o + 1)), f();
        break;
      case "j": {
        t.preventDefault();
        const u = U(n.value, s.line + 1, s.col);
        n.setSelectionRange(u, u), f();
        break;
      }
      case "k": {
        t.preventDefault();
        const u = U(n.value, s.line - 1, s.col);
        n.setSelectionRange(u, u), f();
        break;
      }
      case "0":
        t.preventDefault(), n.setSelectionRange(s.lineStart, s.lineStart), f();
        break;
      case "$":
        t.preventDefault(), n.setSelectionRange(s.lineEnd, s.lineEnd), f();
        break;
      case "G":
        t.preventDefault(), n.setSelectionRange(n.value.length, n.value.length), f();
        break;
      case "x":
        t.preventDefault(), o < s.lineEnd && (x.push(n.value), n.value = n.value.slice(0, o) + n.value.slice(o + 1), n.setSelectionRange(o, o), F(), f());
        break;
      case "u":
        t.preventDefault(), x.length > 1 ? (x.pop(), n.value = x.at(-1), F(), f(), C("Undo")) : C("Already at oldest change");
        break;
      case "d":
      case "g":
      case "Z":
        t.preventDefault(), b = t.key;
        break;
      case ":":
        t.preventDefault(), y("command");
        break;
    }
  });
  async function H(t) {
    const o = t.replace(/^:+/, "").trim();
    if (!o) {
      y("normal");
      return;
    }
    if (/^\d+$/.test(o)) {
      const s = Number.parseInt(o, 10), u = U(n.value, s, 1);
      n.setSelectionRange(u, u), f(), y("normal");
      return;
    }
    if (o === "w" || o === "write") {
      const s = await T();
      y("normal", `"${a.displayPath}" ${s}L, ${q.length}B written`);
      return;
    }
    if (o === "wq" || o === "wq!" || o === "x") {
      const s = await T();
      M(`[vim: "${a.displayPath}" ${s}L written]`);
      return;
    }
    if (o === "q" || o === "quit") {
      S ? (y("normal", "E37: No write since last change (add ! to override, e.g. :q! or :wq)"), L.dataset.error = "true") : M();
      return;
    }
    if (o === "q!" || o === "quit!") {
      M(`[vim: closed ${a.displayPath} without saving]`);
      return;
    }
    y("normal", `E492: Not an editor command: ${o}`), L.dataset.error = "true";
  }
  return w.addEventListener("keydown", (t) => {
    if (t.key === "Escape") {
      t.preventDefault(), y("normal");
      return;
    }
    if (t.key === "Backspace" && w.value.length <= 1) {
      t.preventDefault(), y("normal");
      return;
    }
    t.key === "Enter" && (t.preventDefault(), H(w.value));
  }), r.addEventListener("click", (t) => {
    const o = t.target?.closest("[data-ed-action]");
    if (!o) return;
    const s = o.dataset.edAction;
    s === "vim-insert" ? y("insert") : s === "vim-wq" ? H("wq") : s === "vim-qbang" ? H("q!") : s === "nano-save" ? T().then((u) => C(`[ Wrote ${u} lines to ${a.displayPath} ]   ^X Exit`)) : s === "nano-exit" && (S ? (k = !0, C("Save modified buffer before exit? Press Y (Yes), N (No), or Esc (Cancel)", !0), n.focus()) : M());
  }), { focus() {
    i === "command" ? w.focus() : n.focus();
  }, destroy() {
    r.innerHTML = "";
  } };
}
const oe = ["sinfo", "lscpu", "module avail", "srun -p gpu-a30 -G 1 --pty /bin/bash", "vim examples/gpu_probe.sbatch", "sbatch examples/gpu_probe.sbatch"];
function l(r) {
  return r.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function V(r) {
  return l(r).replace(/`([^`]+)`/g, "<code>$1</code>");
}
function de(r) {
  if (!r.length) return "";
  let v = r[0];
  for (const a of r.slice(1)) {
    let m = 0;
    for (; m < v.length && m < a.length && v[m] === a[m]; ) m++;
    v = v.slice(0, m);
  }
  return v;
}
async function ue(r, v = {}) {
  const a = v.mission, m = v.chrome ?? "standalone", q = a ? "mission" : "playground", S = a ? a.starterCommands : v.playgroundStarters ?? oe, i = new ie({ ...v, mission: a, storageKeyPrefix: v.storageKeyPrefix ?? "hpc4-sandbox" });
  await i.ready();
  let b = null, k = i.history.length, x = !1, n = !1, D = null, L = "";
  const w = new AbortController(), j = { signal: w.signal }, f = m === "standalone" ? "main" : "div", C = v.theme ? ` data-theme="${v.theme}"` : "", F = a ? `<button type="button" data-action="reset-machine" title="Clear jobs, modules, and /scratch while keeping your edited script">Reset machine</button>
       <button type="button" data-action="revert-script" title="Restore ${l(a.editableFile.label)} back to the starter template">Revert ${l(a.editableFile.label.split("/").at(-1) ?? "script")}</button>` : `<button type="button" data-action="reset-machine" title="Clear Slurm queue, loaded modules, and /scratch while keeping your /home files">Reset session</button>
       <button type="button" data-action="reset-all" title="Restore default /home/cadet files and clear saved playground files">Reset /home files</button>`, y = m === "standalone" ? `<header class="sb-topbar">
          <div class="sb-brand">
            <span class="sb-brand-mark" aria-hidden="true"></span>
            <span class="sb-brand-title">${l(v.title ?? (a ? "HPC4 Cluster Sandbox" : "HPC4 Cluster Playground"))}</span>
            <span class="sb-badge">Engine A · just-bash + Slurm/Lmod</span>
            <span class="sb-badge" data-role="evidence-badge">Simulated cluster · offline</span>
            ${a ? `<span class="sb-badge" data-role="progress-badge" data-tone="warn">Checkpoints: 0 / ${a.checkpoints.length}</span>` : '<span class="sb-badge" data-tone="good">Free Play · /home saved locally</span>'}
          </div>
          <div class="sb-actions">${F}</div>
        </header>` : "", T = a ? `<section class="sb-brief" aria-label="Practice brief">
        <div>
          <p class="sb-eyebrow">${l(a.eyebrow)}</p>
          <h2 class="sb-title">${l(a.title)}</h2>
          <p class="sb-objective">${l(a.objective)}</p>
          <details class="sb-hints">
            <summary>Need a nudge? (${a.hints.length} progressive hints)</summary>
            <ol>
              ${a.hints.map((e) => `<li>${V(e)}</li>`).join("")}
            </ol>
          </details>
          <div class="sb-complete-banner" data-role="complete-banner" hidden></div>
        </div>
        <div>
          ${m === "embedded" ? `<div class="sb-actions" style="margin-bottom:8px;justify-content:flex-end">${F}</div>` : ""}
          <ul class="sb-checkpoints" data-role="checkpoints" aria-label="Mission checkpoints"></ul>
        </div>
      </section>` : m === "embedded" ? `<div class="sb-topbar">
          <div class="sb-brand">
            <span class="sb-badge">Simulated cluster · offline</span>
            <span class="sb-badge" data-tone="good">Free Play · /home saved locally</span>
          </div>
          <div class="sb-actions">${F}</div>
        </div>` : "", M = a ? `<section class="sb-pane" aria-label="Batch script editor">
        <div class="sb-pane-head">
          <span class="sb-pane-title">${l(a.editableFile.label)}</span>
          <button type="button" class="sb-btn-primary" data-action="submit-sbatch" title="Save and run sbatch on login01 (Ctrl/Cmd+Enter)">sbatch ${l(a.editableFile.path.split("/").at(-1) ?? "job.sh")}</button>
        </div>
        <textarea
          class="sb-editor"
          data-role="script-editor"
          spellcheck="false"
          aria-label="${l(a.editableFile.label)} editor"
        ></textarea>
        <div class="sb-editor-foot">
          <span data-role="sync-status">Synced with ${l(a.editableFile.path)}</span>
          <span>Ctrl/Cmd+Enter submits</span>
        </div>
      </section>` : "";
  r.innerHTML = `
    <div class="sb-root" data-chrome="${m}"${C}>
      <div class="sb-shell" data-chrome="${m}">
        ${y}
        ${T}
        <${f} class="sb-workbench is-${q}" data-layout="${q}">
          ${M}

          <section class="sb-pane sb-terminal-pane" aria-label="Interactive cluster shell">
            <div class="sb-pane-head">
              <span class="sb-pane-title" data-role="terminal-title">SSH Terminal · ${l(i.host)}</span>
              <span class="sb-pane-meta" data-role="terminal-meta">srun --pty, vim/nano, pipes &amp; loops</span>
            </div>
            <div class="sb-starters">
              <span class="sb-starter-label">Try:</span>
              ${S.map((e) => `<button type="button" class="sb-chip" data-starter="${l(e)}">${l(e)}</button>`).join("")}
            </div>
            <div class="sb-terminal-wrap">
              <div data-role="tedit-host" hidden style="display:flex;flex:1;flex-direction:column;min-height:0"></div>
              <div data-role="shell-io" style="display:flex;flex:1;flex-direction:column;min-height:0">
                <div class="sb-transcript" data-role="transcript" aria-live="polite">
                  <div class="sb-banner-note">
                    Connected to <strong>${l(i.profile.loginHost)}</strong> (${l(i.profile.name)}).
                    Shared mounts: <code>/home/cadet</code>, <code>/scratch/cadet</code>, <code>/opt/spack</code>.
                    Try <code>srun -p gpu-a30 -G 1 --pty /bin/bash</code> or <code>vim</code> / <code>nano</code>.
                  </div>
                </div>
                <div class="sb-completion-hint" data-role="completion-hint" hidden></div>
                <form class="sb-input-row" data-role="cmd-form">
                  <label class="sb-prompt-label" data-role="prompt-label">${l(i.prompt)}</label>
                  <input
                    class="sb-cmd-input"
                    data-role="cmd-input"
                    type="text"
                    aria-label="Shell command input"
                    autocomplete="off"
                    autocapitalize="off"
                    spellcheck="false"
                    placeholder="Enter a Bash, Lmod, Slurm, or vim/nano command…"
                  />
                </form>
              </div>
            </div>
          </section>

          <aside class="sb-pane sb-inspector-pane" aria-label="Cluster state inspector">
            <div class="sb-pane-head">
              <span class="sb-pane-title">Cluster Inspector</span>
              <span class="sb-pane-meta">Live state</span>
            </div>
            <div class="sb-inspector" data-role="inspector"></div>
          </aside>
        </${f}>
      </div>
    </div>
  `;
  const H = r.querySelector('[data-role="progress-badge"]'), t = r.querySelector('[data-role="checkpoints"]'), o = r.querySelector('[data-role="complete-banner"]'), s = r.querySelector('[data-role="script-editor"]'), u = r.querySelector('[data-role="sync-status"]'), A = r.querySelector('[data-role="terminal-title"]'), W = r.querySelector('[data-role="terminal-meta"]'), N = r.querySelector('[data-role="tedit-host"]'), G = r.querySelector('[data-role="shell-io"]'), R = r.querySelector('[data-role="transcript"]'), K = r.querySelector('[data-role="completion-hint"]'), _ = r.querySelector('[data-role="cmd-form"]'), Z = r.querySelector('[data-role="prompt-label"]'), g = r.querySelector('[data-role="cmd-input"]'), J = r.querySelector('[data-role="inspector"]');
  a && s && (s.value = await i.readFile(a.editableFile.path) ?? a.editableFile.initialContent);
  function ee(e) {
    if (!e || !t) return;
    const p = e.checkpoints.filter((c) => c.passed).length, d = e.checkpoints.length;
    H && (H.textContent = `Checkpoints: ${p} / ${d}`, H.dataset.tone = e.completed ? "good" : p > 0 ? "warn" : "neutral"), t.innerHTML = e.checkpoints.map((c) => `
        <li class="sb-checkpoint" data-passed="${c.passed}">
          <span class="sb-check-icon" aria-hidden="true">${c.passed ? "✓" : "·"}</span>
          <div>
            <strong>${l(c.label)}</strong>
            <small>${V(c.detail)}</small>
          </div>
        </li>
      `).join(""), o && (e.completed ? (o.hidden = !1, o.textContent = e.summary) : o.hidden = !0), e.completed && !n ? (n = !0, v.onComplete?.(e)) : e.completed || (n = !1);
  }
  async function te(e) {
    if (e.kind === "svg") {
      const d = e.metrics?.length ? `<div class="sb-svg-metrics">
            ${e.metrics.map((h) => `<div class="sb-svg-metric">
                  <span class="sb-field-key">${l(h.key)}</span>
                  <span class="sb-field-val" data-tone="${h.tone ?? "neutral"}">${l(h.value)}</span>
                </div>`).join("")}
          </div>` : "", c = e.columns?.length && e.rows?.length ? `<table class="sb-table sb-svg-table">
              <thead><tr>${e.columns.map((h) => `<th>${l(h)}</th>`).join("")}</tr></thead>
              <tbody>
                ${e.rows.map((h) => `<tr data-tone="${h.tone ?? "neutral"}">${h.cells.map(($) => `<td>${l($)}</td>`).join("")}</tr>`).join("")}
              </tbody>
            </table>` : "";
      return `
        <section class="sb-panel-card" data-panel="${l(e.id)}">
          <h3>${l(e.title)}</h3>
          ${e.subtitle ? `<p class="sb-panel-sub">${l(e.subtitle)}</p>` : ""}
          <div class="sb-roofline-svg">${e.svg}</div>
          ${d}
          ${c}
        </section>
      `;
    }
    if (e.kind === "table") {
      const d = e.rows.length ? `<table class="sb-table">
            <thead><tr>${e.columns.map((c) => `<th>${l(c)}</th>`).join("")}</tr></thead>
            <tbody>
              ${e.rows.map((c) => `<tr data-tone="${c.tone ?? "neutral"}">${c.cells.map((h) => `<td>${l(h)}</td>`).join("")}</tr>`).join("")}
            </tbody>
          </table>` : `<p class="sb-empty">${l(e.emptyText)}</p>`;
      return `
        <section class="sb-panel-card" data-panel="${l(e.id)}">
          <h3>${l(e.title)}</h3>
          ${e.subtitle ? `<p class="sb-panel-sub">${l(e.subtitle)}</p>` : ""}
          ${d}
        </section>
      `;
    }
    if (e.kind === "fields") return `
        <section class="sb-panel-card" data-panel="${l(e.id)}">
          <h3>${l(e.title)}</h3>
          ${e.subtitle ? `<p class="sb-panel-sub">${l(e.subtitle)}</p>` : ""}
          <div class="sb-fields">
            ${e.fields.map((d) => `<div>
                  <div class="sb-field-key">${l(d.key)}</div>
                  <div class="sb-field-val" data-tone="${d.tone ?? "neutral"}">${l(d.value)}</div>
                </div>`).join("")}
          </div>
        </section>
      `;
    let p = "";
    if (b) {
      const d = await i.readFile(b);
      d !== null ? p = `
          <div class="sb-preview">
            <div class="sb-preview-head">
              <span>${l(b)}</span>
              <div style="display:flex;gap:4px">
                <button type="button" data-edit-file="${l(b)}">vim</button>
                <button type="button" data-action="close-preview">Close</button>
              </div>
            </div>
            <pre>${l(d || "(empty file)")}</pre>
          </div>
        ` : b = null;
    }
    return `
      <section class="sb-panel-card" data-panel="${l(e.id)}">
        <h3>${l(e.title)}</h3>
        ${e.subtitle ? `<p class="sb-panel-sub">${l(e.subtitle)}</p>` : ""}
        <ul class="sb-tree">
          ${e.entries.map((d) => d.kind === "dir" ? `<li class="sb-tree-dir">${l(d.path)}/</li>` : `<li><button type="button" class="sb-tree-file" data-preview-file="${l(d.path)}">${l(d.path)} (${d.sizeBytes ?? 0} B)</button></li>`).join("")}
        </ul>
        ${p}
      </section>
    `;
  }
  function ae() {
    const e = i.editor;
    if (!e) {
      D && (D.destroy(), D = null, L = ""), N.hidden = !0, G.hidden = !1;
      return;
    }
    const p = `${e.kind}:${e.path}`;
    N.hidden = !1, G.hidden = !0, L !== p && (D?.destroy(), L = p, D = re(N, i, e, (d) => {
      if (D = null, L = "", N.hidden = !0, G.hidden = !1, d) {
        const c = document.createElement("div");
        c.className = "sb-banner-note", c.textContent = d, R.appendChild(c), R.scrollTop = R.scrollHeight;
      }
      g.focus(), P();
    }), D.focus());
  }
  let X = 0;
  async function P() {
    const e = ++X, p = i.shellStack, d = p.length > 1;
    if (Z.textContent = i.prompt, Z.dataset.compute = d ? "true" : "false", d) {
      const E = p.at(-1);
      A.textContent = `Compute Shell · ${E.host}${E.jobId ? ` (Job ${E.jobId})` : ""}`, W.textContent = 'Interactive node shell · type "exit" or Ctrl+D to return';
    } else A.textContent = `SSH Terminal · ${i.host}`, W.textContent = "srun --pty, vim/nano, pipes & loops";
    if (ae(), a && s && !x) {
      const E = await i.readFile(a.editableFile.path);
      if (e !== X) return;
      E !== null && s.value !== E && (s.value = E);
    }
    const [c, h] = await Promise.all([i.evaluateMission(), i.panels()]);
    if (e !== X) return;
    ee(c);
    const $ = await Promise.all(h.map(te));
    e === X && (J.innerHTML = $.join(""));
  }
  const ne = i.subscribe(() => {
    P();
  });
  function se(e, p, d, c, h) {
    const $ = document.createElement("div");
    $.className = "sb-entry", $.innerHTML = `
      <div class="sb-entry-cmd"><span class="sb-entry-prompt">${l(e)}</span>${l(p)}</div>
      ${d ? `<pre class="sb-entry-out">${l(d.replace(/\n$/, ""))}</pre>` : ""}
      ${c ? `<pre class="sb-entry-err">${l(c.replace(/\n$/, ""))}</pre>` : ""}
      ${h !== 0 ? `<span class="sb-entry-exit">exit ${h}</span>` : ""}
    `, R.appendChild($), R.scrollTop = R.scrollHeight;
  }
  async function B(e) {
    const p = e.trim();
    if (K.hidden = !0, i.editor && i.closeEditor(), !p) return;
    if (p === "clear") {
      R.innerHTML = "";
      return;
    }
    const d = i.prompt, c = await i.run(e);
    k = i.history.length, se(d, e, c.stdout, c.stderr, c.exitCode), await P();
  }
  return a && s && u && (s.addEventListener("focus", () => {
    x = !0;
  }, j), s.addEventListener("blur", () => {
    x = !1;
  }, j), s.addEventListener("input", () => {
    u.textContent = "Saving…", i.writeFile(a.editableFile.path, s.value).then(() => {
      u.textContent = `Synced with ${a.editableFile.path}`;
    });
  }, j), s.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      const p = a.editableFile.path.split("/").at(-1) ?? "job.sh";
      i.writeFile(a.editableFile.path, s.value).then(() => B(`sbatch ${p}`));
    }
  }, j)), _.addEventListener("submit", (e) => {
    e.preventDefault();
    const p = g.value;
    g.value = "", B(p);
  }, j), g.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.key.toLowerCase() === "d" && g.value === "") {
      e.preventDefault(), B("exit");
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault(), k > 0 && (k--, g.value = i.history[k] ?? "");
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault(), k < i.history.length - 1 ? (k++, g.value = i.history[k] ?? "") : (k = i.history.length, g.value = "");
      return;
    }
    if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault(), R.innerHTML = "";
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      const p = g.value, d = g.selectionStart ?? p.length;
      i.complete(p, d).then((c) => {
        if (!c.length) {
          K.hidden = !0;
          return;
        }
        const h = p.slice(0, d), $ = p.slice(d), E = Math.max(h.lastIndexOf(" ") + 1, 0), le = h.slice(E);
        if (c.length === 1) {
          const O = c[0], I = O.endsWith("/") ? "" : " ", Y = `${h.slice(0, E)}${O}${I}`;
          g.value = `${Y}${$}`, g.setSelectionRange(Y.length, Y.length), K.hidden = !0;
        } else {
          const O = de(c);
          if (O.length > le.length) {
            const I = `${h.slice(0, E)}${O}`;
            g.value = `${I}${$}`, g.setSelectionRange(I.length, I.length);
          }
          K.hidden = !1, K.textContent = c.join("  ");
        }
      });
    }
  }, j), r.addEventListener("click", (e) => {
    const p = e.target?.closest("[data-action], [data-starter], [data-preview-file], [data-edit-file]");
    if (!p) return;
    const d = p.dataset.starter;
    if (d) {
      g.focus(), B(d);
      return;
    }
    const c = p.dataset.previewFile;
    if (c) {
      b = c, P();
      return;
    }
    const h = p.dataset.editFile;
    if (h) {
      i.openEditor("vim", h);
      return;
    }
    const $ = p.dataset.action;
    if ($ === "close-preview") b = null, P();
    else if ($ === "submit-sbatch" && a && s) {
      const E = a.editableFile.path.split("/").at(-1) ?? "job.sh";
      i.writeFile(a.editableFile.path, s.value).then(() => B(`sbatch ${E}`));
    } else $ === "reset-machine" ? (b = null, i.resetMachine().then(() => (R.innerHTML = '<div class="sb-banner-note">Session reset (Slurm queue, loaded modules, and /scratch cleared; your files were preserved).</div>', P()))) : $ === "reset-all" ? (b = null, i.resetAll().then(() => (R.innerHTML = '<div class="sb-banner-note">Playground reset to clean starter files.</div>', P()))) : $ === "revert-script" && a && s && u && i.revertEditableFile().then(async () => {
      s.value = await i.readFile(a.editableFile.path) ?? a.editableFile.initialContent, u.textContent = `Reverted ${a.editableFile.path} to starter`, await P();
    });
  }, j), await P(), { session: i, runCommand: B, dispose() {
    w.abort(), D?.destroy(), ne(), i.dispose(), r.innerHTML = "";
  } };
}
export {
  ue as mountSandbox
};
