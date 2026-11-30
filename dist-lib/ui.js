import { S as oe } from "./session.js";
function V(l) {
  return l.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function _(l, b) {
  const a = Math.max(0, Math.min(l.length, b)), y = l.slice(0, a), w = (y.match(/\n/g)?.length ?? 0) + 1, k = y.lastIndexOf(`
`) + 1, M = l.indexOf(`
`, a), E = M < 0 ? l.length : M;
  return { line: w, col: a - k + 1, lineStart: k, lineEnd: E };
}
function z(l, b, a) {
  const y = l.split(`
`), w = Math.max(1, Math.min(y.length, b));
  let k = 0;
  for (let E = 0; E < w - 1; E++) k += y[E].length + 1;
  const M = y[w - 1].length;
  return k + Math.max(0, Math.min(M, a - 1));
}
function de(l, b, a, y) {
  const w = new AbortController(), k = { signal: w.signal };
  let M = a.initialContent, E = !1, r = a.kind === "vim" ? "normal" : "insert", v = "", x = !1;
  const C = [a.initialContent];
  l.innerHTML = `
    <div class="sb-tedit" data-editor-kind="${a.kind}">
      <div class="sb-tedit-bar">
        <span class="sb-tedit-title">
          ${a.kind === "nano" ? "GNU nano" : "VIM"} · ${V(a.displayPath)}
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
        aria-label="${a.kind} buffer for ${V(a.displayPath)}"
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
  const n = l.querySelector('[data-role="tedit-area"]'), R = l.querySelector('[data-role="dirty-flag"]'), F = l.querySelector('[data-role="tedit-status"]'), q = l.querySelector('[data-role="tedit-ex"]'), P = l.querySelector('[data-role="tedit-pos"]');
  n.value = a.initialContent, n.setSelectionRange(0, 0);
  function m() {
    const { line: t, col: o } = _(n.value, n.selectionStart);
    P.textContent = `Ln ${t}, Col ${o}`;
  }
  function L(t, o = !1) {
    F.textContent = t, F.dataset.error = o ? "true" : "false";
  }
  function j() {
    E = n.value !== M, R.textContent = E ? "[Modified]" : a.isNewFile && M === "" ? "[New File]" : "";
  }
  function $(t, o) {
    r = t, v = "", t === "normal" ? (n.readOnly = !0, q.hidden = !0, F.hidden = !1, L(o ?? '-- NORMAL -- (press "i" to edit, ":wq" to save & quit)'), n.focus()) : t === "insert" ? (n.readOnly = !1, q.hidden = !0, F.hidden = !1, L(o ?? "-- INSERT -- (press Esc for Normal mode)"), n.focus()) : (n.readOnly = !0, F.hidden = !0, q.hidden = !1, q.value = ":", q.focus(), q.setSelectionRange(1, 1));
  }
  async function N() {
    const t = n.value.endsWith(`
`) || n.value === "" ? n.value : `${n.value}
`;
    return n.value = t, await b.saveEditor(t), M = t, j(), t === "" ? 0 : t.split(`
`).length - (t.endsWith(`
`) ? 1 : 0);
  }
  function T(t) {
    b.closeEditor(), y(t);
  }
  a.kind === "nano" ? (n.readOnly = !1, L("^O Write Out (Ctrl+S)   ^X Exit (Esc)")) : $("normal"), m(), n.addEventListener("input", () => {
    C.at(-1) !== n.value && (C.push(n.value), C.length > 50 && C.shift()), x = !1, j(), m();
  }, k), n.addEventListener("click", m, k), n.addEventListener("keyup", m, k), n.addEventListener("keydown", (t) => {
    if (a.kind === "nano") {
      if (x) {
        if (t.key.toLowerCase() === "y") {
          t.preventDefault(), N().then((p) => T(`[nano: saved ${a.displayPath} (${p} lines)]`));
          return;
        }
        if (t.key.toLowerCase() === "n") {
          t.preventDefault(), T(`[nano: closed ${a.displayPath} without saving]`);
          return;
        }
        if (t.key === "Escape" || t.ctrlKey && t.key.toLowerCase() === "c") {
          t.preventDefault(), x = !1, L("^O Write Out (Ctrl+S)   ^X Exit (Esc)");
          return;
        }
      }
      if ((t.ctrlKey || t.metaKey) && (t.key.toLowerCase() === "o" || t.key.toLowerCase() === "s")) {
        t.preventDefault(), N().then((p) => {
          L(`[ Wrote ${p} lines to ${a.displayPath} ]   ^X Exit`);
        });
        return;
      }
      ((t.ctrlKey || t.metaKey) && t.key.toLowerCase() === "x" || t.key === "Escape") && (t.preventDefault(), E ? (x = !0, L("Save modified buffer before exit? Press Y (Yes), N (No), or Esc (Cancel)", !0)) : T());
      return;
    }
    if (r === "insert") {
      (t.key === "Escape" || t.ctrlKey && t.key === "[") && (t.preventDefault(), $("normal"));
      return;
    }
    if (r !== "normal" || t.ctrlKey || t.metaKey || t.altKey) return;
    const o = n.selectionStart, s = _(n.value, o);
    if (v === "d") {
      if (t.preventDefault(), v = "", t.key === "d") {
        C.push(n.value);
        const p = s.lineEnd < n.value.length, G = p ? s.lineStart : Math.max(0, s.lineStart - 1), X = p ? s.lineEnd + 1 : s.lineEnd;
        n.value = n.value.slice(0, G) + n.value.slice(X);
        const K = Math.min(s.lineStart, n.value.length);
        n.setSelectionRange(K, K), j(), m(), L("1 line deleted");
      }
      return;
    }
    if (v === "g") {
      t.preventDefault(), v = "", t.key === "g" && (n.setSelectionRange(0, 0), m());
      return;
    }
    if (v === "Z") {
      t.preventDefault(), v = "", t.key === "Z" && N().then((p) => T(`[vim: "${a.displayPath}" ${p}L written]`));
      return;
    }
    switch (t.key) {
      case "i":
        t.preventDefault(), $("insert");
        break;
      case "a": {
        t.preventDefault();
        const p = Math.min(s.lineEnd, o + 1);
        n.setSelectionRange(p, p), $("insert");
        break;
      }
      case "I":
        t.preventDefault(), n.setSelectionRange(s.lineStart, s.lineStart), $("insert");
        break;
      case "A":
        t.preventDefault(), n.setSelectionRange(s.lineEnd, s.lineEnd), $("insert");
        break;
      case "o": {
        t.preventDefault(), C.push(n.value), n.value = `${n.value.slice(0, s.lineEnd)}
${n.value.slice(s.lineEnd)}`;
        const p = s.lineEnd + 1;
        n.setSelectionRange(p, p), j(), $("insert");
        break;
      }
      case "h":
        t.preventDefault(), n.setSelectionRange(Math.max(s.lineStart, o - 1), Math.max(s.lineStart, o - 1)), m();
        break;
      case "l":
        t.preventDefault(), n.setSelectionRange(Math.min(s.lineEnd, o + 1), Math.min(s.lineEnd, o + 1)), m();
        break;
      case "j": {
        t.preventDefault();
        const p = z(n.value, s.line + 1, s.col);
        n.setSelectionRange(p, p), m();
        break;
      }
      case "k": {
        t.preventDefault();
        const p = z(n.value, s.line - 1, s.col);
        n.setSelectionRange(p, p), m();
        break;
      }
      case "0":
        t.preventDefault(), n.setSelectionRange(s.lineStart, s.lineStart), m();
        break;
      case "$":
        t.preventDefault(), n.setSelectionRange(s.lineEnd, s.lineEnd), m();
        break;
      case "G":
        t.preventDefault(), n.setSelectionRange(n.value.length, n.value.length), m();
        break;
      case "x":
        t.preventDefault(), o < s.lineEnd && (C.push(n.value), n.value = n.value.slice(0, o) + n.value.slice(o + 1), n.setSelectionRange(o, o), j(), m());
        break;
      case "u":
        t.preventDefault(), C.length > 1 ? (C.pop(), n.value = C.at(-1), j(), m(), L("Undo")) : L("Already at oldest change");
        break;
      case "d":
      case "g":
      case "Z":
        t.preventDefault(), v = t.key;
        break;
      case ":":
        t.preventDefault(), $("command");
        break;
    }
  }, k);
  async function B(t) {
    const o = t.replace(/^:+/, "").trim();
    if (!o) {
      $("normal");
      return;
    }
    if (/^\d+$/.test(o)) {
      const s = Number.parseInt(o, 10), p = z(n.value, s, 1);
      n.setSelectionRange(p, p), m(), $("normal");
      return;
    }
    if (o === "w" || o === "write") {
      const s = await N();
      $("normal", `"${a.displayPath}" ${s}L, ${M.length}B written`);
      return;
    }
    if (o === "wq" || o === "wq!" || o === "x") {
      const s = await N();
      T(`[vim: "${a.displayPath}" ${s}L written]`);
      return;
    }
    if (o === "q" || o === "quit") {
      E ? ($("normal", "E37: No write since last change (add ! to override, e.g. :q! or :wq)"), F.dataset.error = "true") : T();
      return;
    }
    if (o === "q!" || o === "quit!") {
      T(`[vim: closed ${a.displayPath} without saving]`);
      return;
    }
    $("normal", `E492: Not an editor command: ${o}`), F.dataset.error = "true";
  }
  return q.addEventListener("keydown", (t) => {
    if (t.key === "Escape") {
      t.preventDefault(), $("normal");
      return;
    }
    if (t.key === "Backspace" && q.value.length <= 1) {
      t.preventDefault(), $("normal");
      return;
    }
    t.key === "Enter" && (t.preventDefault(), B(q.value));
  }, k), l.addEventListener("click", (t) => {
    const o = t.target?.closest("[data-ed-action]");
    if (!o) return;
    const s = o.dataset.edAction;
    s === "vim-insert" ? $("insert") : s === "vim-wq" ? B("wq") : s === "vim-qbang" ? B("q!") : s === "nano-save" ? N().then((p) => L(`[ Wrote ${p} lines to ${a.displayPath} ]   ^X Exit`)) : s === "nano-exit" && (E ? (x = !0, L("Save modified buffer before exit? Press Y (Yes), N (No), or Esc (Cancel)", !0), n.focus()) : T());
  }, k), { focus() {
    r === "command" ? q.focus() : n.focus();
  }, destroy() {
    w.abort(), l.innerHTML = "";
  } };
}
const ce = ["sinfo", "lscpu", "module avail", "srun -p gpu-a30 -G 1 --pty /bin/bash", "vim examples/gpu_probe.sbatch", "sbatch examples/gpu_probe.sbatch"];
function i(l) {
  return l.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function J(l) {
  return i(l).replace(/`([^`]+)`/g, "<code>$1</code>");
}
function ue(l) {
  if (!l.length) return "";
  let b = l[0];
  for (const a of l.slice(1)) {
    let y = 0;
    for (; y < b.length && y < a.length && b[y] === a[y]; ) y++;
    b = b.slice(0, y);
  }
  return b;
}
async function be(l, b = {}) {
  const a = b.mission, y = !!(a && b.showScriptEditor), w = b.chrome ?? "standalone", k = a ? "mission" : "playground", M = y ? ' data-editor-pane="true"' : "", E = a ? a.starterCommands : b.playgroundStarters ?? ce, r = new oe({ ...b, mission: a, storageKeyPrefix: b.storageKeyPrefix ?? "hpc4-sandbox" });
  await r.ready();
  let v = null, x = r.history.length, C = !1, n = !1, R = null, F = "";
  const q = new AbortController(), P = { signal: q.signal }, m = w === "standalone" ? "main" : "div", L = b.theme ? ` data-theme="${b.theme}"` : "", j = a ? `<button type="button" data-action="reset-machine" title="Clear jobs, modules, and /scratch while keeping your edited script">Reset machine</button>
       <button type="button" data-action="revert-script" title="Restore ${i(a.editableFile.label)} back to the starter template">Revert ${i(a.editableFile.label.split("/").at(-1) ?? "script")}</button>` : `<button type="button" data-action="reset-machine" title="Clear Slurm queue, loaded modules, and /scratch while keeping your /home files">Reset session</button>
       <button type="button" data-action="reset-all" title="Restore default /home/cadet files and clear saved playground files">Reset /home files</button>`, $ = w === "standalone" ? `<header class="sb-topbar">
          <div class="sb-brand">
            <span class="sb-brand-mark" aria-hidden="true"></span>
            <span class="sb-brand-title">${i(b.title ?? (a ? "HPC4 Cluster Sandbox" : "HPC4 Cluster Playground"))}</span>
            <span class="sb-badge">Engine A · just-bash + Slurm/Lmod</span>
            <span class="sb-badge" data-role="evidence-badge">Simulated cluster · offline</span>
            ${a ? `<span class="sb-badge" data-role="progress-badge" data-tone="warn">Checkpoints: 0 / ${a.checkpoints.length}</span>` : '<span class="sb-badge" data-tone="good">Free Play · /home saved locally</span>'}
          </div>
          <div class="sb-actions">${j}</div>
        </header>` : "", N = a ? `<section class="sb-brief" aria-label="Practice brief">
        <div>
          <p class="sb-eyebrow">${i(a.eyebrow)}</p>
          <h2 class="sb-title">${i(a.title)}</h2>
          <p class="sb-objective">${i(a.objective)}</p>
          <details class="sb-hints">
            <summary>Need a nudge? (${a.hints.length} progressive hints)</summary>
            <ol>
              ${a.hints.map((e) => `<li>${J(e)}</li>`).join("")}
            </ol>
          </details>
          <div class="sb-complete-banner" data-role="complete-banner" hidden></div>
        </div>
        <div>
          ${w === "embedded" ? `<div class="sb-actions" style="margin-bottom:8px;justify-content:flex-end">${j}</div>` : ""}
          <ul class="sb-checkpoints" data-role="checkpoints" aria-label="Mission checkpoints"></ul>
        </div>
      </section>` : w === "embedded" ? `<div class="sb-topbar">
          <div class="sb-brand">
            <span class="sb-badge">Simulated cluster · offline</span>
            <span class="sb-badge" data-tone="good">Free Play · /home saved locally</span>
          </div>
          <div class="sb-actions">${j}</div>
        </div>` : "", T = a && y ? `<section class="sb-pane" aria-label="Batch script editor">
          <div class="sb-pane-head">
            <span class="sb-pane-title">${i(a.editableFile.label)}</span>
            <button type="button" class="sb-btn-primary" data-action="submit-sbatch" title="Save and run sbatch on login01 (Ctrl/Cmd+Enter)">sbatch ${i(a.editableFile.path.split("/").at(-1) ?? "job.sh")}</button>
          </div>
          <textarea
            class="sb-editor"
            data-role="script-editor"
            spellcheck="false"
            aria-label="${i(a.editableFile.label)} editor"
          ></textarea>
          <div class="sb-editor-foot">
            <span data-role="sync-status">Synced with ${i(a.editableFile.path)}</span>
            <span>Ctrl/Cmd+Enter submits</span>
          </div>
        </section>` : "";
  l.innerHTML = `
    <div class="sb-root" data-chrome="${w}"${L}>
      <div class="sb-shell" data-chrome="${w}">
        ${$}
        ${N}
        <${m} class="sb-workbench is-${k}" data-layout="${k}"${M}>
          ${T}

          <section class="sb-pane sb-terminal-pane" aria-label="Interactive cluster shell">
            <div class="sb-pane-head">
              <span class="sb-pane-title" data-role="terminal-title">SSH Terminal · ${i(r.host)}</span>
              <span class="sb-pane-meta" data-role="terminal-meta">srun --pty, vim/nano, pipes &amp; loops</span>
            </div>
            <div class="sb-starters">
              <span class="sb-starter-label">Try:</span>
              ${E.map((e) => `<button type="button" class="sb-chip" data-starter="${i(e)}">${i(e)}</button>`).join("")}
            </div>
            <div class="sb-terminal-wrap">
              <div data-role="tedit-host" hidden style="display:flex;flex:1;flex-direction:column;min-height:0"></div>
              <div data-role="shell-io" style="display:flex;flex:1;flex-direction:column;min-height:0">
                <div class="sb-transcript" data-role="transcript" aria-live="polite">
                  <div class="sb-banner-note">
                    Connected to <strong>${i(r.profile.loginHost)}</strong> (${i(r.profile.name)}).
                    Shared mounts: <code>/home/cadet</code>, <code>/scratch/cadet</code>, <code>/opt/spack</code>.
                    Try <code>srun -p gpu-a30 -G 1 --pty /bin/bash</code> or <code>vim</code> / <code>nano</code>.
                  </div>
                </div>
                <div class="sb-completion-hint" data-role="completion-hint" hidden></div>
                <form class="sb-input-row" data-role="cmd-form">
                  <label class="sb-prompt-label" data-role="prompt-label">${i(r.prompt)}</label>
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
        </${m}>
      </div>
    </div>
  `;
  const B = l.querySelector('[data-role="progress-badge"]'), t = l.querySelector('[data-role="checkpoints"]'), o = l.querySelector('[data-role="complete-banner"]'), s = l.querySelector('[data-role="script-editor"]'), p = l.querySelector('[data-role="sync-status"]'), G = l.querySelector('[data-role="terminal-title"]'), X = l.querySelector('[data-role="terminal-meta"]'), K = l.querySelector('[data-role="tedit-host"]'), Y = l.querySelector('[data-role="shell-io"]'), D = l.querySelector('[data-role="transcript"]'), I = l.querySelector('[data-role="completion-hint"]'), ee = l.querySelector('[data-role="cmd-form"]'), Q = l.querySelector('[data-role="prompt-label"]'), S = l.querySelector('[data-role="cmd-input"]'), te = l.querySelector('[data-role="inspector"]');
  a && s && (s.value = await r.readFile(a.editableFile.path) ?? a.editableFile.initialContent);
  function ae(e) {
    if (!e || !t) return;
    const u = e.checkpoints.filter((c) => c.passed).length, d = e.checkpoints.length;
    B && (B.textContent = `Checkpoints: ${u} / ${d}`, B.dataset.tone = e.completed ? "good" : u > 0 ? "warn" : "neutral"), t.innerHTML = e.checkpoints.map((c) => `
        <li class="sb-checkpoint" data-passed="${c.passed}">
          <span class="sb-check-icon" aria-hidden="true">${c.passed ? "✓" : "·"}</span>
          <div>
            <strong>${i(c.label)}</strong>
            <small>${J(c.detail)}</small>
          </div>
        </li>
      `).join(""), o && (e.completed ? (o.hidden = !1, o.textContent = e.summary) : o.hidden = !0), e.completed && !n ? (n = !0, b.onComplete?.(e)) : e.completed || (n = !1);
  }
  async function ne(e) {
    if (e.kind === "svg") {
      const d = e.metrics?.length ? `<div class="sb-svg-metrics">
            ${e.metrics.map((h) => `<div class="sb-svg-metric">
                  <span class="sb-field-key">${i(h.key)}</span>
                  <span class="sb-field-val" data-tone="${h.tone ?? "neutral"}">${i(h.value)}</span>
                </div>`).join("")}
          </div>` : "", c = e.columns?.length && e.rows?.length ? `<table class="sb-table sb-svg-table">
              <thead><tr>${e.columns.map((h) => `<th>${i(h)}</th>`).join("")}</tr></thead>
              <tbody>
                ${e.rows.map((h) => `<tr data-tone="${h.tone ?? "neutral"}">${h.cells.map((g) => `<td>${i(g)}</td>`).join("")}</tr>`).join("")}
              </tbody>
            </table>` : "";
      return `
        <section class="sb-panel-card" data-panel="${i(e.id)}">
          <h3>${i(e.title)}</h3>
          ${e.subtitle ? `<p class="sb-panel-sub">${i(e.subtitle)}</p>` : ""}
          <div class="sb-roofline-svg">${e.svg}</div>
          ${d}
          ${c}
        </section>
      `;
    }
    if (e.kind === "table") {
      const d = e.rows.length ? `<table class="sb-table">
            <thead><tr>${e.columns.map((c) => `<th>${i(c)}</th>`).join("")}</tr></thead>
            <tbody>
              ${e.rows.map((c) => `<tr data-tone="${c.tone ?? "neutral"}">${c.cells.map((h) => `<td>${i(h)}</td>`).join("")}</tr>`).join("")}
            </tbody>
          </table>` : `<p class="sb-empty">${i(e.emptyText)}</p>`;
      return `
        <section class="sb-panel-card" data-panel="${i(e.id)}">
          <h3>${i(e.title)}</h3>
          ${e.subtitle ? `<p class="sb-panel-sub">${i(e.subtitle)}</p>` : ""}
          ${d}
        </section>
      `;
    }
    if (e.kind === "fields") return `
        <section class="sb-panel-card" data-panel="${i(e.id)}">
          <h3>${i(e.title)}</h3>
          ${e.subtitle ? `<p class="sb-panel-sub">${i(e.subtitle)}</p>` : ""}
          <div class="sb-fields">
            ${e.fields.map((d) => `<div>
                  <div class="sb-field-key">${i(d.key)}</div>
                  <div class="sb-field-val" data-tone="${d.tone ?? "neutral"}">${i(d.value)}</div>
                </div>`).join("")}
          </div>
        </section>
      `;
    let u = "";
    if (v) {
      const d = await r.readFile(v);
      d !== null ? u = `
          <div class="sb-preview">
            <div class="sb-preview-head">
              <span>${i(v)}</span>
              <div style="display:flex;gap:4px">
                <button type="button" data-edit-file="${i(v)}" data-edit-kind="vim">vim</button>
                <button type="button" data-edit-file="${i(v)}" data-edit-kind="nano">nano</button>
                <button type="button" data-action="close-preview">Close</button>
              </div>
            </div>
            <pre>${i(d || "(empty file)")}</pre>
          </div>
        ` : v = null;
    }
    return `
      <section class="sb-panel-card" data-panel="${i(e.id)}">
        <h3>${i(e.title)}</h3>
        ${e.subtitle ? `<p class="sb-panel-sub">${i(e.subtitle)}</p>` : ""}
        <ul class="sb-tree">
          ${e.entries.map((d) => d.kind === "dir" ? `<li class="sb-tree-dir">${i(d.path)}/</li>` : `<li><button type="button" class="sb-tree-file" data-preview-file="${i(d.path)}">${i(d.path)} (${d.sizeBytes ?? 0} B)</button></li>`).join("")}
        </ul>
        ${u}
      </section>
    `;
  }
  function se() {
    const e = r.editor;
    if (!e) {
      R && (R.destroy(), R = null, F = ""), K.hidden = !0, Y.hidden = !1;
      return;
    }
    const u = `${e.kind}:${e.path}`;
    K.hidden = !1, Y.hidden = !0, F !== u && (R?.destroy(), F = u, R = de(K, r, e, (d) => {
      if (R = null, F = "", K.hidden = !0, Y.hidden = !1, d) {
        const c = document.createElement("div");
        c.className = "sb-banner-note", c.textContent = d, D.appendChild(c), D.scrollTop = D.scrollHeight;
      }
      S.focus(), H();
    }), R.focus());
  }
  let U = 0;
  async function H() {
    const e = ++U, u = r.shellStack, d = u.length > 1;
    if (Q.textContent = r.prompt, Q.dataset.compute = d ? "true" : "false", d) {
      const f = u.at(-1);
      G.textContent = `Compute Shell · ${f.host}${f.jobId ? ` (Job ${f.jobId})` : ""}`, X.textContent = 'Interactive node shell · type "exit" or Ctrl+D to return';
    } else G.textContent = `SSH Terminal · ${r.host}`, X.textContent = "srun --pty, vim/nano, pipes & loops";
    if (se(), a && s && !C) {
      const f = await r.readFile(a.editableFile.path);
      if (e !== U) return;
      f !== null && s.value !== f && (s.value = f);
    }
    const [c, h] = await Promise.all([r.evaluateMission(), r.panels()]);
    if (e !== U) return;
    ae(c);
    const g = await Promise.all(h.map(ne));
    e === U && (te.innerHTML = g.join(""));
  }
  const ie = r.subscribe(() => {
    H();
  });
  function le(e, u, d, c, h) {
    const g = document.createElement("div");
    g.className = "sb-entry", g.innerHTML = `
      <div class="sb-entry-cmd"><span class="sb-entry-prompt">${i(e)}</span>${i(u)}</div>
      ${d ? `<pre class="sb-entry-out">${i(d.replace(/\n$/, ""))}</pre>` : ""}
      ${c ? `<pre class="sb-entry-err">${i(c.replace(/\n$/, ""))}</pre>` : ""}
      ${h !== 0 ? `<span class="sb-entry-exit">exit ${h}</span>` : ""}
    `, D.appendChild(g), D.scrollTop = D.scrollHeight;
  }
  async function O(e) {
    const u = e.trim();
    if (I.hidden = !0, r.editor && r.closeEditor(), !u) return;
    if (u === "clear") {
      D.innerHTML = "";
      return;
    }
    const d = r.prompt, c = await r.run(e);
    x = r.history.length, le(d, e, c.stdout, c.stderr, c.exitCode), await H();
  }
  return a && s && p && (s.addEventListener("focus", () => {
    C = !0;
  }, P), s.addEventListener("blur", () => {
    C = !1;
  }, P), s.addEventListener("input", () => {
    p.textContent = "Saving…", r.writeFile(a.editableFile.path, s.value).then(() => {
      p.textContent = `Synced with ${a.editableFile.path}`;
    });
  }, P), s.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      const u = a.editableFile.path.split("/").at(-1) ?? "job.sh";
      r.writeFile(a.editableFile.path, s.value).then(() => O(`sbatch ${u}`));
    }
  }, P)), ee.addEventListener("submit", (e) => {
    e.preventDefault();
    const u = S.value;
    S.value = "", O(u);
  }, P), S.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.key.toLowerCase() === "d" && S.value === "") {
      e.preventDefault(), O("exit");
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault(), x > 0 && (x--, S.value = r.history[x] ?? "");
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault(), x < r.history.length - 1 ? (x++, S.value = r.history[x] ?? "") : (x = r.history.length, S.value = "");
      return;
    }
    if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault(), D.innerHTML = "";
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      const u = S.value, d = S.selectionStart ?? u.length;
      r.complete(u, d).then((c) => {
        if (!c.length) {
          I.hidden = !0;
          return;
        }
        const h = u.slice(0, d), g = u.slice(d), f = Math.max(h.lastIndexOf(" ") + 1, 0), re = h.slice(f);
        if (c.length === 1) {
          const A = c[0], W = A.endsWith("/") ? "" : " ", Z = `${h.slice(0, f)}${A}${W}`;
          S.value = `${Z}${g}`, S.setSelectionRange(Z.length, Z.length), I.hidden = !0;
        } else {
          const A = ue(c);
          if (A.length > re.length) {
            const W = `${h.slice(0, f)}${A}`;
            S.value = `${W}${g}`, S.setSelectionRange(W.length, W.length);
          }
          I.hidden = !1, I.textContent = c.join("  ");
        }
      });
    }
  }, P), l.addEventListener("click", (e) => {
    const u = e.target?.closest("[data-action], [data-starter], [data-preview-file], [data-edit-file]");
    if (!u) return;
    const d = u.dataset.starter;
    if (d) {
      S.focus(), O(d);
      return;
    }
    const c = u.dataset.previewFile;
    if (c) {
      v = c, H();
      return;
    }
    const h = u.dataset.editFile;
    if (h) {
      const f = u.dataset.editKind === "nano" ? "nano" : "vim";
      r.openEditor(f, h);
      return;
    }
    const g = u.dataset.action;
    if (g === "close-preview") v = null, H();
    else if (g === "submit-sbatch" && a && s) {
      const f = a.editableFile.path.split("/").at(-1) ?? "job.sh";
      r.writeFile(a.editableFile.path, s.value).then(() => O(`sbatch ${f}`));
    } else g === "reset-machine" ? (v = null, r.resetMachine().then(() => (D.innerHTML = '<div class="sb-banner-note">Session reset (Slurm queue, loaded modules, and /scratch cleared; your files were preserved).</div>', H()))) : g === "reset-all" ? (v = null, r.resetAll().then(() => (D.innerHTML = '<div class="sb-banner-note">Playground reset to clean starter files.</div>', H()))) : g === "revert-script" && a && r.revertEditableFile().then(async () => {
      if (s && p) s.value = await r.readFile(a.editableFile.path) ?? a.editableFile.initialContent, p.textContent = `Reverted ${a.editableFile.path} to starter`;
      else {
        const f = document.createElement("div");
        f.className = "sb-banner-note", f.textContent = `Reverted ${a.editableFile.label} back to the starter template.`, D.appendChild(f), D.scrollTop = D.scrollHeight;
      }
      await H();
    });
  }, P), await H(), { session: r, runCommand: O, dispose() {
    q.abort(), R?.destroy(), ie(), r.dispose(), l.innerHTML = "";
  } };
}
export {
  be as mountSandbox,
  de as mountTerminalEditor
};
