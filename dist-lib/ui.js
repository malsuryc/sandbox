import { S as ae } from "./session.js";
function X(i) {
  return i.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function Y(i, v) {
  const a = Math.max(0, Math.min(i.length, v)), h = i.slice(0, a), D = (h.match(/\n/g)?.length ?? 0) + 1, s = h.lastIndexOf(`
`) + 1, b = i.indexOf(`
`, a), g = b < 0 ? i.length : b;
  return { line: D, col: a - s + 1, lineStart: s, lineEnd: g };
}
function U(i, v, a) {
  const h = i.split(`
`), D = Math.max(1, Math.min(h.length, v));
  let F = 0;
  for (let b = 0; b < D - 1; b++)
    F += h[b].length + 1;
  const s = h[D - 1].length;
  return F + Math.max(0, Math.min(s, a - 1));
}
function ne(i, v, a, h) {
  let D = a.initialContent, F = !1, s = a.kind === "vim" ? "normal" : "insert", b = "", g = !1;
  const k = [a.initialContent];
  i.innerHTML = `
    <div class="sb-tedit" data-editor-kind="${a.kind}">
      <div class="sb-tedit-bar">
        <span class="sb-tedit-title">
          ${a.kind === "nano" ? "GNU nano" : "VIM"} · ${X(a.displayPath)}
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
        aria-label="${a.kind} buffer for ${X(a.displayPath)}"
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
  const n = i.querySelector('[data-role="tedit-area"]'), T = i.querySelector('[data-role="dirty-flag"]'), L = i.querySelector('[data-role="tedit-status"]'), S = i.querySelector('[data-role="tedit-ex"]'), B = i.querySelector('[data-role="tedit-pos"]');
  n.value = a.initialContent, n.setSelectionRange(0, 0);
  function y() {
    const { line: e, col: o } = Y(n.value, n.selectionStart);
    B.textContent = `Ln ${e}, Col ${o}`;
  }
  function E(e, o = !1) {
    L.textContent = e, L.dataset.error = o ? "true" : "false";
  }
  function P() {
    F = n.value !== D, T.textContent = F ? "[Modified]" : a.isNewFile && D === "" ? "[New File]" : "";
  }
  function m(e, o) {
    s = e, b = "", e === "normal" ? (n.readOnly = !0, S.hidden = !0, L.hidden = !1, E(o ?? '-- NORMAL -- (press "i" to edit, ":wq" to save & quit)'), n.focus()) : e === "insert" ? (n.readOnly = !1, S.hidden = !0, L.hidden = !1, E(o ?? "-- INSERT -- (press Esc for Normal mode)"), n.focus()) : (n.readOnly = !0, L.hidden = !0, S.hidden = !1, S.value = ":", S.focus(), S.setSelectionRange(1, 1));
  }
  async function M() {
    const e = n.value.endsWith(`
`) || n.value === "" ? n.value : `${n.value}
`;
    return n.value = e, await v.saveEditor(e), D = e, P(), e === "" ? 0 : e.split(`
`).length - (e.endsWith(`
`) ? 1 : 0);
  }
  function f(e) {
    v.closeEditor(), h(e);
  }
  a.kind === "nano" ? (n.readOnly = !1, E("^O Write Out (Ctrl+S)   ^X Exit (Esc)")) : m("normal"), y(), n.addEventListener("input", () => {
    k.at(-1) !== n.value && (k.push(n.value), k.length > 50 && k.shift()), g = !1, P(), y();
  }), n.addEventListener("click", y), n.addEventListener("keyup", y), n.addEventListener("keydown", (e) => {
    if (a.kind === "nano") {
      if (g) {
        if (e.key.toLowerCase() === "y") {
          e.preventDefault(), M().then((p) => f(`[nano: saved ${a.displayPath} (${p} lines)]`));
          return;
        }
        if (e.key.toLowerCase() === "n") {
          e.preventDefault(), f(`[nano: closed ${a.displayPath} without saving]`);
          return;
        }
        if (e.key === "Escape" || e.ctrlKey && e.key.toLowerCase() === "c") {
          e.preventDefault(), g = !1, E("^O Write Out (Ctrl+S)   ^X Exit (Esc)");
          return;
        }
      }
      if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === "o" || e.key.toLowerCase() === "s")) {
        e.preventDefault(), M().then((p) => {
          E(`[ Wrote ${p} lines to ${a.displayPath} ]   ^X Exit`);
        });
        return;
      }
      ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "x" || e.key === "Escape") && (e.preventDefault(), F ? (g = !0, E("Save modified buffer before exit? Press Y (Yes), N (No), or Esc (Cancel)", !0)) : f());
      return;
    }
    if (s === "insert") {
      (e.key === "Escape" || e.ctrlKey && e.key === "[") && (e.preventDefault(), m("normal"));
      return;
    }
    if (s !== "normal" || e.ctrlKey || e.metaKey || e.altKey) return;
    const o = n.selectionStart, l = Y(n.value, o);
    if (b === "d") {
      if (e.preventDefault(), b = "", e.key === "d") {
        k.push(n.value);
        const p = l.lineEnd < n.value.length, q = p ? l.lineStart : Math.max(0, l.lineStart - 1), N = p ? l.lineEnd + 1 : l.lineEnd;
        n.value = n.value.slice(0, q) + n.value.slice(N);
        const O = Math.min(l.lineStart, n.value.length);
        n.setSelectionRange(O, O), P(), y(), E("1 line deleted");
      }
      return;
    }
    if (b === "g") {
      e.preventDefault(), b = "", e.key === "g" && (n.setSelectionRange(0, 0), y());
      return;
    }
    if (b === "Z") {
      e.preventDefault(), b = "", e.key === "Z" && M().then((p) => f(`[vim: "${a.displayPath}" ${p}L written]`));
      return;
    }
    switch (e.key) {
      case "i":
        e.preventDefault(), m("insert");
        break;
      case "a": {
        e.preventDefault();
        const p = Math.min(l.lineEnd, o + 1);
        n.setSelectionRange(p, p), m("insert");
        break;
      }
      case "I":
        e.preventDefault(), n.setSelectionRange(l.lineStart, l.lineStart), m("insert");
        break;
      case "A":
        e.preventDefault(), n.setSelectionRange(l.lineEnd, l.lineEnd), m("insert");
        break;
      case "o": {
        e.preventDefault(), k.push(n.value), n.value = `${n.value.slice(0, l.lineEnd)}
${n.value.slice(l.lineEnd)}`;
        const p = l.lineEnd + 1;
        n.setSelectionRange(p, p), P(), m("insert");
        break;
      }
      case "h":
        e.preventDefault(), n.setSelectionRange(Math.max(l.lineStart, o - 1), Math.max(l.lineStart, o - 1)), y();
        break;
      case "l":
        e.preventDefault(), n.setSelectionRange(Math.min(l.lineEnd, o + 1), Math.min(l.lineEnd, o + 1)), y();
        break;
      case "j": {
        e.preventDefault();
        const p = U(n.value, l.line + 1, l.col);
        n.setSelectionRange(p, p), y();
        break;
      }
      case "k": {
        e.preventDefault();
        const p = U(n.value, l.line - 1, l.col);
        n.setSelectionRange(p, p), y();
        break;
      }
      case "0":
        e.preventDefault(), n.setSelectionRange(l.lineStart, l.lineStart), y();
        break;
      case "$":
        e.preventDefault(), n.setSelectionRange(l.lineEnd, l.lineEnd), y();
        break;
      case "G":
        e.preventDefault(), n.setSelectionRange(n.value.length, n.value.length), y();
        break;
      case "x":
        e.preventDefault(), o < l.lineEnd && (k.push(n.value), n.value = n.value.slice(0, o) + n.value.slice(o + 1), n.setSelectionRange(o, o), P(), y());
        break;
      case "u":
        e.preventDefault(), k.length > 1 ? (k.pop(), n.value = k.at(-1), P(), y(), E("Undo")) : E("Already at oldest change");
        break;
      case "d":
      case "g":
      case "Z":
        e.preventDefault(), b = e.key;
        break;
      case ":":
        e.preventDefault(), m("command");
        break;
    }
  });
  async function R(e) {
    const o = e.replace(/^:+/, "").trim();
    if (!o) {
      m("normal");
      return;
    }
    if (/^\d+$/.test(o)) {
      const l = Number.parseInt(o, 10), p = U(n.value, l, 1);
      n.setSelectionRange(p, p), y(), m("normal");
      return;
    }
    if (o === "w" || o === "write") {
      const l = await M();
      m("normal", `"${a.displayPath}" ${l}L, ${D.length}B written`);
      return;
    }
    if (o === "wq" || o === "wq!" || o === "x") {
      const l = await M();
      f(`[vim: "${a.displayPath}" ${l}L written]`);
      return;
    }
    if (o === "q" || o === "quit") {
      F ? (m("normal", "E37: No write since last change (add ! to override, e.g. :q! or :wq)"), L.dataset.error = "true") : f();
      return;
    }
    if (o === "q!" || o === "quit!") {
      f(`[vim: closed ${a.displayPath} without saving]`);
      return;
    }
    m("normal", `E492: Not an editor command: ${o}`), L.dataset.error = "true";
  }
  return S.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault(), m("normal");
      return;
    }
    if (e.key === "Backspace" && S.value.length <= 1) {
      e.preventDefault(), m("normal");
      return;
    }
    e.key === "Enter" && (e.preventDefault(), R(S.value));
  }), i.addEventListener("click", (e) => {
    const o = e.target?.closest("[data-ed-action]");
    if (!o) return;
    const l = o.dataset.edAction;
    l === "vim-insert" ? m("insert") : l === "vim-wq" ? R("wq") : l === "vim-qbang" ? R("q!") : l === "nano-save" ? M().then((p) => E(`[ Wrote ${p} lines to ${a.displayPath} ]   ^X Exit`)) : l === "nano-exit" && (F ? (g = !0, E("Save modified buffer before exit? Press Y (Yes), N (No), or Esc (Cancel)", !0), n.focus()) : f());
  }), {
    focus() {
      s === "command" ? S.focus() : n.focus();
    },
    destroy() {
      i.innerHTML = "";
    }
  };
}
const se = [
  "sinfo",
  "lscpu",
  "module avail",
  "srun -p gpu-a30 -G 1 --pty /bin/bash",
  "vim examples/gpu_probe.sbatch",
  "sbatch examples/gpu_probe.sbatch"
];
function r(i) {
  return i.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function V(i) {
  return r(i).replace(/`([^`]+)`/g, "<code>$1</code>");
}
function ie(i) {
  if (!i.length) return "";
  let v = i[0];
  for (const a of i.slice(1)) {
    let h = 0;
    for (; h < v.length && h < a.length && v[h] === a[h]; ) h++;
    v = v.slice(0, h);
  }
  return v;
}
async function re(i, v = {}) {
  const a = v.mission, h = v.chrome ?? "standalone", D = a ? "mission" : "playground", F = a ? a.starterCommands : v.playgroundStarters ?? se, s = new ae({
    ...v,
    mission: a,
    storageKeyPrefix: v.storageKeyPrefix ?? "hpc4-sandbox"
  });
  await s.ready();
  let b = null, g = s.history.length, k = !1, n = !1, T = null, L = "";
  const S = a ? `<button type="button" data-action="reset-machine" title="Clear jobs, modules, and /scratch while keeping your edited script">Reset machine</button>
       <button type="button" data-action="revert-script" title="Restore ${r(a.editableFile.label)} back to the starter template">Revert ${r(a.editableFile.label.split("/").at(-1) ?? "script")}</button>` : `<button type="button" data-action="reset-machine" title="Clear Slurm queue, loaded modules, and /scratch while keeping your /home files">Reset session</button>
       <button type="button" data-action="reset-all" title="Restore default /home/cadet files and clear saved playground files">Reset /home files</button>`, B = h === "standalone" ? `<header class="sb-topbar">
          <div class="sb-brand">
            <span class="sb-brand-mark" aria-hidden="true"></span>
            <span class="sb-brand-title">${r(v.title ?? (a ? "HPC4 Cluster Sandbox" : "HPC4 Cluster Playground"))}</span>
            <span class="sb-badge">Engine A · just-bash + Slurm/Lmod</span>
            <span class="sb-badge" data-role="evidence-badge">Simulated cluster · offline</span>
            ${a ? `<span class="sb-badge" data-role="progress-badge" data-tone="warn">Checkpoints: 0 / ${a.checkpoints.length}</span>` : '<span class="sb-badge" data-tone="good">Free Play · /home saved locally</span>'}
          </div>
          <div class="sb-actions">${S}</div>
        </header>` : "", y = a ? `<section class="sb-brief" aria-label="Practice brief">
        <div>
          <p class="sb-eyebrow">${r(a.eyebrow)}</p>
          <h2 class="sb-title">${r(a.title)}</h2>
          <p class="sb-objective">${r(a.objective)}</p>
          <details class="sb-hints">
            <summary>Need a nudge? (${a.hints.length} progressive hints)</summary>
            <ol>
              ${a.hints.map((t) => `<li>${V(t)}</li>`).join("")}
            </ol>
          </details>
          <div class="sb-complete-banner" data-role="complete-banner" hidden></div>
        </div>
        <div>
          ${h === "embedded" ? `<div class="sb-actions" style="margin-bottom:8px;justify-content:flex-end">${S}</div>` : ""}
          <ul class="sb-checkpoints" data-role="checkpoints" aria-label="Mission checkpoints"></ul>
        </div>
      </section>` : h === "embedded" ? `<div class="sb-topbar">
          <div class="sb-brand">
            <span class="sb-badge">Simulated cluster · offline</span>
            <span class="sb-badge" data-tone="good">Free Play · /home saved locally</span>
          </div>
          <div class="sb-actions">${S}</div>
        </div>` : "", E = a ? `<section class="sb-pane" aria-label="Batch script editor">
        <div class="sb-pane-head">
          <span class="sb-pane-title">${r(a.editableFile.label)}</span>
          <button type="button" class="sb-btn-primary" data-action="submit-sbatch" title="Save and run sbatch on login01 (Ctrl/Cmd+Enter)">sbatch ${r(a.editableFile.path.split("/").at(-1) ?? "job.sh")}</button>
        </div>
        <textarea
          class="sb-editor"
          data-role="script-editor"
          spellcheck="false"
          aria-label="${r(a.editableFile.label)} editor"
        ></textarea>
        <div class="sb-editor-foot">
          <span data-role="sync-status">Synced with ${r(a.editableFile.path)}</span>
          <span>Ctrl/Cmd+Enter submits</span>
        </div>
      </section>` : "";
  i.innerHTML = `
    <div class="sb-root">
      <div class="sb-shell" data-chrome="${h}">
        ${B}
        ${y}
        <main class="sb-workbench" data-layout="${D}">
          ${E}

          <section class="sb-pane" aria-label="Interactive cluster shell">
            <div class="sb-pane-head">
              <span class="sb-pane-title" data-role="terminal-title">SSH Terminal · ${r(s.host)}</span>
              <span class="sb-pane-meta" data-role="terminal-meta">srun --pty, vim/nano, pipes &amp; loops</span>
            </div>
            <div class="sb-starters">
              <span class="sb-starter-label">Try:</span>
              ${F.map((t) => `<button type="button" class="sb-chip" data-starter="${r(t)}">${r(t)}</button>`).join("")}
            </div>
            <div class="sb-terminal-wrap">
              <div data-role="tedit-host" hidden style="display:flex;flex:1;flex-direction:column"></div>
              <div data-role="shell-io" style="display:flex;flex:1;flex-direction:column;min-height:0">
                <div class="sb-transcript" data-role="transcript" aria-live="polite">
                  <div class="sb-banner-note">
                    Connected to <strong>${r(s.profile.loginHost)}</strong> (${r(s.profile.name)}).
                    Shared mounts: <code>/home/cadet</code>, <code>/scratch/cadet</code>, <code>/opt/spack</code>.
                    Try <code>srun -p gpu-a30 -G 1 --pty /bin/bash</code> or <code>vim</code> / <code>nano</code>.
                  </div>
                </div>
                <div class="sb-completion-hint" data-role="completion-hint" hidden></div>
                <form class="sb-input-row" data-role="cmd-form">
                  <label class="sb-prompt-label" data-role="prompt-label">${r(s.prompt)}</label>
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

          <aside class="sb-pane" aria-label="Cluster state inspector">
            <div class="sb-pane-head">
              <span class="sb-pane-title">Cluster Inspector</span>
              <span class="sb-pane-meta">Live state</span>
            </div>
            <div class="sb-inspector" data-role="inspector"></div>
          </aside>
        </main>
      </div>
    </div>
  `;
  const P = i.querySelector('[data-role="progress-badge"]'), m = i.querySelector('[data-role="checkpoints"]'), M = i.querySelector('[data-role="complete-banner"]'), f = i.querySelector('[data-role="script-editor"]'), R = i.querySelector('[data-role="sync-status"]'), e = i.querySelector('[data-role="terminal-title"]'), o = i.querySelector('[data-role="terminal-meta"]'), l = i.querySelector('[data-role="tedit-host"]'), p = i.querySelector('[data-role="shell-io"]'), q = i.querySelector('[data-role="transcript"]'), N = i.querySelector('[data-role="completion-hint"]'), O = i.querySelector('[data-role="cmd-form"]'), G = i.querySelector('[data-role="prompt-label"]'), $ = i.querySelector('[data-role="cmd-input"]'), _ = i.querySelector('[data-role="inspector"]');
  a && f && (f.value = await s.readFile(a.editableFile.path) ?? a.editableFile.initialContent);
  function Z(t) {
    if (!t || !m) return;
    const u = t.checkpoints.filter((c) => c.passed).length, d = t.checkpoints.length;
    P && (P.textContent = `Checkpoints: ${u} / ${d}`, P.dataset.tone = t.completed ? "good" : u > 0 ? "warn" : "neutral"), m.innerHTML = t.checkpoints.map(
      (c) => `
        <li class="sb-checkpoint" data-passed="${c.passed}">
          <span class="sb-check-icon" aria-hidden="true">${c.passed ? "✓" : "·"}</span>
          <div>
            <strong>${r(c.label)}</strong>
            <small>${V(c.detail)}</small>
          </div>
        </li>
      `
    ).join(""), M && (t.completed ? (M.hidden = !1, M.textContent = t.summary) : M.hidden = !0), t.completed && !n ? (n = !0, v.onComplete?.(t)) : t.completed || (n = !1);
  }
  async function z(t) {
    if (t.kind === "table") {
      const d = t.rows.length ? `<table class="sb-table">
            <thead><tr>${t.columns.map((c) => `<th>${r(c)}</th>`).join("")}</tr></thead>
            <tbody>
              ${t.rows.map(
        (c) => `<tr data-tone="${c.tone ?? "neutral"}">${c.cells.map((w) => `<td>${r(w)}</td>`).join("")}</tr>`
      ).join("")}
            </tbody>
          </table>` : `<p class="sb-empty">${r(t.emptyText)}</p>`;
      return `
        <section class="sb-panel-card" data-panel="${r(t.id)}">
          <h3>${r(t.title)}</h3>
          ${t.subtitle ? `<p class="sb-panel-sub">${r(t.subtitle)}</p>` : ""}
          ${d}
        </section>
      `;
    }
    if (t.kind === "fields")
      return `
        <section class="sb-panel-card" data-panel="${r(t.id)}">
          <h3>${r(t.title)}</h3>
          ${t.subtitle ? `<p class="sb-panel-sub">${r(t.subtitle)}</p>` : ""}
          <div class="sb-fields">
            ${t.fields.map(
        (d) => `<div>
                  <div class="sb-field-key">${r(d.key)}</div>
                  <div class="sb-field-val" data-tone="${d.tone ?? "neutral"}">${r(d.value)}</div>
                </div>`
      ).join("")}
          </div>
        </section>
      `;
    let u = "";
    if (b) {
      const d = await s.readFile(b);
      d !== null ? u = `
          <div class="sb-preview">
            <div class="sb-preview-head">
              <span>${r(b)}</span>
              <div style="display:flex;gap:4px">
                <button type="button" data-edit-file="${r(b)}">vim</button>
                <button type="button" data-action="close-preview">Close</button>
              </div>
            </div>
            <pre>${r(d || "(empty file)")}</pre>
          </div>
        ` : b = null;
    }
    return `
      <section class="sb-panel-card" data-panel="${r(t.id)}">
        <h3>${r(t.title)}</h3>
        ${t.subtitle ? `<p class="sb-panel-sub">${r(t.subtitle)}</p>` : ""}
        <ul class="sb-tree">
          ${t.entries.map(
      (d) => d.kind === "dir" ? `<li class="sb-tree-dir">${r(d.path)}/</li>` : `<li><button type="button" class="sb-tree-file" data-preview-file="${r(d.path)}">${r(d.path)} (${d.sizeBytes ?? 0} B)</button></li>`
    ).join("")}
        </ul>
        ${u}
      </section>
    `;
  }
  function Q() {
    const t = s.editor;
    if (!t) {
      T && (T.destroy(), T = null, L = ""), l.hidden = !0, p.hidden = !1;
      return;
    }
    const u = `${t.kind}:${t.path}`;
    l.hidden = !1, p.hidden = !0, L !== u && (T?.destroy(), L = u, T = ne(l, s, t, (d) => {
      if (T = null, L = "", l.hidden = !0, p.hidden = !1, d) {
        const c = document.createElement("div");
        c.className = "sb-banner-note", c.textContent = d, q.appendChild(c), q.scrollTop = q.scrollHeight;
      }
      $.focus(), H();
    }), T.focus());
  }
  let A = 0;
  async function H() {
    const t = ++A, u = s.shellStack, d = u.length > 1;
    if (G.textContent = s.prompt, G.dataset.compute = d ? "true" : "false", d) {
      const C = u.at(-1);
      e.textContent = `Compute Shell · ${C.host}${C.jobId ? ` (Job ${C.jobId})` : ""}`, o.textContent = 'Interactive node shell · type "exit" or Ctrl+D to return';
    } else
      e.textContent = `SSH Terminal · ${s.host}`, o.textContent = "srun --pty, vim/nano, pipes & loops";
    if (Q(), a && f && !k) {
      const C = await s.readFile(a.editableFile.path);
      if (t !== A) return;
      C !== null && f.value !== C && (f.value = C);
    }
    const [c, w] = await Promise.all([s.evaluateMission(), s.panels()]);
    if (t !== A) return;
    Z(c);
    const x = await Promise.all(w.map(z));
    t === A && (_.innerHTML = x.join(""));
  }
  const J = s.subscribe(() => {
    H();
  });
  function ee(t, u, d, c, w) {
    const x = document.createElement("div");
    x.className = "sb-entry", x.innerHTML = `
      <div class="sb-entry-cmd"><span class="sb-entry-prompt">${r(t)}</span>${r(u)}</div>
      ${d ? `<pre class="sb-entry-out">${r(d.replace(/\n$/, ""))}</pre>` : ""}
      ${c ? `<pre class="sb-entry-err">${r(c.replace(/\n$/, ""))}</pre>` : ""}
      ${w !== 0 ? `<span class="sb-entry-exit">exit ${w}</span>` : ""}
    `, q.appendChild(x), q.scrollTop = q.scrollHeight;
  }
  async function j(t) {
    const u = t.trim();
    if (N.hidden = !0, s.editor && s.closeEditor(), !u) return;
    if (u === "clear") {
      q.innerHTML = "";
      return;
    }
    const d = s.prompt, c = await s.run(t);
    g = s.history.length, ee(d, t, c.stdout, c.stderr, c.exitCode), await H();
  }
  return a && f && R && (f.addEventListener("focus", () => {
    k = !0;
  }), f.addEventListener("blur", () => {
    k = !1;
  }), f.addEventListener("input", () => {
    R.textContent = "Saving…", s.writeFile(a.editableFile.path, f.value).then(() => {
      R.textContent = `Synced with ${a.editableFile.path}`;
    });
  }), f.addEventListener("keydown", (t) => {
    if ((t.ctrlKey || t.metaKey) && t.key === "Enter") {
      t.preventDefault();
      const u = a.editableFile.path.split("/").at(-1) ?? "job.sh";
      s.writeFile(a.editableFile.path, f.value).then(() => j(`sbatch ${u}`));
    }
  })), O.addEventListener("submit", (t) => {
    t.preventDefault();
    const u = $.value;
    $.value = "", j(u);
  }), $.addEventListener("keydown", (t) => {
    if (t.ctrlKey && t.key.toLowerCase() === "d" && $.value === "") {
      t.preventDefault(), j("exit");
      return;
    }
    if (t.key === "ArrowUp") {
      t.preventDefault(), g > 0 && (g--, $.value = s.history[g] ?? "");
      return;
    }
    if (t.key === "ArrowDown") {
      t.preventDefault(), g < s.history.length - 1 ? (g++, $.value = s.history[g] ?? "") : (g = s.history.length, $.value = "");
      return;
    }
    if (t.ctrlKey && t.key.toLowerCase() === "l") {
      t.preventDefault(), q.innerHTML = "";
      return;
    }
    if (t.key === "Tab") {
      t.preventDefault();
      const u = $.value, d = $.selectionStart ?? u.length;
      s.complete(u, d).then((c) => {
        if (!c.length) {
          N.hidden = !0;
          return;
        }
        const w = u.slice(0, d), x = u.slice(d), C = Math.max(w.lastIndexOf(" ") + 1, 0), te = w.slice(C);
        if (c.length === 1) {
          const K = c[0], I = K.endsWith("/") ? "" : " ", W = `${w.slice(0, C)}${K}${I}`;
          $.value = `${W}${x}`, $.setSelectionRange(W.length, W.length), N.hidden = !0;
        } else {
          const K = ie(c);
          if (K.length > te.length) {
            const I = `${w.slice(0, C)}${K}`;
            $.value = `${I}${x}`, $.setSelectionRange(I.length, I.length);
          }
          N.hidden = !1, N.textContent = c.join("  ");
        }
      });
    }
  }), i.addEventListener("click", (t) => {
    const u = t.target?.closest(
      "[data-action], [data-starter], [data-preview-file], [data-edit-file]"
    );
    if (!u) return;
    const d = u.dataset.starter;
    if (d) {
      $.focus(), j(d);
      return;
    }
    const c = u.dataset.previewFile;
    if (c) {
      b = c, H();
      return;
    }
    const w = u.dataset.editFile;
    if (w) {
      s.openEditor("vim", w);
      return;
    }
    const x = u.dataset.action;
    if (x === "close-preview")
      b = null, H();
    else if (x === "submit-sbatch" && a && f) {
      const C = a.editableFile.path.split("/").at(-1) ?? "job.sh";
      s.writeFile(a.editableFile.path, f.value).then(() => j(`sbatch ${C}`));
    } else x === "reset-machine" ? (b = null, s.resetMachine().then(() => (q.innerHTML = '<div class="sb-banner-note">Session reset (Slurm queue, loaded modules, and /scratch cleared; your files were preserved).</div>', H()))) : x === "reset-all" ? (b = null, s.resetAll().then(() => (q.innerHTML = '<div class="sb-banner-note">Playground reset to clean starter files.</div>', H()))) : x === "revert-script" && a && f && R && s.revertEditableFile().then(async () => {
      f.value = await s.readFile(a.editableFile.path) ?? a.editableFile.initialContent, R.textContent = `Reverted ${a.editableFile.path} to starter`, await H();
    });
  }), await H(), {
    session: s,
    runCommand: j,
    dispose() {
      T?.destroy(), J(), i.innerHTML = "";
    }
  };
}
export {
  re as mountSandbox
};
