import { S as le } from "./session.js";
function z(l) {
  return l.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function Q(l, h) {
  const a = Math.max(0, Math.min(l.length, h)), v = l.slice(0, a), q = (v.match(/\n/g)?.length ?? 0) + 1, x = v.lastIndexOf(`
`) + 1, i = l.indexOf(`
`, a), b = i < 0 ? l.length : i;
  return { line: q, col: a - x + 1, lineStart: x, lineEnd: b };
}
function U(l, h, a) {
  const v = l.split(`
`), q = Math.max(1, Math.min(v.length, h));
  let x = 0;
  for (let b = 0; b < q - 1; b++) x += v[b].length + 1;
  const i = v[q - 1].length;
  return x + Math.max(0, Math.min(i, a - 1));
}
function re(l, h, a, v) {
  let q = a.initialContent, x = !1, i = a.kind === "vim" ? "normal" : "insert", b = "", $ = !1;
  const g = [a.initialContent];
  l.innerHTML = `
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
  const n = l.querySelector('[data-role="tedit-area"]'), D = l.querySelector('[data-role="dirty-flag"]'), L = l.querySelector('[data-role="tedit-status"]'), w = l.querySelector('[data-role="tedit-ex"]'), P = l.querySelector('[data-role="tedit-pos"]');
  n.value = a.initialContent, n.setSelectionRange(0, 0);
  function m() {
    const { line: e, col: o } = Q(n.value, n.selectionStart);
    P.textContent = `Ln ${e}, Col ${o}`;
  }
  function C(e, o = !1) {
    L.textContent = e, L.dataset.error = o ? "true" : "false";
  }
  function F() {
    x = n.value !== q, D.textContent = x ? "[Modified]" : a.isNewFile && q === "" ? "[New File]" : "";
  }
  function f(e, o) {
    i = e, b = "", e === "normal" ? (n.readOnly = !0, w.hidden = !0, L.hidden = !1, C(o ?? '-- NORMAL -- (press "i" to edit, ":wq" to save & quit)'), n.focus()) : e === "insert" ? (n.readOnly = !1, w.hidden = !0, L.hidden = !1, C(o ?? "-- INSERT -- (press Esc for Normal mode)"), n.focus()) : (n.readOnly = !0, L.hidden = !0, w.hidden = !1, w.value = ":", w.focus(), w.setSelectionRange(1, 1));
  }
  async function T() {
    const e = n.value.endsWith(`
`) || n.value === "" ? n.value : `${n.value}
`;
    return n.value = e, await h.saveEditor(e), q = e, F(), e === "" ? 0 : e.split(`
`).length - (e.endsWith(`
`) ? 1 : 0);
  }
  function M(e) {
    h.closeEditor(), v(e);
  }
  a.kind === "nano" ? (n.readOnly = !1, C("^O Write Out (Ctrl+S)   ^X Exit (Esc)")) : f("normal"), m(), n.addEventListener("input", () => {
    g.at(-1) !== n.value && (g.push(n.value), g.length > 50 && g.shift()), $ = !1, F(), m();
  }), n.addEventListener("click", m), n.addEventListener("keyup", m), n.addEventListener("keydown", (e) => {
    if (a.kind === "nano") {
      if ($) {
        if (e.key.toLowerCase() === "y") {
          e.preventDefault(), T().then((u) => M(`[nano: saved ${a.displayPath} (${u} lines)]`));
          return;
        }
        if (e.key.toLowerCase() === "n") {
          e.preventDefault(), M(`[nano: closed ${a.displayPath} without saving]`);
          return;
        }
        if (e.key === "Escape" || e.ctrlKey && e.key.toLowerCase() === "c") {
          e.preventDefault(), $ = !1, C("^O Write Out (Ctrl+S)   ^X Exit (Esc)");
          return;
        }
      }
      if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === "o" || e.key.toLowerCase() === "s")) {
        e.preventDefault(), T().then((u) => {
          C(`[ Wrote ${u} lines to ${a.displayPath} ]   ^X Exit`);
        });
        return;
      }
      ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "x" || e.key === "Escape") && (e.preventDefault(), x ? ($ = !0, C("Save modified buffer before exit? Press Y (Yes), N (No), or Esc (Cancel)", !0)) : M());
      return;
    }
    if (i === "insert") {
      (e.key === "Escape" || e.ctrlKey && e.key === "[") && (e.preventDefault(), f("normal"));
      return;
    }
    if (i !== "normal" || e.ctrlKey || e.metaKey || e.altKey) return;
    const o = n.selectionStart, s = Q(n.value, o);
    if (b === "d") {
      if (e.preventDefault(), b = "", e.key === "d") {
        g.push(n.value);
        const u = s.lineEnd < n.value.length, A = u ? s.lineStart : Math.max(0, s.lineStart - 1), W = u ? s.lineEnd + 1 : s.lineEnd;
        n.value = n.value.slice(0, A) + n.value.slice(W);
        const N = Math.min(s.lineStart, n.value.length);
        n.setSelectionRange(N, N), F(), m(), C("1 line deleted");
      }
      return;
    }
    if (b === "g") {
      e.preventDefault(), b = "", e.key === "g" && (n.setSelectionRange(0, 0), m());
      return;
    }
    if (b === "Z") {
      e.preventDefault(), b = "", e.key === "Z" && T().then((u) => M(`[vim: "${a.displayPath}" ${u}L written]`));
      return;
    }
    switch (e.key) {
      case "i":
        e.preventDefault(), f("insert");
        break;
      case "a": {
        e.preventDefault();
        const u = Math.min(s.lineEnd, o + 1);
        n.setSelectionRange(u, u), f("insert");
        break;
      }
      case "I":
        e.preventDefault(), n.setSelectionRange(s.lineStart, s.lineStart), f("insert");
        break;
      case "A":
        e.preventDefault(), n.setSelectionRange(s.lineEnd, s.lineEnd), f("insert");
        break;
      case "o": {
        e.preventDefault(), g.push(n.value), n.value = `${n.value.slice(0, s.lineEnd)}
${n.value.slice(s.lineEnd)}`;
        const u = s.lineEnd + 1;
        n.setSelectionRange(u, u), F(), f("insert");
        break;
      }
      case "h":
        e.preventDefault(), n.setSelectionRange(Math.max(s.lineStart, o - 1), Math.max(s.lineStart, o - 1)), m();
        break;
      case "l":
        e.preventDefault(), n.setSelectionRange(Math.min(s.lineEnd, o + 1), Math.min(s.lineEnd, o + 1)), m();
        break;
      case "j": {
        e.preventDefault();
        const u = U(n.value, s.line + 1, s.col);
        n.setSelectionRange(u, u), m();
        break;
      }
      case "k": {
        e.preventDefault();
        const u = U(n.value, s.line - 1, s.col);
        n.setSelectionRange(u, u), m();
        break;
      }
      case "0":
        e.preventDefault(), n.setSelectionRange(s.lineStart, s.lineStart), m();
        break;
      case "$":
        e.preventDefault(), n.setSelectionRange(s.lineEnd, s.lineEnd), m();
        break;
      case "G":
        e.preventDefault(), n.setSelectionRange(n.value.length, n.value.length), m();
        break;
      case "x":
        e.preventDefault(), o < s.lineEnd && (g.push(n.value), n.value = n.value.slice(0, o) + n.value.slice(o + 1), n.setSelectionRange(o, o), F(), m());
        break;
      case "u":
        e.preventDefault(), g.length > 1 ? (g.pop(), n.value = g.at(-1), F(), m(), C("Undo")) : C("Already at oldest change");
        break;
      case "d":
      case "g":
      case "Z":
        e.preventDefault(), b = e.key;
        break;
      case ":":
        e.preventDefault(), f("command");
        break;
    }
  });
  async function H(e) {
    const o = e.replace(/^:+/, "").trim();
    if (!o) {
      f("normal");
      return;
    }
    if (/^\d+$/.test(o)) {
      const s = Number.parseInt(o, 10), u = U(n.value, s, 1);
      n.setSelectionRange(u, u), m(), f("normal");
      return;
    }
    if (o === "w" || o === "write") {
      const s = await T();
      f("normal", `"${a.displayPath}" ${s}L, ${q.length}B written`);
      return;
    }
    if (o === "wq" || o === "wq!" || o === "x") {
      const s = await T();
      M(`[vim: "${a.displayPath}" ${s}L written]`);
      return;
    }
    if (o === "q" || o === "quit") {
      x ? (f("normal", "E37: No write since last change (add ! to override, e.g. :q! or :wq)"), L.dataset.error = "true") : M();
      return;
    }
    if (o === "q!" || o === "quit!") {
      M(`[vim: closed ${a.displayPath} without saving]`);
      return;
    }
    f("normal", `E492: Not an editor command: ${o}`), L.dataset.error = "true";
  }
  return w.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault(), f("normal");
      return;
    }
    if (e.key === "Backspace" && w.value.length <= 1) {
      e.preventDefault(), f("normal");
      return;
    }
    e.key === "Enter" && (e.preventDefault(), H(w.value));
  }), l.addEventListener("click", (e) => {
    const o = e.target?.closest("[data-ed-action]");
    if (!o) return;
    const s = o.dataset.edAction;
    s === "vim-insert" ? f("insert") : s === "vim-wq" ? H("wq") : s === "vim-qbang" ? H("q!") : s === "nano-save" ? T().then((u) => C(`[ Wrote ${u} lines to ${a.displayPath} ]   ^X Exit`)) : s === "nano-exit" && (x ? ($ = !0, C("Save modified buffer before exit? Press Y (Yes), N (No), or Esc (Cancel)", !0), n.focus()) : M());
  }), { focus() {
    i === "command" ? w.focus() : n.focus();
  }, destroy() {
    l.innerHTML = "";
  } };
}
const oe = ["sinfo", "lscpu", "module avail", "srun -p gpu-a30 -G 1 --pty /bin/bash", "vim examples/gpu_probe.sbatch", "sbatch examples/gpu_probe.sbatch"];
function r(l) {
  return l.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function V(l) {
  return r(l).replace(/`([^`]+)`/g, "<code>$1</code>");
}
function de(l) {
  if (!l.length) return "";
  let h = l[0];
  for (const a of l.slice(1)) {
    let v = 0;
    for (; v < h.length && v < a.length && h[v] === a[v]; ) v++;
    h = h.slice(0, v);
  }
  return h;
}
async function ue(l, h = {}) {
  const a = h.mission, v = h.chrome ?? "standalone", q = a ? "mission" : "playground", x = a ? a.starterCommands : h.playgroundStarters ?? oe, i = new le({ ...h, mission: a, storageKeyPrefix: h.storageKeyPrefix ?? "hpc4-sandbox" });
  await i.ready();
  let b = null, $ = i.history.length, g = !1, n = !1, D = null, L = "";
  const w = new AbortController(), P = { signal: w.signal }, m = v === "standalone" ? "main" : "div", C = h.theme ? ` data-theme="${h.theme}"` : "", F = a ? `<button type="button" data-action="reset-machine" title="Clear jobs, modules, and /scratch while keeping your edited script">Reset machine</button>
       <button type="button" data-action="revert-script" title="Restore ${r(a.editableFile.label)} back to the starter template">Revert ${r(a.editableFile.label.split("/").at(-1) ?? "script")}</button>` : `<button type="button" data-action="reset-machine" title="Clear Slurm queue, loaded modules, and /scratch while keeping your /home files">Reset session</button>
       <button type="button" data-action="reset-all" title="Restore default /home/cadet files and clear saved playground files">Reset /home files</button>`, f = v === "standalone" ? `<header class="sb-topbar">
          <div class="sb-brand">
            <span class="sb-brand-mark" aria-hidden="true"></span>
            <span class="sb-brand-title">${r(h.title ?? (a ? "HPC4 Cluster Sandbox" : "HPC4 Cluster Playground"))}</span>
            <span class="sb-badge">Engine A · just-bash + Slurm/Lmod</span>
            <span class="sb-badge" data-role="evidence-badge">Simulated cluster · offline</span>
            ${a ? `<span class="sb-badge" data-role="progress-badge" data-tone="warn">Checkpoints: 0 / ${a.checkpoints.length}</span>` : '<span class="sb-badge" data-tone="good">Free Play · /home saved locally</span>'}
          </div>
          <div class="sb-actions">${F}</div>
        </header>` : "", T = a ? `<section class="sb-brief" aria-label="Practice brief">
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
          ${v === "embedded" ? `<div class="sb-actions" style="margin-bottom:8px;justify-content:flex-end">${F}</div>` : ""}
          <ul class="sb-checkpoints" data-role="checkpoints" aria-label="Mission checkpoints"></ul>
        </div>
      </section>` : v === "embedded" ? `<div class="sb-topbar">
          <div class="sb-brand">
            <span class="sb-badge">Simulated cluster · offline</span>
            <span class="sb-badge" data-tone="good">Free Play · /home saved locally</span>
          </div>
          <div class="sb-actions">${F}</div>
        </div>` : "", M = a ? `<section class="sb-pane" aria-label="Batch script editor">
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
  l.innerHTML = `
    <div class="sb-root" data-chrome="${v}"${C}>
      <div class="sb-shell" data-chrome="${v}">
        ${f}
        ${T}
        <${m} class="sb-workbench is-${q}" data-layout="${q}">
          ${M}

          <section class="sb-pane sb-terminal-pane" aria-label="Interactive cluster shell">
            <div class="sb-pane-head">
              <span class="sb-pane-title" data-role="terminal-title">SSH Terminal · ${r(i.host)}</span>
              <span class="sb-pane-meta" data-role="terminal-meta">srun --pty, vim/nano, pipes &amp; loops</span>
            </div>
            <div class="sb-starters">
              <span class="sb-starter-label">Try:</span>
              ${x.map((t) => `<button type="button" class="sb-chip" data-starter="${r(t)}">${r(t)}</button>`).join("")}
            </div>
            <div class="sb-terminal-wrap">
              <div data-role="tedit-host" hidden style="display:flex;flex:1;flex-direction:column;min-height:0"></div>
              <div data-role="shell-io" style="display:flex;flex:1;flex-direction:column;min-height:0">
                <div class="sb-transcript" data-role="transcript" aria-live="polite">
                  <div class="sb-banner-note">
                    Connected to <strong>${r(i.profile.loginHost)}</strong> (${r(i.profile.name)}).
                    Shared mounts: <code>/home/cadet</code>, <code>/scratch/cadet</code>, <code>/opt/spack</code>.
                    Try <code>srun -p gpu-a30 -G 1 --pty /bin/bash</code> or <code>vim</code> / <code>nano</code>.
                  </div>
                </div>
                <div class="sb-completion-hint" data-role="completion-hint" hidden></div>
                <form class="sb-input-row" data-role="cmd-form">
                  <label class="sb-prompt-label" data-role="prompt-label">${r(i.prompt)}</label>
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
  const H = l.querySelector('[data-role="progress-badge"]'), e = l.querySelector('[data-role="checkpoints"]'), o = l.querySelector('[data-role="complete-banner"]'), s = l.querySelector('[data-role="script-editor"]'), u = l.querySelector('[data-role="sync-status"]'), A = l.querySelector('[data-role="terminal-title"]'), W = l.querySelector('[data-role="terminal-meta"]'), N = l.querySelector('[data-role="tedit-host"]'), G = l.querySelector('[data-role="shell-io"]'), R = l.querySelector('[data-role="transcript"]'), K = l.querySelector('[data-role="completion-hint"]'), _ = l.querySelector('[data-role="cmd-form"]'), Z = l.querySelector('[data-role="prompt-label"]'), y = l.querySelector('[data-role="cmd-input"]'), J = l.querySelector('[data-role="inspector"]');
  a && s && (s.value = await i.readFile(a.editableFile.path) ?? a.editableFile.initialContent);
  function ee(t) {
    if (!t || !e) return;
    const p = t.checkpoints.filter((c) => c.passed).length, d = t.checkpoints.length;
    H && (H.textContent = `Checkpoints: ${p} / ${d}`, H.dataset.tone = t.completed ? "good" : p > 0 ? "warn" : "neutral"), e.innerHTML = t.checkpoints.map((c) => `
        <li class="sb-checkpoint" data-passed="${c.passed}">
          <span class="sb-check-icon" aria-hidden="true">${c.passed ? "✓" : "·"}</span>
          <div>
            <strong>${r(c.label)}</strong>
            <small>${V(c.detail)}</small>
          </div>
        </li>
      `).join(""), o && (t.completed ? (o.hidden = !1, o.textContent = t.summary) : o.hidden = !0), t.completed && !n ? (n = !0, h.onComplete?.(t)) : t.completed || (n = !1);
  }
  async function te(t) {
    if (t.kind === "table") {
      const d = t.rows.length ? `<table class="sb-table">
            <thead><tr>${t.columns.map((c) => `<th>${r(c)}</th>`).join("")}</tr></thead>
            <tbody>
              ${t.rows.map((c) => `<tr data-tone="${c.tone ?? "neutral"}">${c.cells.map((k) => `<td>${r(k)}</td>`).join("")}</tr>`).join("")}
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
    if (t.kind === "fields") return `
        <section class="sb-panel-card" data-panel="${r(t.id)}">
          <h3>${r(t.title)}</h3>
          ${t.subtitle ? `<p class="sb-panel-sub">${r(t.subtitle)}</p>` : ""}
          <div class="sb-fields">
            ${t.fields.map((d) => `<div>
                  <div class="sb-field-key">${r(d.key)}</div>
                  <div class="sb-field-val" data-tone="${d.tone ?? "neutral"}">${r(d.value)}</div>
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
          ${t.entries.map((d) => d.kind === "dir" ? `<li class="sb-tree-dir">${r(d.path)}/</li>` : `<li><button type="button" class="sb-tree-file" data-preview-file="${r(d.path)}">${r(d.path)} (${d.sizeBytes ?? 0} B)</button></li>`).join("")}
        </ul>
        ${p}
      </section>
    `;
  }
  function ae() {
    const t = i.editor;
    if (!t) {
      D && (D.destroy(), D = null, L = ""), N.hidden = !0, G.hidden = !1;
      return;
    }
    const p = `${t.kind}:${t.path}`;
    N.hidden = !1, G.hidden = !0, L !== p && (D?.destroy(), L = p, D = re(N, i, t, (d) => {
      if (D = null, L = "", N.hidden = !0, G.hidden = !1, d) {
        const c = document.createElement("div");
        c.className = "sb-banner-note", c.textContent = d, R.appendChild(c), R.scrollTop = R.scrollHeight;
      }
      y.focus(), j();
    }), D.focus());
  }
  let X = 0;
  async function j() {
    const t = ++X, p = i.shellStack, d = p.length > 1;
    if (Z.textContent = i.prompt, Z.dataset.compute = d ? "true" : "false", d) {
      const E = p.at(-1);
      A.textContent = `Compute Shell · ${E.host}${E.jobId ? ` (Job ${E.jobId})` : ""}`, W.textContent = 'Interactive node shell · type "exit" or Ctrl+D to return';
    } else A.textContent = `SSH Terminal · ${i.host}`, W.textContent = "srun --pty, vim/nano, pipes & loops";
    if (ae(), a && s && !g) {
      const E = await i.readFile(a.editableFile.path);
      if (t !== X) return;
      E !== null && s.value !== E && (s.value = E);
    }
    const [c, k] = await Promise.all([i.evaluateMission(), i.panels()]);
    if (t !== X) return;
    ee(c);
    const S = await Promise.all(k.map(te));
    t === X && (J.innerHTML = S.join(""));
  }
  const ne = i.subscribe(() => {
    j();
  });
  function se(t, p, d, c, k) {
    const S = document.createElement("div");
    S.className = "sb-entry", S.innerHTML = `
      <div class="sb-entry-cmd"><span class="sb-entry-prompt">${r(t)}</span>${r(p)}</div>
      ${d ? `<pre class="sb-entry-out">${r(d.replace(/\n$/, ""))}</pre>` : ""}
      ${c ? `<pre class="sb-entry-err">${r(c.replace(/\n$/, ""))}</pre>` : ""}
      ${k !== 0 ? `<span class="sb-entry-exit">exit ${k}</span>` : ""}
    `, R.appendChild(S), R.scrollTop = R.scrollHeight;
  }
  async function B(t) {
    const p = t.trim();
    if (K.hidden = !0, i.editor && i.closeEditor(), !p) return;
    if (p === "clear") {
      R.innerHTML = "";
      return;
    }
    const d = i.prompt, c = await i.run(t);
    $ = i.history.length, se(d, t, c.stdout, c.stderr, c.exitCode), await j();
  }
  return a && s && u && (s.addEventListener("focus", () => {
    g = !0;
  }, P), s.addEventListener("blur", () => {
    g = !1;
  }, P), s.addEventListener("input", () => {
    u.textContent = "Saving…", i.writeFile(a.editableFile.path, s.value).then(() => {
      u.textContent = `Synced with ${a.editableFile.path}`;
    });
  }, P), s.addEventListener("keydown", (t) => {
    if ((t.ctrlKey || t.metaKey) && t.key === "Enter") {
      t.preventDefault();
      const p = a.editableFile.path.split("/").at(-1) ?? "job.sh";
      i.writeFile(a.editableFile.path, s.value).then(() => B(`sbatch ${p}`));
    }
  }, P)), _.addEventListener("submit", (t) => {
    t.preventDefault();
    const p = y.value;
    y.value = "", B(p);
  }, P), y.addEventListener("keydown", (t) => {
    if (t.ctrlKey && t.key.toLowerCase() === "d" && y.value === "") {
      t.preventDefault(), B("exit");
      return;
    }
    if (t.key === "ArrowUp") {
      t.preventDefault(), $ > 0 && ($--, y.value = i.history[$] ?? "");
      return;
    }
    if (t.key === "ArrowDown") {
      t.preventDefault(), $ < i.history.length - 1 ? ($++, y.value = i.history[$] ?? "") : ($ = i.history.length, y.value = "");
      return;
    }
    if (t.ctrlKey && t.key.toLowerCase() === "l") {
      t.preventDefault(), R.innerHTML = "";
      return;
    }
    if (t.key === "Tab") {
      t.preventDefault();
      const p = y.value, d = y.selectionStart ?? p.length;
      i.complete(p, d).then((c) => {
        if (!c.length) {
          K.hidden = !0;
          return;
        }
        const k = p.slice(0, d), S = p.slice(d), E = Math.max(k.lastIndexOf(" ") + 1, 0), ie = k.slice(E);
        if (c.length === 1) {
          const O = c[0], I = O.endsWith("/") ? "" : " ", Y = `${k.slice(0, E)}${O}${I}`;
          y.value = `${Y}${S}`, y.setSelectionRange(Y.length, Y.length), K.hidden = !0;
        } else {
          const O = de(c);
          if (O.length > ie.length) {
            const I = `${k.slice(0, E)}${O}`;
            y.value = `${I}${S}`, y.setSelectionRange(I.length, I.length);
          }
          K.hidden = !1, K.textContent = c.join("  ");
        }
      });
    }
  }, P), l.addEventListener("click", (t) => {
    const p = t.target?.closest("[data-action], [data-starter], [data-preview-file], [data-edit-file]");
    if (!p) return;
    const d = p.dataset.starter;
    if (d) {
      y.focus(), B(d);
      return;
    }
    const c = p.dataset.previewFile;
    if (c) {
      b = c, j();
      return;
    }
    const k = p.dataset.editFile;
    if (k) {
      i.openEditor("vim", k);
      return;
    }
    const S = p.dataset.action;
    if (S === "close-preview") b = null, j();
    else if (S === "submit-sbatch" && a && s) {
      const E = a.editableFile.path.split("/").at(-1) ?? "job.sh";
      i.writeFile(a.editableFile.path, s.value).then(() => B(`sbatch ${E}`));
    } else S === "reset-machine" ? (b = null, i.resetMachine().then(() => (R.innerHTML = '<div class="sb-banner-note">Session reset (Slurm queue, loaded modules, and /scratch cleared; your files were preserved).</div>', j()))) : S === "reset-all" ? (b = null, i.resetAll().then(() => (R.innerHTML = '<div class="sb-banner-note">Playground reset to clean starter files.</div>', j()))) : S === "revert-script" && a && s && u && i.revertEditableFile().then(async () => {
      s.value = await i.readFile(a.editableFile.path) ?? a.editableFile.initialContent, u.textContent = `Reverted ${a.editableFile.path} to starter`, await j();
    });
  }, P), await j(), { session: i, runCommand: B, dispose() {
    w.abort(), D?.destroy(), ne(), l.innerHTML = "";
  } };
}
export {
  ue as mountSandbox
};
