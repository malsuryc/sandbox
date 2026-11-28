function x(h, t) {
  return { name: h, trusted: !0, execute: t };
}
const q = { id: "hpc4-sandbox", name: "HPC4 Teaching Sandbox (Simulated)", loginHost: "login01", user: "cadet", homeDir: "/home/cadet", scratchDir: "/scratch/cadet", mounts: [{ path: "/home/cadet", label: "/home/cadet", quotaSummary: "200 GB quota · backed up (14d)", retentionSummary: "Keep source code, configs, and sbatch scripts here." }, { path: "/scratch/cadet", label: "/scratch/cadet", quotaSummary: "500 GB quota · high-speed parallel FS", retentionSummary: "60-day inactivity purge, not backed up. Write job outputs & datasets here." }, { path: "/opt/spack", label: "/opt/spack", quotaSummary: "Read-only shared software stack", retentionSummary: "Pre-built compilers, MPI, and CUDA toolkits activated via Lmod." }], nodes: [{ name: "login01", role: "login", cpuModel: "Intel(R) Xeon(R) Gold 6448Y", sockets: 1, coresPerSocket: 16, memoryMiB: 65536, caches: { l1d: "48 KiB (per core)", l1i: "32 KiB (per core)", l2: "2 MiB (per core)", l3: "60 MiB (per socket)" }, state: "idle" }, { name: "gpu01", role: "compute", partition: "gpu-a30", cpuModel: "Intel(R) Xeon(R) Gold 6448Y", sockets: 2, coresPerSocket: 32, memoryMiB: 524288, caches: { l1d: "48 KiB (per core)", l1i: "32 KiB (per core)", l2: "2 MiB (per core)", l3: "60 MiB (per socket)" }, gpu: { model: "NVIDIA A30", memoryMiB: 24576, count: 4 }, state: "idle" }, { name: "gpu02", role: "compute", partition: "gpu-a30", cpuModel: "Intel(R) Xeon(R) Gold 6448Y", sockets: 2, coresPerSocket: 32, memoryMiB: 524288, caches: { l1d: "48 KiB (per core)", l1i: "32 KiB (per core)", l2: "2 MiB (per core)", l3: "60 MiB (per socket)" }, gpu: { model: "NVIDIA A30", memoryMiB: 24576, count: 4 }, state: "mix" }, { name: "gpu03", role: "compute", partition: "gpu-4090d", cpuModel: "AMD EPYC 9354 32-Core Processor", sockets: 2, coresPerSocket: 32, memoryMiB: 524288, caches: { l1d: "32 KiB (per core)", l1i: "32 KiB (per core)", l2: "1 MiB (per core)", l3: "256 MiB (per socket)" }, gpu: { model: "NVIDIA GeForce RTX 4090 D", memoryMiB: 24576, count: 4 }, state: "idle" }, { name: "cpu01", role: "compute", partition: "cpu", cpuModel: "Intel(R) Xeon(R) Gold 6448Y", sockets: 2, coresPerSocket: 32, memoryMiB: 262144, caches: { l1d: "48 KiB (per core)", l1i: "32 KiB (per core)", l2: "2 MiB (per core)", l3: "60 MiB (per socket)" }, state: "idle" }], partitions: [{ name: "gpu-a30", default: !0, maxTimeMinutes: 1440, nodes: ["gpu01", "gpu02"], summary: "4× NVIDIA A30 (24 GB HBM2) · 64 cores · 512 GiB DDR5" }, { name: "gpu-4090d", maxTimeMinutes: 720, nodes: ["gpu03"], summary: "4× NVIDIA RTX 4090 D (24 GB GDDR6X) · 64 cores · 512 GiB DDR5" }, { name: "cpu", maxTimeMinutes: 2880, nodes: ["cpu01"], summary: "CPU-only compute · 64 cores · 256 GiB DDR5 (0 GPUs)" }], modules: [{ id: "gcc/13.2", family: "compiler", version: "13.2.0", default: !0, summary: "GNU Compiler Collection 13.2.0 (C, C++, gfortran)", prefix: "/opt/spack/gcc-13.2", prependPath: ["/opt/spack/gcc-13.2/bin"], prependLdLibraryPath: ["/opt/spack/gcc-13.2/lib64"], setenv: { CC: "/opt/spack/gcc-13.2/bin/gcc", CXX: "/opt/spack/gcc-13.2/bin/g++", FC: "/opt/spack/gcc-13.2/bin/gfortran" }, executables: [{ name: "gcc", script: `#!/bin/bash
if [ "$1" = "--version" ]; then
  echo "gcc (Spack GCC) 13.2.0"
  echo "Copyright (C) 2023 Free Software Foundation, Inc."
  exit 0
fi
echo "gcc (sandbox): simulated compiler check ok ($*)"
` }] }, { id: "cuda/11.8", family: "cuda", version: "11.8.89", summary: "NVIDIA CUDA Toolkit 11.8 (legacy build)", prefix: "/opt/spack/cuda-11.8", prependPath: ["/opt/spack/cuda-11.8/bin"], prependLdLibraryPath: ["/opt/spack/cuda-11.8/lib64"], setenv: { CUDA_HOME: "/opt/spack/cuda-11.8", CMAKE_PREFIX_PATH: "/opt/spack/cuda-11.8" }, executables: [{ name: "nvcc", script: `#!/bin/bash
if [ "$1" = "--version" ] || [ "$1" = "-V" ]; then
  echo "nvcc: NVIDIA (R) Cuda compiler driver"
  echo "Cuda compilation tools, release 11.8, V11.8.89"
  exit 0
fi
echo "nvcc 11.8: use --version to inspect toolkit"
` }, { name: "vec_bench", script: `#!/bin/bash
__hpc_vec_bench --cuda-release 11.8 "$@"
` }] }, { id: "cuda/12.8", family: "cuda", version: "12.8.61", default: !0, summary: "NVIDIA CUDA Toolkit 12.8 + vec_bench bandwidth probe", prefix: "/opt/spack/cuda-12.8", prependPath: ["/opt/spack/cuda-12.8/bin"], prependLdLibraryPath: ["/opt/spack/cuda-12.8/lib64"], setenv: { CUDA_HOME: "/opt/spack/cuda-12.8", CMAKE_PREFIX_PATH: "/opt/spack/cuda-12.8" }, executables: [{ name: "nvcc", script: `#!/bin/bash
if [ "$1" = "--version" ] || [ "$1" = "-V" ]; then
  echo "nvcc: NVIDIA (R) Cuda compiler driver"
  echo "Cuda compilation tools, release 12.8, V12.8.61"
  echo "Build cuda_12.8.r12.8/compiler.35404655_0"
  exit 0
fi
echo "nvcc 12.8: use --version to inspect toolkit"
` }, { name: "vec_bench", script: `#!/bin/bash
__hpc_vec_bench --cuda-release 12.8 "$@"
` }] }, { id: "openmpi/5.0", family: "mpi", version: "5.0.5", default: !0, summary: "Open MPI 5.0.5 with Slurm PMI2/PMIx launcher support", prefix: "/opt/spack/openmpi-5.0", prependPath: ["/opt/spack/openmpi-5.0/bin"], prependLdLibraryPath: ["/opt/spack/openmpi-5.0/lib"], setenv: { MPI_HOME: "/opt/spack/openmpi-5.0" }, executables: [{ name: "mpirun", script: `#!/bin/bash
if [ "$1" = "--version" ] || [ "$1" = "-V" ]; then
  echo "mpirun (Open MPI) 5.0.5"
  exit 0
fi
shift 0
echo "mpirun (sandbox): use srun inside Slurm allocations ($*)"
` }] }], initialProcesses: [{ pid: 1042, user: "cadet", cpu: 0.1, memoryMiB: 14, command: "-bash" }, { pid: 1188, user: "root", cpu: 0.2, memoryMiB: 32, command: " munged" }] }, D = "/usr/local/bin:/usr/bin:/bin";
function K(h) {
  return typeof h.get == "function";
}
function A(h) {
  const t = K(h) ? h.get("LOADEDMODULES") : h.LOADEDMODULES;
  return t ? t.split(":").map((s) => s.trim()).filter(Boolean) : [];
}
function N(h) {
  return `'${h.replace(/'/g, "'\\''")}'`;
}
const X = `# Lmod shell initialization (/etc/profile.d/lmod.sh)
module() {
  case "\${1:-avail}" in
    load|add|unload|rm|del|swap|switch|purge|reset)
      local __lmod_eval_script
      __lmod_eval_script="$(__lmod_eval "$@")" || return $?
      eval "$__lmod_eval_script"
      ;;
    *)
      __lmod_eval "$@"
      ;;
  esac
}

ml() {
  if [ "$#" -eq 0 ]; then
    __lmod_eval list
    return $?
  fi
  case "$1" in
    avail|av|spider|list|show|display|help|-h|--help|load|add|unload|rm|del|swap|switch|purge|reset)
      module "$@"
      ;;
    *)
      local __lmod_eval_script
      __lmod_eval_script="$(__lmod_eval ml "$@")" || return $?
      eval "$__lmod_eval_script"
      ;;
  esac
}

logout() {
  exit "\${1:-0}"
}
`;
function G(h) {
  const t = ["-- -*- lua -*-", `-- Modulefile for ${h.id}`, `help([[${h.summary}]])`, `whatis("Name: ${h.family}")`, `whatis("Version: ${h.version}")`, `family("${h.family}")`];
  for (const s of h.prependPath ?? []) t.push(`prepend_path("PATH", "${s}")`);
  for (const s of h.prependLdLibraryPath ?? []) t.push(`prepend_path("LD_LIBRARY_PATH", "${s}")`);
  for (const [s, r] of Object.entries(h.setenv ?? {})) t.push(`setenv("${s}", "${r}")`);
  return `${t.join(`
`)}
`;
}
async function Y(h, t) {
  await h.mkdir("/etc/profile.d", { recursive: !0 }), await h.writeFile("/etc/profile.d/lmod.sh", X);
  for (const s of t.modules) {
    const r = `/etc/modulefiles/${s.id}.lua`, e = r.lastIndexOf("/");
    await h.mkdir(r.slice(0, e), { recursive: !0 }), await h.writeFile(r, G(s)), await h.mkdir(`${s.prefix}/bin`, { recursive: !0 });
    for (const m of s.executables ?? []) {
      const n = `${s.prefix}/bin/${m.name}`;
      await h.writeFile(n, m.script), await h.chmod(n, 493);
    }
  }
}
function B(h, t) {
  const s = h.modules.find((e) => e.id === t);
  if (s) return s;
  const r = h.modules.filter((e) => e.id.split("/")[0] === t || e.family === t);
  if (r.length) return r.find((e) => e.default) ?? r.at(-1);
}
function H(h, t, s, r) {
  const e = B(h, r);
  if (!e) return { ok: !1, stderr: `Lmod has detected the following error: The following module(s) are unknown: "${r}"
Try "module avail" to view available modules.
` };
  const m = t.findIndex((n) => {
    const g = h.modules.find((l) => l.id === n);
    return g && g.family === e.family && g.id !== e.id;
  });
  if (m >= 0) {
    const n = t[m];
    t[m] = e.id, s.push(`Lmod is automatically replacing "${n}" with "${e.id}".`);
  } else t.includes(e.id) || t.push(e.id);
  return { ok: !0 };
}
function _(h, t, s) {
  const r = A(t).map((o) => h.modules.find((a) => a.id === o)).filter((o) => !!o), e = s.map((o) => h.modules.find((a) => a.id === o)).filter((o) => !!o), m = new Set(h.modules.flatMap((o) => o.prependPath ?? [])), n = new Set(h.modules.flatMap((o) => o.prependLdLibraryPath ?? [])), g = (t.get("PATH") || D).split(":").filter((o) => o && !m.has(o)), l = [...e.flatMap((o) => o.prependPath ?? []), ...g].join(":") || D, i = (t.get("LD_LIBRARY_PATH") || "").split(":").filter((o) => o && !n.has(o)), c = [...e.flatMap((o) => o.prependLdLibraryPath ?? []), ...i].filter(Boolean).join(":"), d = [`export PATH=${N(l)}`];
  c ? d.push(`export LD_LIBRARY_PATH=${N(c)}`) : d.push("unset LD_LIBRARY_PATH");
  const b = /* @__PURE__ */ new Set();
  for (const o of r) for (const a of Object.keys(o.setenv ?? {})) b.add(a);
  const v = /* @__PURE__ */ new Map();
  for (const o of e) for (const [a, f] of Object.entries(o.setenv ?? {})) b.delete(a), v.set(a, f);
  for (const o of b) d.push(`unset ${o}`);
  for (const [o, a] of v) d.push(`export ${o}=${N(a)}`);
  return e.length ? (d.push(`export LOADEDMODULES=${N(e.map((o) => o.id).join(":"))}`), d.push(`export _LMFILES_=${N(e.map((o) => `/etc/modulefiles/${o.id}.lua`).join(":"))}`)) : (d.push("unset LOADEDMODULES"), d.push("unset _LMFILES_")), `${d.join(`
`)}
`;
}
function z(h, t) {
  return x("__lmod_eval", async (s, r) => {
    const e = s[0] ?? "avail", m = s.slice(1), n = A(r.env);
    if (e === "--help" || e === "-h" || e === "help") return { stdout: ["Modules based on Lua: Lmod (HPC4 Sandbox)", "Usage:", "  module avail [pattern]       List available software modules", "  module list                  List currently loaded modules", "  module load <name> [...]     Activate module(s) in current shell", "  module unload <name> [...]   Remove module(s) from current shell", "  module swap <old> <new>      Replace one module version with another", "  module purge                 Unload all modules", "  module show <name>           Display environment changes for a module", "  module spider [pattern]      Search module descriptions", '  ml [subcommand | [-]name...] Shorthand: "ml" lists, "ml av" searches, "ml foo -bar" loads/unloads', ""].join(`
`), stderr: "", exitCode: 0 };
    if (e === "avail" || e === "av") {
      const g = m[0]?.toLowerCase(), l = h.modules.filter((i) => !g || i.id.toLowerCase().includes(g) || i.summary.toLowerCase().includes(g));
      return l.length ? { stdout: ["------------------------- /etc/modulefiles -------------------------", ...l.map((i) => {
        const c = [i.default ? "D" : "", n.includes(i.id) ? "L" : ""].filter(Boolean).join(","), d = c ? ` (${c})` : "";
        return `   ${(i.id + d).padEnd(22)} ${i.summary}`;
      }), "", "  Where: D = Default module, L = Currently loaded", ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: "", stderr: `No modules matching "${m[0]}" found in /etc/modulefiles.
`, exitCode: 1 };
    }
    if (e === "spider") {
      const g = m[0]?.toLowerCase();
      return { stdout: ["----------------------------------------------------------------------------", "  Spack / Lmod Software Stack:", "----------------------------------------------------------------------------", ...h.modules.filter((l) => !g || l.id.toLowerCase().includes(g) || l.summary.toLowerCase().includes(g)).map((l) => `  ${l.id.padEnd(16)} : ${l.summary} (${l.prefix})`), ""].join(`
`), stderr: "", exitCode: 0 };
    }
    if (e === "list") return n.length ? { stdout: ["Currently Loaded Modules:", ...n.map((g, l) => `  ${l + 1}) ${g}`), ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: `No modules loaded
`, stderr: "", exitCode: 0 };
    if (e === "show" || e === "display") {
      const g = m[0];
      if (!g) return { stdout: "", stderr: `Lmod error: module show requires a module name.
`, exitCode: 1 };
      const l = B(h, g);
      return l ? { stdout: ["-------------------------------------------------------------------", `   /etc/modulefiles/${l.id}.lua:`, "-------------------------------------------------------------------", G(l).trimEnd(), ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: "", stderr: `Lmod has detected the following error: Unable to find module "${g}".
`, exitCode: 1 };
    }
    if (e === "purge" || e === "reset") return { stdout: _(h, r.env, []), stderr: "", exitCode: 0 };
    if (e === "unload" || e === "rm" || e === "del") {
      if (!m.length) return { stdout: "", stderr: `Lmod error: specify at least one module to unload.
`, exitCode: 1 };
      const g = n.filter((l) => !m.some((i) => l === i || l.startsWith(`${i}/`)));
      return { stdout: _(h, r.env, g), stderr: "", exitCode: 0 };
    }
    if (e === "swap" || e === "switch") {
      if (m.length < 2) return { stdout: "", stderr: `Usage: module swap <old-module> <new-module>
`, exitCode: 1 };
      const [g, l] = m, i = B(h, l);
      if (!i) return { stdout: "", stderr: `Lmod has detected the following error: The following module(s) are unknown: "${l}"
`, exitCode: 1 };
      const c = n.filter((d) => d !== g && !d.startsWith(`${g}/`) && d !== i.id);
      return c.push(i.id), { stdout: _(h, r.env, c), stderr: "", exitCode: 0 };
    }
    if (e === "load" || e === "add") {
      if (!m.length) return { stdout: "", stderr: `Lmod error: module load requires at least one module name.
`, exitCode: 1 };
      const g = [...n], l = [];
      for (const i of m) {
        const c = H(h, g, l, i);
        if (!c.ok) return { stdout: "", stderr: c.stderr, exitCode: 1 };
      }
      return { stdout: _(h, r.env, g), stderr: l.length ? `${l.join(`
`)}
` : "", exitCode: 0 };
    }
    if (e === "ml") {
      let g = [...n];
      const l = [];
      for (const i of m) {
        if (i === "-" || i.startsWith("--")) return { stdout: "", stderr: `Lmod error: unknown option "${i}". Try "ml --help".
`, exitCode: 1 };
        if (i.startsWith("-")) {
          const d = i.slice(1);
          g = g.filter((b) => b !== d && !b.startsWith(`${d}/`));
          continue;
        }
        const c = H(h, g, l, i);
        if (!c.ok) return { stdout: "", stderr: c.stderr, exitCode: 1 };
      }
      return { stdout: _(h, r.env, g), stderr: l.length ? `${l.join(`
`)}
` : "", exitCode: 0 };
    }
    return { stdout: "", stderr: `Lmod error: unknown subcommand "${e}". Try "module --help".
`, exitCode: 1 };
  });
}
function F(h) {
  const t = /^(\d+)\s*([kmgKMG]?)[bB]?$/.exec(h.trim());
  if (!t) return null;
  const s = Number.parseInt(t[1], 10), r = (t[2] || "M").toUpperCase();
  return r === "K" ? Math.max(1, Math.round(s / 1024)) : r === "G" ? s * 1024 : s;
}
function W(h) {
  const t = h.split(":");
  if (t[0] !== "gpu") return null;
  const s = t.at(-1);
  if (s === "gpu") return 1;
  const r = Number.parseInt(s, 10);
  return Number.isFinite(r) && r >= 0 ? r : null;
}
function k(h, t) {
  const s = [];
  for (let r = 0; r < h.length; r++) {
    const e = h[r], m = () => h[++r];
    if (e === "--") {
      s.push(...h.slice(r + 1));
      break;
    }
    if (e === "-p" || e === "--partition") {
      const n = m();
      if (!n) return { rest: s, error: `${e} requires a partition name` };
      t.partition = n;
    } else if (e.startsWith("--partition=")) t.partition = e.slice(12);
    else if (e === "-N" || e === "--nodes") {
      const n = Number.parseInt(m() ?? "", 10);
      if (!Number.isFinite(n) || n < 1) return { rest: s, error: "invalid --nodes count" };
      t.nodes = n;
    } else if (e.startsWith("--nodes=")) {
      const n = Number.parseInt(e.slice(8), 10);
      if (!Number.isFinite(n) || n < 1) return { rest: s, error: "invalid --nodes count" };
      t.nodes = n;
    } else if (e === "-c" || e === "--cpus-per-task") {
      const n = Number.parseInt(m() ?? "", 10);
      if (!Number.isFinite(n) || n < 1) return { rest: s, error: "invalid --cpus-per-task count" };
      t.cpusPerTask = n;
    } else if (e.startsWith("--cpus-per-task=")) {
      const n = Number.parseInt(e.slice(16), 10);
      if (!Number.isFinite(n) || n < 1) return { rest: s, error: "invalid --cpus-per-task count" };
      t.cpusPerTask = n;
    } else if (e === "-G" || e === "--gpus" || e === "--gpus-per-node") {
      const n = Number.parseInt(m() ?? "", 10);
      if (!Number.isFinite(n) || n < 0) return { rest: s, error: `invalid ${e} count` };
      t.gpusPerNode = n;
    } else if (e.startsWith("--gpus-per-node=")) {
      const n = Number.parseInt(e.slice(16), 10);
      if (!Number.isFinite(n) || n < 0) return { rest: s, error: "invalid --gpus-per-node count" };
      t.gpusPerNode = n;
    } else if (e.startsWith("--gpus=")) {
      const n = Number.parseInt(e.slice(7), 10);
      if (!Number.isFinite(n) || n < 0) return { rest: s, error: "invalid --gpus count" };
      t.gpusPerNode = n;
    } else if (e.startsWith("--gres=")) {
      const n = W(e.slice(7));
      if (n === null) return { rest: s, error: `unsupported --gres specification "${e}"` };
      t.gpusPerNode = n;
    } else if (e === "--gres") {
      const n = W(m() ?? "");
      if (n === null) return { rest: s, error: "unsupported --gres specification" };
      t.gpusPerNode = n;
    } else if (e === "--mem") {
      const n = F(m() ?? "");
      if (n === null) return { rest: s, error: "invalid --mem specification" };
      t.memoryMiB = n;
    } else if (e.startsWith("--mem=")) {
      const n = F(e.slice(6));
      if (n === null) return { rest: s, error: "invalid --mem specification" };
      t.memoryMiB = n;
    } else if (e === "-t" || e === "--time") {
      const n = m();
      if (!n) return { rest: s, error: "--time requires a value" };
      t.timeLimit = n;
    } else if (e.startsWith("--time=")) t.timeLimit = e.slice(7);
    else if (e === "-J" || e === "--job-name") {
      const n = m();
      if (!n) return { rest: s, error: "--job-name requires a value" };
      t.jobName = n;
    } else if (e.startsWith("--job-name=")) t.jobName = e.slice(11);
    else if (e === "-o" || e === "--output") {
      const n = m();
      if (!n) return { rest: s, error: "--output requires a path" };
      t.outputPattern = n;
    } else if (e.startsWith("--output=")) t.outputPattern = e.slice(9);
    else if (e === "-e" || e === "--error") {
      const n = m();
      if (!n) return { rest: s, error: "--error requires a path" };
      t.errorPattern = n;
    } else if (e.startsWith("--error=")) t.errorPattern = e.slice(8);
    else if (e === "-D" || e === "--chdir") {
      const n = m();
      if (!n) return { rest: s, error: "--chdir requires a directory" };
      t.chdir = n;
    } else if (e.startsWith("--chdir=")) t.chdir = e.slice(8);
    else if (e.startsWith("--export=")) t.exportAll = e.slice(9).toUpperCase() === "ALL";
    else {
      if (e.startsWith("-") && s.length === 0) return { rest: s, error: `unrecognized option "${e}"` };
      s.push(...h.slice(r));
      break;
    }
  }
  return { rest: s };
}
function Z(h) {
  return (h.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) ?? []).map((t) => t.replace(/^['"]|['"]$/g, ""));
}
function Q(h) {
  const t = h.split(/\r?\n/), s = !!t[0]?.startsWith("#!"), r = [];
  for (let e = 0; e < t.length; e++) {
    const m = t[e].trim();
    if (!(e === 0 && m.startsWith("#!")) && m) {
      if (m.startsWith("#SBATCH")) {
        const n = m.slice(7).trim();
        n && r.push(Z(n));
        continue;
      }
      if (!m.startsWith("#")) break;
    }
  }
  return { directives: r, hasShebang: s };
}
function T(h, t, s, r) {
  const e = h.replace(/%j/g, String(r.jobId)).replace(/%x/g, r.jobName).replace(/%N/g, r.node).replace(/%u/g, r.user);
  return s.resolvePath(t, e);
}
function U(h) {
  const t = h.lastIndexOf("/");
  return t >= 0 ? h.slice(t + 1) : h;
}
function O(h) {
  const t = h.lastIndexOf("/");
  return t <= 0 ? "/" : h.slice(0, t);
}
class tt {
  jobs = [];
  nextJobId;
  inFlight = /* @__PURE__ */ new Set();
  timers = /* @__PURE__ */ new Set();
  cancelledIds = /* @__PURE__ */ new Set();
  opts;
  constructor(t) {
    this.opts = t, this.nextJobId = t.firstJobId ?? 1405015;
  }
  defaultPartition() {
    return this.opts.profile.partitions.find((t) => t.default) ?? this.opts.profile.partitions[0];
  }
  resolveAllocation(t, s, r, e, m) {
    const n = this.opts.profile.partitions.find((b) => b.name === t);
    if (!n) return { error: `invalid partition specified: ${t} (available: ${this.opts.profile.partitions.map((b) => b.name).join(", ")})` };
    if (s > n.nodes.length) return { error: `Requested node count (${s}) exceeds partition "${n.name}" capacity (${n.nodes.length})` };
    const g = n.nodes.map((b) => this.opts.profile.nodes.find((v) => v.name === b)).filter((b) => !!b), l = g.find((b) => b.state !== "down") ?? g[0];
    if (!l) return { error: `No nodes available in partition "${n.name}"` };
    const i = l.sockets * l.coresPerSocket;
    if (r > i) return { error: `Requested --cpus-per-task=${r} exceeds ${l.name} capacity (${i} CPUs)` };
    const c = l.gpu?.count ?? 0;
    if (e > c) return { error: `Requested --gpus-per-node=${e} unavailable in partition "${n.name}" (${l.name} has ${c} GPUs)` };
    const d = m ?? Math.min(16384, l.memoryMiB);
    return d > l.memoryMiB ? { error: `Requested --mem=${d}M exceeds ${l.name} memory (${l.memoryMiB}M)` } : { partition: n, node: l, memMiB: d };
  }
  waitDelay(t) {
    return t <= 0 ? Promise.resolve() : new Promise((s) => {
      const r = setTimeout(() => {
        this.timers.delete(r), s();
      }, t);
      this.timers.add(r);
    });
  }
  async flushJobs() {
    for (; this.inFlight.size > 0; ) await Promise.all([...this.inFlight]);
  }
  reset() {
    for (const t of this.timers) clearTimeout(t);
    this.timers.clear(), this.cancelledIds.clear(), this.jobs.length = 0;
  }
  finishInteractiveJob(t, s = 0) {
    const r = this.jobs.find((e) => e.id === t);
    !r || r.state !== "R" && r.state !== "PD" || (r.exitCode = s, r.elapsedSeconds = Math.max(1, Math.round((Date.now() - r.submittedAtMs) / 1e3)), r.state = s === 0 ? "CD" : "F", r.reason = s === 0 ? "None" : "NonZeroExitCode", this.opts.onStateChange?.());
  }
  scheduleJobExecution(t, s, r, e, m) {
    const n = (async () => {
      const g = this.opts.pendingDelayMs ?? 350, l = this.opts.runDelayMs ?? 550;
      if (await this.waitDelay(g), this.cancelledIds.has(t.id)) return;
      t.state = "R", t.reason = "None", this.opts.onStateChange?.();
      const i = Array.from({ length: t.gpusPerNode }, (f, p) => String(p)).join(","), c = { HOME: this.opts.profile.homeDir, USER: this.opts.profile.user, LOGNAME: this.opts.profile.user, SHELL: "/bin/bash", PATH: D, HOSTNAME: t.nodelist, PWD: t.workDir, SCRATCH: this.opts.profile.scratchDir, SLURM_CLUSTER_NAME: this.opts.profile.id, SLURM_JOB_ID: String(t.id), SLURM_JOBID: String(t.id), SLURM_JOB_NAME: t.name, SLURM_JOB_PARTITION: t.partition, SLURM_JOB_NODELIST: t.nodelist, SLURM_NODELIST: t.nodelist, SLURM_NNODES: String(t.nodes), SLURM_CPUS_PER_TASK: String(t.cpusPerTask), SLURM_MEM_PER_NODE: String(t.memoryMiB), SLURM_SUBMIT_DIR: t.workDir, SLURM_GPUS_ON_NODE: String(t.gpusPerNode), CUDA_VISIBLE_DEVICES: i };
      if (m) {
        for (const [f, p] of e.entries()) f !== "?" && !(f in c) && (c[f] = p);
        e.has("PATH") && (c.PATH = e.get("PATH"));
      }
      const d = O(t.stdoutPath), b = O(t.stderrPath), v = await this.opts.fs.exists(d), o = await this.opts.fs.exists(b);
      if (!v || !o) {
        const f = v ? b : d;
        t.state = "F", t.exitCode = 1, t.elapsedSeconds = 1, t.reason = `MissingOutputDir(${f})`, this.opts.onStateChange?.();
        return;
      }
      if (await this.waitDelay(l), this.cancelledIds.has(t.id)) return;
      const a = await this.opts.executeOnCompute({ scriptBody: s, scriptArgs: r, cwd: t.workDir, env: c });
      this.cancelledIds.has(t.id) || (t.stdoutPath === t.stderrPath ? await this.opts.fs.writeFile(t.stdoutPath, `${a.stdout}${a.stderr}`) : (await this.opts.fs.writeFile(t.stdoutPath, a.stdout), await this.opts.fs.writeFile(t.stderrPath, a.stderr)), t.exitCode = a.exitCode, t.elapsedSeconds = Math.max(1, Math.round((g + l) / 1e3) || 2), t.loadedModulesAtFinish = A(a.env), t.state = a.exitCode === 0 ? "CD" : "F", t.reason = a.exitCode === 0 ? "None" : "NonZeroExitCode", this.opts.onStateChange?.());
    })();
    this.inFlight.add(n), n.finally(() => {
      this.inFlight.delete(n);
    });
  }
  createCommands() {
    const t = x("sinfo", async (l) => (this.opts.onCommandInspect?.("sinfo"), l.includes("-N") || l.includes("-l") ? { stdout: ["NODELIST   NODES PARTITION       STATE CPUS    MEMORY GRES", ...this.opts.profile.nodes.filter((i) => i.role === "compute").map((i) => {
      const c = i.sockets * i.coresPerSocket, d = i.gpu ? `gpu:${i.gpu.model.includes("4090") ? "4090d" : "a30"}:${i.gpu.count}` : "(null)";
      return `${i.name.padEnd(10)} ${"1".padStart(5)} ${(i.partition ?? "-").padEnd(15)} ${(i.state ?? "idle").padEnd(5)} ${String(c).padStart(4)} ${String(i.memoryMiB).padStart(9)} ${d}`;
    }), ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: ["PARTITION  AVAIL  TIMELIMIT  NODES  STATE NODELIST", ...this.opts.profile.partitions.map((i) => {
      const c = i.default ? `${i.name}*` : i.name, d = Math.floor(i.maxTimeMinutes / 60), b = d >= 24 ? `${Math.floor(d / 24)}-${String(d % 24).padStart(2, "0")}:00:00` : `${String(d).padStart(2, "0")}:00:00`, v = i.nodes.length > 1 ? `${i.nodes[0].replace(/\d+$/, "")}[${i.nodes.map((o) => /\d+$/.exec(o)?.[0] ?? o).join(",")}]` : i.nodes[0];
      return `${c.padEnd(10)} ${"up".padEnd(6)} ${b.padStart(9)}  ${String(i.nodes.length).padStart(5)}   idle ${v}`;
    }), ""].join(`
`), stderr: "", exitCode: 0 })), s = x("squeue", async (l) => (this.opts.onCommandInspect?.("squeue"), l.includes("--help") || l.includes("-h") ? { stdout: `Usage: squeue [-u user] [-j jobid]
Shows queued (PD) and running (R) jobs. Use "sacct" for completed jobs.
`, stderr: "", exitCode: 0 } : { stdout: ["             JOBID PARTITION     NAME     USER ST       TIME  NODES NODELIST(REASON)", ...this.jobs.filter((i) => i.state === "PD" || i.state === "R").map((i) => {
      const c = i.state === "PD" ? "0:00" : `0:${String(Math.max(1, i.elapsedSeconds)).padStart(2, "0")}`, d = i.state === "PD" ? `(${i.reason})` : i.nodelist;
      return `${String(i.id).padStart(18)} ${i.partition.padStart(9)} ${i.name.slice(0, 8).padStart(8)} ${i.user.padStart(8)} ${i.state.padStart(2)} ${c.padStart(10)} ${String(i.nodes).padStart(6)} ${d}`;
    }), ""].join(`
`), stderr: "", exitCode: 0 })), r = x("sacct", async () => {
      this.opts.onCommandInspect?.("sacct");
      const l = { PD: "PENDING", R: "RUNNING", CD: "COMPLETED", F: "FAILED", CA: "CANCELLED" };
      return { stdout: ["JobID           JobName  Partition  AllocGPUS      State ExitCode", "------------ ---------- ---------- ---------- ---------- --------", ...this.jobs.map((i) => `${String(i.id).padEnd(12)} ${i.name.slice(0, 10).padEnd(10)} ${i.partition.padEnd(10)} ${String(i.gpusPerNode * i.nodes).padStart(10)} ${l[i.state].padEnd(10)} ${`${i.exitCode}:0`.padStart(8)}`), ""].join(`
`), stderr: "", exitCode: 0 };
    }), e = x("scancel", async (l) => {
      if (!l.length) return { stdout: "", stderr: `scancel: error: Specify a job ID or -u <user>
`, exitCode: 1 };
      if (l.includes("-u") || l.includes("--me")) {
        for (const i of this.jobs) (i.state === "PD" || i.state === "R") && (this.cancelledIds.add(i.id), i.state = "CA", i.reason = "CancelledByUser", this.opts.onCancelInteractiveJob?.(i.id));
        return this.opts.onStateChange?.(), { stdout: "", stderr: "", exitCode: 0 };
      }
      for (const i of l) {
        const c = Number.parseInt(i, 10), d = this.jobs.find((b) => b.id === c);
        if (!d) return { stdout: "", stderr: `scancel: error: Kill job error on job id ${i}: Invalid job id specified
`, exitCode: 1 };
        (d.state === "PD" || d.state === "R") && (this.cancelledIds.add(d.id), d.state = "CA", d.reason = "CancelledByUser", this.opts.onCancelInteractiveJob?.(d.id));
      }
      return this.opts.onStateChange?.(), { stdout: "", stderr: "", exitCode: 0 };
    }), m = x("scontrol", async (l) => {
      if (this.opts.onCommandInspect?.("scontrol"), l[0] === "show" && l[1] === "job") {
        const i = l[2] ? Number.parseInt(l[2], 10) : void 0, c = i !== void 0 ? this.jobs.filter((d) => d.id === i) : this.jobs;
        return c.length ? { stdout: `${c.map((d) => [`JobId=${d.id} JobName=${d.name}`, `   UserId=${d.user}(1000) JobState=${d.state} Reason=${d.reason}`, `   Partition=${d.partition} NodeList=${d.nodelist}`, `   NumNodes=${d.nodes} NumCPUs=${d.cpusPerTask} TresPerNode=${d.gpusPerNode > 0 ? `gres:gpu:${d.gpusPerNode}` : "cpu"}`, `   WorkDir=${d.workDir}`, `   Command=${d.scriptPath}`, `   StdOut=${d.stdoutPath}`, `   StdErr=${d.stderrPath}`, `   ExitCode=${d.exitCode}:0`].join(`
`)).join(`

`)}
`, stderr: "", exitCode: 0 } : { stdout: "", stderr: `slurm_load_jobs error: Invalid job id specified
`, exitCode: 1 };
      }
      if (l[0] === "show" && l[1] === "node") {
        const i = l[2], c = i ? this.opts.profile.nodes.filter((d) => d.name === i) : this.opts.profile.nodes;
        return c.length ? { stdout: `${c.map((d) => [`NodeName=${d.name} Arch=x86_64 CoresPerSocket=${d.coresPerSocket} Sockets=${d.sockets}`, `   RealMemory=${d.memoryMiB} State=${(d.state ?? "idle").toUpperCase()}`, `   Partitions=${d.partition ?? "(login-only)"} Gres=${d.gpu ? `gpu:${d.gpu.count}(${d.gpu.model})` : "(null)"}`].join(`
`)).join(`

`)}
`, stderr: "", exitCode: 0 } : { stdout: "", stderr: `Node ${i} not found
`, exitCode: 1 };
      }
      return { stdout: `Usage: scontrol show job [jobid] | scontrol show node [nodename]
`, stderr: "", exitCode: 0 };
    }), n = x("sbatch", async (l, i) => {
      if (!l.length || l.includes("--help") || l.includes("-h")) return { stdout: ["Usage: sbatch [options] <script.sh> [script-args...]", "Common options:", "  -p, --partition=<name>       Target partition (default: gpu-a30)", "  --gpus-per-node=<count>      GPUs requested per node", "  -c, --cpus-per-task=<count>  CPUs per task (default: 1)", "  --mem=<MB|GB>                Memory limit (e.g. 16G)", "  -t, --time=<HH:MM:SS>        Walltime limit", "  -J, --job-name=<name>        Job label in queue", "  -o, --output=<path>          Stdout file (%j = jobid, %x = name)", "  -e, --error=<path>           Stderr file (defaults to --output)", ""].join(`
`), stderr: "", exitCode: l.length ? 0 : 1 };
      const c = k(l, { nodes: 1, cpusPerTask: 1, gpusPerNode: 0, timeLimit: "00:15:00", exportAll: !1 });
      if (c.error) return { stdout: "", stderr: `sbatch: error: ${c.error}
`, exitCode: 1 };
      const d = c.rest[0], b = c.rest.slice(1);
      if (!d) return { stdout: "", stderr: `sbatch: error: No batch script specified
`, exitCode: 1 };
      const v = this.opts.fs.resolvePath(i.cwd, d);
      if (!await this.opts.fs.exists(v)) return { stdout: "", stderr: `sbatch: error: Unable to open file ${d}: No such file or directory
`, exitCode: 1 };
      const o = await this.opts.fs.readFile(v), { directives: a, hasShebang: f } = Q(o);
      if (!f) return { stdout: "", stderr: `sbatch: error: This does not look like a batch script. The first line must start with #! followed by the path to an interpreter (e.g. #!/bin/bash).
`, exitCode: 1 };
      const p = { nodes: 1, cpusPerTask: 1, gpusPerNode: 0, timeLimit: "00:15:00", exportAll: !1 };
      for (const J of a) {
        const R = k(J, p);
        if (R.error) return { stdout: "", stderr: `sbatch: error: in #SBATCH directive: ${R.error}
`, exitCode: 1 };
      }
      k(l, p);
      const u = p.partition ?? this.defaultPartition().name, S = this.resolveAllocation(u, p.nodes, p.cpusPerTask, p.gpusPerNode, p.memoryMiB);
      if ("error" in S) return { stdout: "", stderr: `sbatch: error: Batch job submission failed: ${S.error}
`, exitCode: 1 };
      const C = p.chdir ? this.opts.fs.resolvePath(i.cwd, p.chdir) : i.cwd, w = p.outputPattern ? O(T(p.outputPattern, C, this.opts.fs, { jobId: this.nextJobId, jobName: p.jobName ?? U(v), node: S.node.name, user: this.opts.profile.user })) : C, y = this.nextJobId++, P = p.jobName ?? U(v), M = { jobId: y, jobName: P, node: S.node.name, user: this.opts.profile.user }, I = T(p.outputPattern ?? "slurm-%j.out", C, this.opts.fs, M), $ = p.errorPattern ? T(p.errorPattern, C, this.opts.fs, M) : I, E = { id: y, name: P, user: this.opts.profile.user, partition: S.partition.name, nodes: p.nodes, cpusPerTask: p.cpusPerTask, gpusPerNode: p.gpusPerNode, memoryMiB: S.memMiB, timeLimit: p.timeLimit, scriptPath: v, workDir: C, stdoutPath: I, stderrPath: $, submittedAtMs: Date.now(), state: "PD", reason: "Priority", nodelist: S.node.name, exitCode: 0, elapsedSeconds: 0 };
      this.jobs.push(E), this.opts.onStateChange?.(), this.scheduleJobExecution(E, o, b, i.env, p.exportAll);
      const V = await this.opts.fs.exists(w) ? "" : `sbatch: warning: Output directory "${w}" does not exist yet — create it with "mkdir -p ${w}" or the job will fail to write logs.
`;
      return { stdout: `Submitted batch job ${y}
`, stderr: V, exitCode: 0 };
    }), g = x("srun", async (l, i) => {
      if (this.opts.onCommandInspect?.("srun"), !l.length || l.includes("--help") || l.includes("-h")) return { stdout: ["Usage: srun [options] <command> [args...]", "Examples:", "  srun --partition=gpu-a30 --gpus-per-node=1 nvidia-smi", "  srun --partition=gpu-a30 --gpus-per-node=1 --pty /bin/bash", ""].join(`
`), stderr: "", exitCode: l.length ? 0 : 1 };
      const c = { nodes: 1, cpusPerTask: 1, gpusPerNode: 0, timeLimit: "00:30:00", exportAll: !0 }, d = l.includes("--pty"), b = l.filter(($) => $ !== "--pty"), v = k(b, c);
      if (v.error) return { stdout: "", stderr: `srun: error: ${v.error}
`, exitCode: 1 };
      if (!v.rest.length) return { stdout: "", stderr: `srun: error: Missing command to execute on compute node
`, exitCode: 1 };
      const o = c.partition ?? this.defaultPartition().name, a = this.resolveAllocation(o, c.nodes, c.cpusPerTask, c.gpusPerNode, c.memoryMiB);
      if ("error" in a) return { stdout: "", stderr: `srun: error: Unable to allocate resources: ${a.error}
`, exitCode: 1 };
      const f = Array.from({ length: c.gpusPerNode }, ($, E) => String(E)).join(","), p = c.chdir ? this.opts.fs.resolvePath(i.cwd, c.chdir) : i.cwd, u = {};
      if (c.exportAll) for (const [$, E] of i.env.entries()) $ !== "?" && (u[$] = E);
      else u.HOME = this.opts.profile.homeDir, u.USER = this.opts.profile.user, u.LOGNAME = this.opts.profile.user, u.SHELL = "/bin/bash", u.PATH = D, u.SCRATCH = this.opts.profile.scratchDir;
      u.HOSTNAME = a.node.name, u.PWD = p, u.SLURM_CLUSTER_NAME = this.opts.profile.id, u.SLURM_JOB_PARTITION = a.partition.name, u.SLURM_JOB_NODELIST = a.node.name, u.SLURM_NODELIST = a.node.name, u.SLURM_NNODES = String(c.nodes), u.SLURM_CPUS_PER_TASK = String(c.cpusPerTask), u.SLURM_GPUS_ON_NODE = String(c.gpusPerNode), u.CUDA_VISIBLE_DEVICES = f;
      const S = U(v.rest[0]), C = /* @__PURE__ */ new Set(["bash", "sh", "zsh"]), w = v.rest.slice(1).every(($) => $ === "-i" || $ === "-l" || $ === "--login");
      if (d && C.has(S) && w && this.opts.onEnterInteractiveShell) {
        const $ = this.nextJobId++;
        u.SLURM_JOB_ID = String($), u.SLURM_JOBID = String($);
        const E = { id: $, name: c.jobName ?? "interactive", user: this.opts.profile.user, partition: a.partition.name, nodes: c.nodes, cpusPerTask: c.cpusPerTask, gpusPerNode: c.gpusPerNode, memoryMiB: a.memMiB, timeLimit: c.timeLimit, scriptPath: v.rest.join(" "), workDir: p, stdoutPath: "(interactive pty)", stderrPath: "(interactive pty)", submittedAtMs: Date.now(), state: "R", reason: "None", nodelist: a.node.name, exitCode: 0, elapsedSeconds: 1 };
        return this.jobs.push(E), this.opts.onEnterInteractiveShell({ job: E, cwd: p, env: u }), this.opts.onStateChange?.(), { stdout: [`srun: job ${$} queued and waiting for resources`, `srun: job ${$} has been allocated resources (${a.node.name}, ${c.gpusPerNode} GPU${c.gpusPerNode === 1 ? "" : "s"})`, ""].join(`
`), stderr: "", exitCode: 0 };
      }
      const y = this.nextJobId++;
      u.SLURM_JOB_ID = String(y), u.SLURM_JOBID = String(y);
      const P = { id: y, name: c.jobName ?? S, user: this.opts.profile.user, partition: a.partition.name, nodes: c.nodes, cpusPerTask: c.cpusPerTask, gpusPerNode: c.gpusPerNode, memoryMiB: a.memMiB, timeLimit: c.timeLimit, scriptPath: v.rest.join(" "), workDir: p, stdoutPath: "(srun)", stderrPath: "(srun)", submittedAtMs: Date.now(), state: "R", reason: "None", nodelist: a.node.name, exitCode: 0, elapsedSeconds: 1 };
      this.jobs.push(P), this.opts.onStateChange?.();
      const M = v.rest.map(($) => `'${$.replace(/'/g, "'\\''")}'`).join(" "), I = await this.opts.executeOnCompute({ scriptBody: M, scriptArgs: [], cwd: p, env: u });
      return P.exitCode = I.exitCode, P.loadedModulesAtFinish = A(I.env), P.state = I.exitCode === 0 ? "CD" : "F", P.reason = I.exitCode === 0 ? "None" : "NonZeroExitCode", this.opts.onStateChange?.(), { stdout: I.stdout, stderr: I.stderr, exitCode: I.exitCode };
    });
    return [t, s, r, e, m, n, g];
  }
}
function L(h, t) {
  return h.nodes.find((s) => s.name === t) ?? h.nodes.find((s) => s.name === h.loginHost) ?? h.nodes[0];
}
const j = { sinfo: ["sinfo — View Slurm partitions and compute-node availability.", "  sinfo                  Show partitions, state, time limits, and nodelist", "  sinfo -N -l            List individual nodes with CPU, memory, and GPU GRES"].join(`
`), sbatch: ["sbatch — Submit a batch script to Slurm for compute-node execution.", "  sbatch job.sh                              Submit script using its #SBATCH headers", "  sbatch --partition=gpu-a30 --gpus-per-node=1 job.sh   Override resources on CLI"].join(`
`), squeue: ["squeue — Inspect queued (PD) and running (R) Slurm jobs.", "  squeue                 List active jobs in queue", "  squeue -u $USER        Show only your submitted jobs"].join(`
`), scancel: ["scancel — Cancel a queued or running Slurm job.", "  scancel 1405015        Cancel job by JobID", "  scancel -u $USER       Cancel all of your active jobs"].join(`
`), sacct: ["sacct — View accounting history and exit codes of submitted jobs.", "  sacct                  Show JobID, JobName, Partition, State, and ExitCode"].join(`
`), srun: ["srun — Launch a command or interactive shell inside a Slurm compute allocation.", "  srun --partition=gpu-a30 --gpus-per-node=1 nvidia-smi", '  srun --partition=gpu-a30 --gpus-per-node=1 --pty /bin/bash   (interactive node shell; type "exit" to leave)'].join(`
`), module: ["module (Lmod) — Modify current shell environment to activate Spack software.", "  module avail           List available toolkits in /etc/modulefiles", "  module load cuda/12.8  Prepend CUDA 12.8 bin/lib paths to current shell", "  module list            Show currently loaded modules", "  module purge           Unload all active modules"].join(`
`), ml: ["ml (Lmod shorthand) — Fast front-end for module list, subcommands, and load/unload.", "  ml                     List currently loaded modules", '  ml av                  List available toolkits (same as "module avail")', "  ml cuda/12.8           Load cuda/12.8 into current shell", '  ml -cuda/12.8          Unload cuda/12.8 ("ml -cuda/12.8 cuda/11.8" swaps in one command)'].join(`
`), "nvidia-smi": ["nvidia-smi — Display NVIDIA GPU device status and memory usage.", "  Note: login01 has no GPUs attached. Run via sbatch or srun on gpu-a30 / gpu-4090d."].join(`
`), nano: ["nano — Beginner-friendly terminal file editor.", "  nano job.sh            Open job.sh in the terminal buffer (Ctrl+O / Ctrl+S save, Ctrl+X exit)"].join(`
`), vim: ["vim — Modal terminal file editor (Normal, Insert, and :command modes).", '  vim job.sh             Press "i" to insert, "Esc" for Normal mode, ":wq" to save & quit, ":q!" to discard'].join(`
`), ssh: ["ssh — Connect to a node (compute nodes require an active Slurm job via pam_slurm_adopt).", "  ssh gpu01              Attach to gpu01 if you hold a running (R) Slurm allocation there"].join(`
`) };
function et(h, t) {
  const s = x("hostname", async (a, f) => ({ stdout: `${f.env.get("HOSTNAME") || h.loginHost}
`, stderr: "", exitCode: 0 })), r = x("lscpu", async (a, f) => {
    t.onHardwareInspect?.("lscpu");
    const p = f.env.get("HOSTNAME") || h.loginHost, u = L(h, p), S = u.sockets * u.coresPerSocket, C = [];
    for (let y = 0; y < u.sockets; y++) {
      const P = y * u.coresPerSocket, M = P + u.coresPerSocket - 1;
      C.push(`NUMA node${y} CPU(s):       ${P}-${M}`);
    }
    const w = u.caches ? [`L1d cache:               ${u.caches.l1d}`, `L1i cache:               ${u.caches.l1i}`, `L2 cache:                ${u.caches.l2}`, `L3 cache:                ${u.caches.l3}`] : [];
    return { stdout: ["Architecture:            x86_64", "CPU op-mode(s):          32-bit, 64-bit", `CPU(s):                  ${S}`, "Thread(s) per core:      1", `Core(s) per socket:      ${u.coresPerSocket}`, `Socket(s):               ${u.sockets}`, `NUMA node(s):            ${u.sockets}`, `Model name:              ${u.cpuModel}`, ...w, ...C, `Host role:               ${u.role === "login" ? "shared login node (no heavy compute)" : `compute node (${u.partition})`}`, ""].join(`
`), stderr: "", exitCode: 0 };
  }), e = x("free", async (a, f) => {
    t.onHardwareInspect?.("free");
    const p = a.includes("-h") || a.includes("--human"), u = f.env.get("HOSTNAME") || h.loginHost, S = L(h, u).memoryMiB, C = Math.round(S * 0.08), w = S - C, y = (P) => p ? `${Math.round(P / 1024)}Gi` : String(P);
    return { stdout: ["               total        used        free      shared  buff/cache   available", `Mem:       ${y(S).padStart(9)}   ${y(C).padStart(9)}   ${y(w).padStart(9)}   ${y(64).padStart(9)}   ${y(1024).padStart(9)}   ${y(w).padStart(9)}`, ""].join(`
`), stderr: "", exitCode: 0 };
  }), m = x("nvidia-smi", async (a, f) => {
    t.onHardwareInspect?.("nvidia-smi");
    const p = f.env.get("HOSTNAME") || h.loginHost, u = L(h, p);
    if (!u.gpu) return { stdout: "", stderr: ["NVIDIA-SMI has failed because it couldn't communicate with the NVIDIA driver.", `Hint: ${p} is a ${u.role} node with 0 GPUs. Submit GPU work to gpu-a30 or gpu-4090d via sbatch or srun.`, ""].join(`
`), exitCode: 9 };
    const S = f.env.get("CUDA_VISIBLE_DEVICES"), C = S !== void 0 && S !== "" ? S.split(",").map((w) => Number.parseInt(w.trim(), 10)).filter(Number.isFinite) : [];
    return C.length ? a.includes("-L") || a.includes("--list-gpus") ? { stdout: `${C.map((w, y) => `GPU ${y}: ${u.gpu.model} (UUID: GPU-${p}-0${w})`).join(`
`)}
`, stderr: "", exitCode: 0 } : { stdout: ["+-----------------------------------------------------------------------------------------+", "| NVIDIA-SMI 570.86.15              Driver Version: 570.86.15      CUDA Version: 12.8     |", "|-----------------------------------------+------------------------+----------------------+", "| GPU  Name                 Persistence-M | Bus-Id          Disp.A | Volatile Uncorr. ECC |", "| Fan  Temp   Perf          Pwr:Usage/Cap |           Memory-Usage | GPU-Util  Compute M. |", "|=========================================+========================+======================|", ...C.map((w, y) => [`|   ${String(y).padStart(1)}  ${u.gpu.model.padEnd(26)} On  |   00000000:${String(17 + y).padStart(2, "0")}:00.0 Off |                    0 |`, `| N/A   38C    P0              34W / 165W |       0MiB / ${String(u.gpu.memoryMiB).padStart(5)}MiB |      0%      Default |`, "+-----------------------------------------+------------------------+----------------------+"].join(`
`)), ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: "", stderr: `No GPU devices allocated to this job on ${p} (CUDA_VISIBLE_DEVICES is empty). Request --gpus-per-node=1 or more.
`, exitCode: 6 };
  }), n = x("ps", async () => (t.onProcessSeen?.(t.processes.map((a) => a.pid)), { stdout: ["USER         PID  %CPU   MEM COMMAND", ...t.processes.map((a) => `${a.user.padEnd(10)} ${String(a.pid).padStart(5)} ${a.cpu.toFixed(1).padStart(5)} ${String(a.memoryMiB).padStart(5)}M ${a.command}`), ""].join(`
`), stderr: "", exitCode: 0 })), g = x("kill", async (a) => {
    const f = a.filter((p) => !p.startsWith("-"));
    if (!f.length) return { stdout: "", stderr: `kill: usage: kill [-9] <pid>
`, exitCode: 1 };
    for (const p of f) {
      const u = Number.parseInt(p, 10), S = t.processes.findIndex((C) => C.pid === u);
      if (S < 0) return { stdout: "", stderr: `bash: kill: (${p}) - No such process
`, exitCode: 1 };
      if (t.processes[S].user === "root") return { stdout: "", stderr: `bash: kill: (${u}) - Operation not permitted
`, exitCode: 1 };
      t.processes.splice(S, 1), t.onProcessKilled?.(u);
    }
    return { stdout: "", stderr: "", exitCode: 0 };
  }), l = x("tldr", async (a) => {
    const f = a[0];
    if (!f) return { stdout: `Available quick references: ${Object.keys(j).join(", ")}
Usage: tldr <command>
`, stderr: "", exitCode: 0 };
    const p = j[f];
    return p ? { stdout: `${p}
`, stderr: "", exitCode: 0 } : { stdout: "", stderr: `No tldr entry for "${f}". Try "${f} --help" or one of: ${Object.keys(j).join(", ")}
`, exitCode: 1 };
  }), i = x("__hpc_vec_bench", async (a, f) => {
    let p = "12.8", u = 1024;
    for (let I = 0; I < a.length; I++) {
      const $ = a[I];
      if ($ === "--cuda-release" && a[I + 1]) p = a[++I];
      else if (($ === "--n" || $ === "-n") && a[I + 1]) u = Number.parseInt(a[++I], 10);
      else if ($.startsWith("--n=")) u = Number.parseInt($.slice(4), 10);
      else if ($ === "--help" || $ === "-h") return { stdout: ["vec_bench — Simulated CUDA triad vector-bandwidth benchmark", "Usage: vec_bench --n <elements>", 'Output: CSV line "n,host,gpu,cuda,bandwidth_gbps"', "Requires an allocated GPU node (sbatch / srun with --gpus-per-node >= 1).", ""].join(`
`), stderr: "", exitCode: 0 };
    }
    const S = f.env.get("HOSTNAME") || h.loginHost, C = L(h, S);
    if (C.role === "login" || !C.gpu) return { stdout: "", stderr: `vec_bench: FATAL: cannot initialize CUDA device on ${S} (${C.role} node has no GPUs). Submit via sbatch to gpu-a30!
`, exitCode: 2 };
    if (!(f.env.get("CUDA_VISIBLE_DEVICES") ?? "").trim()) return { stdout: "", stderr: `vec_bench: FATAL: CUDA_VISIBLE_DEVICES is unset on ${S}. Did you request --gpus-per-node=1 in #SBATCH?
`, exitCode: 3 };
    if (!Number.isFinite(u) || u <= 0) return { stdout: "", stderr: `vec_bench: invalid --n value (expected positive integer).
`, exitCode: 1 };
    const w = C.gpu.model.includes("4090") ? 915 : 842, y = u / (u + 2048), P = (w * (0.22 + 0.78 * y)).toFixed(1), M = C.gpu.model.replace(/\s+/g, "_");
    return { stdout: `${u},${S},${M},cuda-${p},${P}
`, stderr: "", exitCode: 0 };
  }), c = (a, f) => x(a, async (p, u) => {
    if (p.includes("--help") || p.includes("-h")) return { stdout: `${j[f]}
`, stderr: "", exitCode: 0 };
    const S = p.find((w) => !w.startsWith("-") && !w.startsWith("+"));
    if (!S) return { stdout: "", stderr: `${a}: missing file operand (example: ${a} job.sh)
`, exitCode: 1 };
    if (!t.onOpenEditor) return { stdout: "", stderr: `${a}: interactive terminal editor requires an attached UI session.
`, exitCode: 1 };
    const C = await t.onOpenEditor(f, S, u.cwd);
    return C.ok ? { stdout: "", stderr: "", exitCode: 0 } : { stdout: "", stderr: `${a}: ${C.message}
`, exitCode: 1 };
  }), d = c("nano", "nano"), b = c("vim", "vim"), v = c("vi", "vim"), o = x("ssh", async (a, f) => {
    const p = a.filter((C) => !C.startsWith("-"))[0];
    if (!p || a.includes("--help")) return { stdout: `Usage: ssh [user@]<hostname>
Compute nodes only accept SSH when you hold an active Slurm allocation (pam_slurm_adopt).
`, stderr: "", exitCode: p ? 0 : 255 };
    const u = p.includes("@") ? p.split("@").at(-1) : p;
    if (!t.onAttachSshNode) return { stdout: "", stderr: `ssh: Could not resolve hostname ${u}
`, exitCode: 255 };
    const S = await t.onAttachSshNode(u, f.cwd, f.env);
    return S.ok ? { stdout: S.message ? `${S.message}
` : "", stderr: "", exitCode: 0 } : { stdout: "", stderr: `${S.message}
`, exitCode: S.exitCode ?? 255 };
  });
  return [s, r, e, m, n, g, l, i, d, b, v, o];
}
const st = "source /etc/profile.d/lmod.sh; (exit ${__HPC_PREV_EXIT:-0})", it = 18e4;
function ot(h) {
  return `'${h.replace(/'/g, "'\\''")}'`;
}
const rt = { "/home/cadet/README.txt": ["HPC4 Cluster Playground (Simulated · Offline)", "=============================================", "", "You are on login01. Try exploring the simulated cluster:", "  sinfo                                  # View partitions (gpu-a30, gpu-4090d, cpu)", "  lscpu                                  # Check sockets, NUMA nodes, and L1d/L2/L3 caches", "  module avail                           # Inspect pre-installed Spack modules", "  sbatch examples/gpu_probe.sbatch       # Submit a batch job to gpu-a30", "  srun -p gpu-a30 -G 1 --pty /bin/bash   # Open an interactive shell on gpu01!", "  vim examples/gpu_probe.sbatch          # Edit any file with vim or nano", ""].join(`
`), "/home/cadet/examples/gpu_probe.sbatch": ["#!/bin/bash", "#SBATCH --job-name=gpu-probe", "#SBATCH --partition=gpu-a30", "#SBATCH --gpus-per-node=1", "#SBATCH --cpus-per-task=4", "#SBATCH --output=/scratch/cadet/probe-%j.out", "", "module load cuda/12.8", 'echo "Running on $(hostname) with GPUs: $CUDA_VISIBLE_DEVICES"', "nvidia-smi -L", "vec_bench --n 4096", ""].join(`
`) }, nt = ["module", "ml", "sinfo", "sbatch", "squeue", "sacct", "scancel", "scontrol", "srun", "ssh", "nano", "vim", "vi", "nvidia-smi", "lscpu", "free", "hostname", "tldr", "ls", "cd", "pwd", "cat", "head", "tail", "grep", "awk", "sed", "sort", "uniq", "wc", "cut", "column", "diff", "mkdir", "cp", "mv", "rm", "chmod", "touch", "find", "which", "env", "export", "source", "bash", "ps", "kill", "exit", "clear"];
class at {
  profile;
  mission;
  extraSeedFiles;
  explicitInitialCwd;
  interactiveEditors;
  fs;
  bash;
  slurm;
  frames = [];
  activeEditorState = null;
  customCommands;
  slurmDelaysMs;
  storagePrefix;
  listeners = /* @__PURE__ */ new Set();
  history = [];
  commandLog = [];
  processes = [];
  readyPromise;
  markTurnStart;
  didTurnSurvive;
  consumeFrameTransitions;
  constructor(t = {}) {
    this.profile = t.profile ?? q, this.mission = t.mission, this.extraSeedFiles = t.seedFiles ?? {}, this.explicitInitialCwd = t.initialCwd, this.customCommands = t.customCommands ?? [], this.slurmDelaysMs = t.slurmDelaysMs ?? {}, this.storagePrefix = t.storageKeyPrefix ?? null, this.interactiveEditors = t.interactiveEditors ?? !0, this.readyPromise = this.initialize(!0);
  }
  async ready() {
    await this.readyPromise;
  }
  subscribe(t) {
    return this.listeners.add(t), () => {
      this.listeners.delete(t);
    };
  }
  notify() {
    for (const t of this.listeners) t();
  }
  get topFrame() {
    return this.frames[this.frames.length - 1];
  }
  formatDisplayPath(t) {
    const s = this.topFrame.env.HOME || this.profile.homeDir;
    return t === s ? "~" : t.startsWith(`${s}/`) ? `~${t.slice(s.length)}` : t;
  }
  readDraftStorage() {
    if (!this.storagePrefix || !this.mission || typeof localStorage > "u") return null;
    try {
      return localStorage.getItem(`${this.storagePrefix}:draft:${this.mission.id}`);
    } catch {
      return null;
    }
  }
  writeDraftStorage(t) {
    if (!(!this.storagePrefix || !this.mission || typeof localStorage > "u")) try {
      const s = `${this.storagePrefix}:draft:${this.mission.id}`;
      t === this.mission.editableFile.initialContent ? localStorage.removeItem(s) : localStorage.setItem(s, t);
    } catch {
    }
  }
  readPlaygroundStorage() {
    if (!this.storagePrefix || this.mission || typeof localStorage > "u") return null;
    try {
      const t = localStorage.getItem(`${this.storagePrefix}:playground-files`);
      if (!t) return null;
      const s = JSON.parse(t);
      if (!s || typeof s != "object" || Array.isArray(s)) return null;
      const r = {};
      for (const [e, m] of Object.entries(s)) e.startsWith(`${this.profile.homeDir}/`) && typeof m == "string" && (r[e] = m);
      return r;
    } catch {
      return null;
    }
  }
  clearPlaygroundStorage() {
    if (!(!this.storagePrefix || typeof localStorage > "u")) try {
      localStorage.removeItem(`${this.storagePrefix}:playground-files`);
    } catch {
    }
  }
  async persistPlaygroundStorage() {
    if (!(!this.storagePrefix || this.mission || typeof localStorage > "u")) try {
      const t = await this.listTree(this.profile.homeDir, 64), s = {};
      let r = 0;
      for (const e of t) {
        if (e.kind !== "file") continue;
        const m = await this.fs.readFile(e.path);
        if (r += m.length, r > it) break;
        s[e.path] = m;
      }
      localStorage.setItem(`${this.storagePrefix}:playground-files`, JSON.stringify(s));
    } catch {
    }
  }
  async writeSeedMap(t) {
    for (const [s, r] of Object.entries(t)) {
      const e = s.lastIndexOf("/");
      e > 0 && await this.fs.mkdir(s.slice(0, e), { recursive: !0 });
      const m = typeof r == "string" ? r : r.content;
      await this.fs.writeFile(s, m), typeof r == "object" && r.mode !== void 0 && await this.fs.chmod(s, r.mode);
    }
  }
  async initialize(t) {
    const { Bash: s, InMemoryFs: r } = await import("./bash-runtime.js");
    if (this.slurm?.reset(), this.activeEditorState = null, this.fs = new r(), this.processes = (this.profile.initialProcesses ?? []).map((o) => ({ ...o })), await this.fs.mkdir(this.profile.homeDir, { recursive: !0 }), await this.fs.mkdir(this.profile.scratchDir, { recursive: !0 }), await this.fs.mkdir("/tmp", { recursive: !0 }), await Y(this.fs, this.profile), await this.fs.writeFile(`${this.profile.homeDir}/.bashrc`, ["# ~/.bashrc — sourced for interactive login shells on login01", "export EDITOR=nano", `export SCRATCH=${this.profile.scratchDir}`, ""].join(`
`)), this.mission) {
      await this.writeSeedMap(this.mission.seedFiles), await this.writeSeedMap(this.extraSeedFiles);
      const o = this.mission.editableFile.path, a = o.slice(0, o.lastIndexOf("/"));
      a && await this.fs.mkdir(a, { recursive: !0 });
      const f = t ? this.readDraftStorage() : null;
      await this.fs.writeFile(o, f ?? this.mission.editableFile.initialContent);
    } else if (await this.writeSeedMap(rt), await this.writeSeedMap(this.extraSeedFiles), t) {
      const o = this.readPlaygroundStorage();
      o && await this.writeSeedMap(o);
    }
    let e = null;
    const m = /* @__PURE__ */ new Set();
    this.slurm = new tt({ profile: this.profile, fs: this.fs, pendingDelayMs: this.slurmDelaysMs.pending, runDelayMs: this.slurmDelaysMs.run, executeOnCompute: async ({ scriptBody: o, scriptArgs: a, cwd: f, env: p }) => {
      const u = `source /etc/profile.d/lmod.sh
${a.length ? `set -- ${a.map(ot).join(" ")}` : "set --"}
${o}`;
      return this.bash.exec(u, { cwd: f, env: p, replaceEnv: !0, rawScript: !0 });
    }, onEnterInteractiveShell: ({ job: o, cwd: a, env: f }) => {
      e = { cwd: a, env: f, lastExitCode: 0, jobId: o.id, origin: "srun", partition: o.partition, gpusPerNode: o.gpusPerNode };
    }, onCancelInteractiveJob: (o) => {
      m.add(o), this.frames.some((a) => a.jobId === o) && (this.frames = this.frames.filter((a, f) => f === 0 || a.jobId !== o));
    }, onStateChange: () => {
      this.notify();
    } });
    const n = z(this.profile), g = et(this.profile, { processes: this.processes, onOpenEditor: async (o, a, f) => {
      if (!this.interactiveEditors) return { ok: !1, message: "interactive editors are disabled in this session" };
      const p = a.replace(/^~(?=\/|$)/, this.profile.homeDir), u = this.fs.resolvePath(f, p), S = u.lastIndexOf("/"), C = S <= 0 ? "/" : u.slice(0, S);
      if (!await this.fs.exists(C)) return { ok: !1, message: `cannot open "${a}": parent directory "${C}" does not exist` };
      if (await this.fs.exists(u)) {
        if ((await this.fs.stat(u)).isDirectory) return { ok: !1, message: `"${a}" is a directory` };
        const w = await this.fs.readFile(u);
        this.activeEditorState = { kind: o, path: u, displayPath: this.formatDisplayPath(u), initialContent: w, isNewFile: !1 };
      } else this.activeEditorState = { kind: o, path: u, displayPath: this.formatDisplayPath(u), initialContent: "", isNewFile: !0 };
      return { ok: !0 };
    }, onAttachSshNode: async (o, a, f) => {
      const p = this.profile.nodes.find((y) => y.name === o);
      if (!p) return { ok: !1, exitCode: 255, message: `ssh: Could not resolve hostname ${o}: Name or service not known` };
      const u = f.get("HOSTNAME") || this.profile.loginHost;
      if (o === u) return { ok: !0, message: `Already connected to ${o}.` };
      if (p.role === "login") {
        const y = { HOME: this.profile.homeDir, USER: this.profile.user, LOGNAME: this.profile.user, SHELL: "/bin/bash", TERM: "xterm-256color", HOSTNAME: p.name, SCRATCH: this.profile.scratchDir, PATH: D, PWD: a };
        return e = { cwd: a, env: y, lastExitCode: 0, origin: "ssh" }, { ok: !0, message: `Connected to ${p.name}. Type "exit" to return.` };
      }
      const S = this.slurm.jobs.find((y) => y.state === "R" && y.nodelist === o);
      if (!S) return { ok: !1, exitCode: 255, message: [`Access denied by pam_slurm_adopt: user ${this.profile.user} has no active jobs on node ${o}.`, `Hint: Allocate resources first with "srun --partition=${p.partition ?? "gpu-a30"} --gpus-per-node=${p.gpu ? 1 : 0} --pty /bin/bash" or "sbatch".`].join(`
`) };
      const C = Array.from({ length: S.gpusPerNode }, (y, P) => String(P)).join(","), w = { HOME: this.profile.homeDir, USER: this.profile.user, LOGNAME: this.profile.user, SHELL: "/bin/bash", TERM: "xterm-256color", HOSTNAME: o, SCRATCH: this.profile.scratchDir, PATH: D, PWD: a, SLURM_JOB_ID: String(S.id), SLURM_JOBID: String(S.id), SLURM_JOB_PARTITION: S.partition, SLURM_JOB_NODELIST: o, SLURM_GPUS_ON_NODE: String(S.gpusPerNode), CUDA_VISIBLE_DEVICES: C };
      return e = { cwd: a, env: w, lastExitCode: 0, jobId: S.id, origin: "ssh", partition: S.partition, gpusPerNode: S.gpusPerNode }, { ok: !0, message: `Attached to ${o} via Slurm job ${S.id} (pam_slurm_adopt). Type "exit" to detach.` };
    } }), l = this.slurm.createCommands(), i = this.explicitInitialCwd ?? this.mission?.initialCwd ?? this.profile.homeDir;
    await this.fs.mkdir(i, { recursive: !0 });
    const c = { HOME: this.profile.homeDir, USER: this.profile.user, LOGNAME: this.profile.user, SHELL: "/bin/bash", TERM: "xterm-256color", HOSTNAME: this.profile.loginHost, SCRATCH: this.profile.scratchDir, PATH: D, PWD: i };
    this.frames = [{ cwd: i, env: c, lastExitCode: 0, origin: "login" }];
    let d = !1;
    this.markTurnStart = () => {
      d = !1;
    }, this.didTurnSurvive = () => d;
    const b = x("__hpc_turn_done", async (o) => {
      d = !0;
      const a = Number.parseInt(o[0] ?? "0", 10);
      return { stdout: "", stderr: "", exitCode: Number.isFinite(a) ? a : 0 };
    });
    this.consumeFrameTransitions = () => {
      const o = e;
      e = null;
      const a = [...m];
      return m.clear(), { pushed: o, cancelled: a };
    };
    const v = this.customCommands.map((o) => x(o.name, (a, f) => o.execute(a, { cwd: f.cwd, env: f.env, stdin: String(f.stdin) })));
    this.bash = new s({ fs: this.fs, cwd: i, env: c, customCommands: [n, ...g, ...l, b, ...v] });
  }
  get cwd() {
    return this.topFrame.cwd;
  }
  get host() {
    return this.topFrame.env.HOSTNAME || this.profile.loginHost;
  }
  get env() {
    return this.topFrame.env;
  }
  get jobs() {
    return this.slurm.jobs;
  }
  get loadedModules() {
    return A(this.topFrame.env);
  }
  get editor() {
    return this.activeEditorState;
  }
  get shellStack() {
    return this.frames.map((t, s) => ({ depth: s, host: t.env.HOSTNAME || this.profile.loginHost, cwd: t.cwd, jobId: t.jobId, partition: t.partition, gpusPerNode: t.gpusPerNode }));
  }
  get prompt() {
    const t = this.formatDisplayPath(this.topFrame.cwd), s = this.host;
    return `${this.topFrame.env.USER || this.profile.user}@${s}:${t}$ `;
  }
  async exitInteractiveShell(t = 0) {
    if (await this.ready(), this.frames.length <= 1) return { command: "exit", stdout: "", stderr: `logout: primary ${this.profile.loginHost} session stays open (use Reset to start fresh).
`, exitCode: 0, cwd: this.cwd, host: this.host, env: { ...this.env } };
    const s = this.frames.pop();
    let r = `exit
`;
    return s.origin === "srun" && s.jobId !== void 0 ? this.frames.some((e) => e.jobId === s.jobId) || (this.slurm.finishInteractiveJob(s.jobId, t), r += `srun: Relinquishing job allocation ${s.jobId}
`) : s.origin === "ssh" && (r += `Connection to ${s.env.HOSTNAME || "remote"} closed.
`), this.topFrame.lastExitCode = t, this.notify(), { command: "exit", stdout: r, stderr: "", exitCode: t, cwd: this.cwd, host: this.host, env: { ...this.env } };
  }
  async openEditor(t, s) {
    await this.ready();
    const r = s.replace(/^~(?=\/|$)/, this.profile.homeDir), e = this.fs.resolvePath(this.cwd, r), m = await this.fs.exists(e), n = m ? await this.fs.readFile(e) : "", g = { kind: t, path: e, displayPath: this.formatDisplayPath(e), initialContent: n, isNewFile: !m };
    return this.activeEditorState = g, this.notify(), g;
  }
  async saveEditor(t) {
    if (await this.ready(), !this.activeEditorState) return;
    const s = this.activeEditorState.path;
    await this.writeFile(s, t), this.activeEditorState = { ...this.activeEditorState, initialContent: t, isNewFile: !1 }, this.notify();
  }
  closeEditor() {
    this.activeEditorState && (this.activeEditorState = null, this.notify());
  }
  async run(t) {
    await this.ready();
    const s = t.trim();
    if (!s) return { command: t, stdout: "", stderr: "", exitCode: this.topFrame.lastExitCode, cwd: this.cwd, host: this.host, env: { ...this.env } };
    this.history.push(s);
    const r = this.topFrame, e = r.env.HOSTNAME || this.profile.loginHost, m = r.cwd, n = /^(?:exit|logout)(?:\s+(\d+))?$/.exec(s);
    if (n) {
      const u = n[1] ? Number.parseInt(n[1], 10) : 0, S = await this.exitInteractiveShell(u);
      return this.commandLog.push({ command: s, host: e, cwd: m, exitCode: S.exitCode }), S;
    }
    const g = this.activeEditorState;
    this.markTurnStart();
    const l = { ...r.env, PWD: r.cwd, __HPC_PREV_EXIT: String(r.lastExitCode), BASH_HISTORY: JSON.stringify(this.history) }, i = `${st}
${t}
__hpc_turn_done "$?"`, c = await this.bash.exec(i, { cwd: r.cwd, env: l, replaceEnv: !0, rawScript: !0 }), d = {};
    for (const [u, S] of Object.entries(c.env)) u === "?" || u === "__HPC_PREV_EXIT" || u === "BASH_HISTORY" || (d[u] = S);
    d.HOSTNAME || (d.HOSTNAME = e), d.HOME || (d.HOME = this.profile.homeDir), d.USER || (d.USER = this.profile.user), d.PATH || (d.PATH = D), r.cwd = d.PWD || r.cwd, r.env = d, r.lastExitCode = c.exitCode;
    const { pushed: b, cancelled: v } = this.consumeFrameTransitions();
    b && this.frames.push(b);
    let o = c.stdout, a = "";
    r.jobId !== void 0 && v.includes(r.jobId) && (a = `srun: Job step aborted: allocation ${r.jobId} cancelled.
`);
    const f = /^bash: (?:syntax error:|line \d+:|execution limit|security violation)/m.test(c.stderr) || c.exitCode === 124 || c.exitCode === 126;
    if (!this.didTurnSurvive() && !f && !b) if (this.frames.length > 1) {
      const u = await this.exitInteractiveShell(c.exitCode);
      o = `${o}${u.stdout}`;
    } else a = `${a}logout: primary ${this.profile.loginHost} session stays open (use Reset to start fresh).
`;
    if (this.commandLog.push({ command: s, host: e, cwd: m, exitCode: c.exitCode }), this.mission) {
      const u = await this.readFile(this.mission.editableFile.path);
      u !== null && this.writeDraftStorage(u);
    } else await this.persistPlaygroundStorage();
    const p = this.activeEditorState && this.activeEditorState !== g ? this.activeEditorState : void 0;
    return this.notify(), { command: t, stdout: o, stderr: `${c.stderr}${a}`, exitCode: c.exitCode, cwd: this.cwd, host: this.host, env: { ...this.env }, openedEditor: p };
  }
  async flushJobs() {
    await this.ready(), await this.slurm.flushJobs();
  }
  async resetMachine() {
    await this.ready();
    const t = this.mission ? await this.readFile(this.mission.editableFile.path) : null;
    this.history.length = 0, this.commandLog.length = 0, this.readyPromise = this.initialize(!this.mission), await this.readyPromise, this.mission && t !== null && await this.writeFile(this.mission.editableFile.path, t), this.notify();
  }
  async revertEditableFile() {
    await this.ready(), this.mission && (await this.writeFile(this.mission.editableFile.path, this.mission.editableFile.initialContent), this.writeDraftStorage(this.mission.editableFile.initialContent), this.notify());
  }
  async resetAll() {
    await this.ready(), this.mission && this.writeDraftStorage(this.mission.editableFile.initialContent), this.clearPlaygroundStorage(), this.history.length = 0, this.commandLog.length = 0, this.readyPromise = this.initialize(!1), await this.readyPromise, this.notify();
  }
  async fileExists(t) {
    await this.ready();
    const s = this.fs.resolvePath(this.cwd, t);
    return this.fs.exists(s);
  }
  async isDirectory(t) {
    await this.ready();
    const s = this.fs.resolvePath(this.cwd, t);
    try {
      return (await this.fs.stat(s)).isDirectory;
    } catch {
      return !1;
    }
  }
  async readFile(t) {
    await this.ready();
    const s = this.fs.resolvePath(this.cwd, t);
    try {
      return await this.fs.readFile(s);
    } catch {
      return null;
    }
  }
  async writeFile(t, s) {
    await this.ready();
    const r = this.fs.resolvePath(this.cwd, t), e = r.lastIndexOf("/");
    e > 0 && await this.fs.mkdir(r.slice(0, e), { recursive: !0 }), await this.fs.writeFile(r, s), this.mission && r === this.mission.editableFile.path ? this.writeDraftStorage(s) : this.mission || await this.persistPlaygroundStorage(), this.notify();
  }
  async listTree(t, s = 48) {
    await this.ready();
    const r = this.fs.resolvePath(this.cwd, t), e = [], m = async (n) => {
      if (e.length >= s) return;
      let g;
      try {
        g = [...await this.fs.readdir(n)].sort();
      } catch {
        return;
      }
      for (const l of g) {
        if (e.length >= s) return;
        if (l.startsWith(".")) continue;
        const i = n === "/" ? `/${l}` : `${n}/${l}`;
        try {
          const c = await this.fs.stat(i);
          c.isDirectory ? (e.push({ path: i, kind: "dir" }), await m(i)) : e.push({ path: i, kind: "file", sizeBytes: c.size });
        } catch {
        }
      }
    };
    return await m(r), e;
  }
  async complete(t, s = t.length) {
    await this.ready();
    const r = t.slice(0, s).split(/\s+/), e = r.at(-1) ?? "";
    if (r.length <= 1 && !e.includes("/")) return nt.filter((o) => o.startsWith(e)).sort();
    const m = r[0], n = r[1], g = ["avail", "list", "load", "unload", "swap", "purge", "show", "spider"], l = ["load", "add", "show", "display", "unload", "rm", "del", "swap", "switch", "avail", "av", "spider"], i = ["list", "purge", "reset", "help", "-h", "--help"];
    if (m === "module" && r.length === 2) return g.filter((o) => o.startsWith(e));
    if (m === "module" && l.includes(n ?? "")) return this.profile.modules.map((o) => o.id).filter((o) => o.startsWith(e));
    if (m === "ml" && r.length === 2) return e.startsWith("-") ? this.profile.modules.map((o) => `-${o.id}`).filter((o) => o.startsWith(e)) : [...g, ...this.profile.modules.map((o) => o.id)].filter((o) => o.startsWith(e));
    if (m === "ml" && r.length >= 3) return i.includes(n ?? "") ? [] : e.startsWith("-") && !l.includes(n ?? "") ? this.profile.modules.map((o) => `-${o.id}`).filter((o) => o.startsWith(e)) : this.profile.modules.map((o) => o.id).filter((o) => o.startsWith(e));
    if (m === "ssh" && r.length === 2) return this.profile.nodes.map((o) => o.name).filter((o) => o.startsWith(e));
    if (r.at(-2) === "-p" || r.at(-2) === "--partition") return this.profile.partitions.map((o) => o.name).filter((o) => o.startsWith(e));
    const c = e.lastIndexOf("/"), d = c >= 0 ? e.slice(0, c + 1) : "", b = c >= 0 ? e.slice(c + 1) : e, v = d ? this.fs.resolvePath(this.cwd, d.replace(/^~(?=\/|$)/, this.profile.homeDir)) : this.cwd;
    try {
      const o = await this.fs.readdir(v), a = [];
      for (const f of o.sort()) {
        if (!b && f.startsWith(".") || !f.startsWith(b)) continue;
        const p = v === "/" ? `/${f}` : `${v}/${f}`, u = await this.fs.stat(p);
        a.push(`${d}${f}${u.isDirectory ? "/" : ""}`);
      }
      return a;
    } catch {
      return [];
    }
  }
  inspectionSnapshot() {
    return { cwd: this.cwd, env: { ...this.env }, loadedModules: this.loadedModules, jobs: this.jobs.map((t) => ({ ...t })), commandHistory: [...this.history], commands: this.commandLog.map((t) => ({ ...t })), processes: this.processes.map((t) => ({ ...t })), fileExists: (t) => this.fileExists(t), isDirectory: (t) => this.isDirectory(t), readFile: (t) => this.readFile(t), listTree: (t) => this.listTree(t) };
  }
  async evaluateMission() {
    return await this.ready(), this.mission ? this.mission.evaluate(this.inspectionSnapshot()) : null;
  }
  async panels() {
    await this.ready();
    const t = await this.listTree(this.profile.homeDir, 24), s = await this.listTree(this.profile.scratchDir, 24), r = this.loadedModules, e = (this.env.PATH || D).split(":").filter(Boolean), m = this.frames.map((i) => {
      const c = i.env.HOSTNAME || this.profile.loginHost;
      return i.jobId ? `${c} (job ${i.jobId})` : c;
    }).join(" -> "), n = { kind: "table", id: "slurm-queue", title: "Slurm Jobs", subtitle: "Live sbatch & srun allocations (PD -> R -> CD / F)", columns: ["JobID", "Name", "Part", "Node", "GPUs", "State", "Exit"], rows: [...this.jobs].reverse().map((i) => ({ cells: [String(i.id), i.name, i.partition, i.nodelist, String(i.gpusPerNode * i.nodes), i.state, `${i.exitCode}:0`], tone: i.state === "CD" ? "good" : i.state === "F" || i.state === "CA" ? "bad" : "warn" })), emptyText: 'No Slurm jobs yet. Try "sbatch" or "srun -p gpu-a30 -G 1 --pty /bin/bash".' }, g = { kind: "fields", id: "shell-env", title: "Shell & Lmod State", subtitle: this.frames.length > 1 ? `Interactive compute allocation on ${this.host} (type "exit" to return to ${this.profile.loginHost})` : `Active shell on ${this.host} (sbatch jobs start a separate shell)`, fields: [{ key: "SESSION STACK", value: m, tone: this.frames.length > 1 ? "warn" : "neutral" }, { key: "HOST · CWD", value: `${this.host}:${this.cwd}`, tone: "neutral" }, { key: "LOADEDMODULES", value: r.length ? r.join(", ") : "(none loaded in active shell)", tone: r.length ? "good" : "neutral" }, { key: "CUDA_VISIBLE_DEVICES", value: this.env.CUDA_VISIBLE_DEVICES ? this.env.CUDA_VISIBLE_DEVICES : "(none on this shell)", tone: this.env.CUDA_VISIBLE_DEVICES ? "good" : "neutral" }, { key: "PATH", value: e.join(":"), sub: `${e.length} search directories`, tone: "neutral" }] }, l = { kind: "tree", id: "shared-fs", title: "Shared Storage (/home & /scratch)", subtitle: "Click any file to preview, or edit via nano / vim", entries: [{ path: this.profile.homeDir, kind: "dir" }, ...t, { path: this.profile.scratchDir, kind: "dir" }, ...s] };
    return [n, g, l];
  }
}
export {
  D as B,
  at as S,
  q as h,
  A as p
};
