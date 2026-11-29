function M(p, e) {
  return { name: p, trusted: !0, execute: e };
}
const Z = { id: "hpc4-sandbox", name: "HPC4 Teaching Sandbox (Simulated)", loginHost: "login01", user: "cadet", homeDir: "/home/cadet", scratchDir: "/scratch/cadet", mounts: [{ path: "/home/cadet", label: "/home/cadet", quotaSummary: "200 GB quota · backed up (14d)", retentionSummary: "Keep source code, configs, and sbatch scripts here." }, { path: "/scratch/cadet", label: "/scratch/cadet", quotaSummary: "500 GB quota · high-speed parallel FS", retentionSummary: "60-day inactivity purge, not backed up. Write job outputs & datasets here." }, { path: "/opt/spack", label: "/opt/spack", quotaSummary: "Read-only shared software stack", retentionSummary: "Pre-built compilers, MPI, and CUDA toolkits activated via Lmod." }], nodes: [{ name: "login01", role: "login", cpuModel: "Intel(R) Xeon(R) Gold 6448Y", sockets: 1, coresPerSocket: 16, memoryMiB: 65536, caches: { l1d: "48 KiB (per core)", l1i: "32 KiB (per core)", l2: "2 MiB (per core)", l3: "60 MiB (per socket)" }, state: "idle" }, { name: "gpu01", role: "compute", partition: "gpu-a30", cpuModel: "Intel(R) Xeon(R) Gold 6448Y", sockets: 2, coresPerSocket: 32, memoryMiB: 524288, caches: { l1d: "48 KiB (per core)", l1i: "32 KiB (per core)", l2: "2 MiB (per core)", l3: "60 MiB (per socket)" }, gpu: { model: "NVIDIA A30", memoryMiB: 24576, count: 4 }, state: "idle" }, { name: "gpu02", role: "compute", partition: "gpu-a30", cpuModel: "Intel(R) Xeon(R) Gold 6448Y", sockets: 2, coresPerSocket: 32, memoryMiB: 524288, caches: { l1d: "48 KiB (per core)", l1i: "32 KiB (per core)", l2: "2 MiB (per core)", l3: "60 MiB (per socket)" }, gpu: { model: "NVIDIA A30", memoryMiB: 24576, count: 4 }, state: "idle" }, { name: "gpu03", role: "compute", partition: "gpu-4090d", cpuModel: "AMD EPYC 9354 32-Core Processor", sockets: 2, coresPerSocket: 32, memoryMiB: 524288, caches: { l1d: "32 KiB (per core)", l1i: "32 KiB (per core)", l2: "1 MiB (per core)", l3: "256 MiB (per socket)" }, gpu: { model: "NVIDIA GeForce RTX 4090 D", memoryMiB: 24576, count: 4 }, state: "idle" }, { name: "cpu01", role: "compute", partition: "cpu", cpuModel: "Intel(R) Xeon(R) Gold 6448Y", sockets: 2, coresPerSocket: 32, memoryMiB: 262144, caches: { l1d: "48 KiB (per core)", l1i: "32 KiB (per core)", l2: "2 MiB (per core)", l3: "60 MiB (per socket)" }, state: "idle" }], partitions: [{ name: "gpu-a30", default: !0, maxTimeMinutes: 1440, nodes: ["gpu01", "gpu02"], summary: "4× NVIDIA A30 (24 GB HBM2) · 64 cores · 512 GiB DDR5" }, { name: "gpu-4090d", maxTimeMinutes: 720, nodes: ["gpu03"], summary: "4× NVIDIA RTX 4090 D (24 GB GDDR6X) · 64 cores · 512 GiB DDR5" }, { name: "cpu", maxTimeMinutes: 2880, nodes: ["cpu01"], summary: "CPU-only compute · 64 cores · 256 GiB DDR5 (0 GPUs)" }], modules: [{ id: "gcc/13.2", family: "compiler", version: "13.2.0", default: !0, summary: "GNU Compiler Collection 13.2.0 (C, C++, gfortran)", prefix: "/opt/spack/gcc-13.2", prependPath: ["/opt/spack/gcc-13.2/bin"], prependLdLibraryPath: ["/opt/spack/gcc-13.2/lib64"], setenv: { CC: "/opt/spack/gcc-13.2/bin/gcc", CXX: "/opt/spack/gcc-13.2/bin/g++", FC: "/opt/spack/gcc-13.2/bin/gfortran" }, executables: [{ name: "gcc", script: `#!/bin/bash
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
` }] }], initialProcesses: [{ pid: 1042, user: "cadet", cpu: 0.1, memoryMiB: 14, command: "-bash" }, { pid: 1188, user: "root", cpu: 0.2, memoryMiB: 32, command: " munged" }] }, N = "/usr/local/bin:/usr/bin:/bin";
function Q(p) {
  return typeof p.get == "function";
}
function L(p) {
  const e = Q(p) ? p.get("LOADEDMODULES") : p.LOADEDMODULES;
  return e ? e.split(":").map((s) => s.trim()).filter(Boolean) : [];
}
function k(p) {
  return `'${p.replace(/'/g, "'\\''")}'`;
}
const ee = `# Lmod shell initialization (/etc/profile.d/lmod.sh)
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
function z(p) {
  const e = ["-- -*- lua -*-", `-- Modulefile for ${p.id}`, `help([[${p.summary}]])`, `whatis("Name: ${p.family}")`, `whatis("Version: ${p.version}")`, `family("${p.family}")`];
  for (const s of p.prependPath ?? []) e.push(`prepend_path("PATH", "${s}")`);
  for (const s of p.prependLdLibraryPath ?? []) e.push(`prepend_path("LD_LIBRARY_PATH", "${s}")`);
  for (const [s, i] of Object.entries(p.setenv ?? {})) e.push(`setenv("${s}", "${i}")`);
  return `${e.join(`
`)}
`;
}
async function te(p, e) {
  await p.mkdir("/etc/profile.d", { recursive: !0 }), await p.writeFile("/etc/profile.d/lmod.sh", ee);
  for (const s of e.modules) {
    const i = `/etc/modulefiles/${s.id}.lua`, t = i.lastIndexOf("/");
    await p.mkdir(i.slice(0, t), { recursive: !0 }), await p.writeFile(i, z(s)), await p.mkdir(`${s.prefix}/bin`, { recursive: !0 });
    for (const h of s.executables ?? []) {
      const n = `${s.prefix}/bin/${h.name}`;
      await p.writeFile(n, h.script), await p.chmod(n, 493);
    }
  }
}
function J(p, e) {
  const s = p.modules.find((t) => t.id === e);
  if (s) return s;
  const i = p.modules.filter((t) => t.id.split("/")[0] === e || t.family === e);
  if (i.length) return i.find((t) => t.default) ?? i.at(-1);
}
function q(p, e, s, i) {
  const t = J(p, i);
  if (!t) return { ok: !1, stderr: `Lmod has detected the following error: The following module(s) are unknown: "${i}"
Try "module avail" to view available modules.
` };
  const h = e.findIndex((n) => {
    const g = p.modules.find((d) => d.id === n);
    return g && g.family === t.family && g.id !== t.id;
  });
  if (h >= 0) {
    const n = e[h];
    e[h] = t.id, s.push(`Lmod is automatically replacing "${n}" with "${t.id}".`);
  } else e.includes(t.id) || e.push(t.id);
  return { ok: !0 };
}
function A(p, e, s) {
  const i = L(e).map((o) => p.modules.find((a) => a.id === o)).filter((o) => !!o), t = s.map((o) => p.modules.find((a) => a.id === o)).filter((o) => !!o), h = new Set(p.modules.flatMap((o) => o.prependPath ?? [])), n = new Set(p.modules.flatMap((o) => o.prependLdLibraryPath ?? [])), g = (e.get("PATH") || N).split(":").filter((o) => o && !h.has(o)), d = [...t.flatMap((o) => o.prependPath ?? []), ...g].join(":") || N, r = (e.get("LD_LIBRARY_PATH") || "").split(":").filter((o) => o && !n.has(o)), u = [...t.flatMap((o) => o.prependLdLibraryPath ?? []), ...r].filter(Boolean).join(":"), l = [`export PATH=${k(d)}`];
  u ? l.push(`export LD_LIBRARY_PATH=${k(u)}`) : l.push("unset LD_LIBRARY_PATH");
  const y = /* @__PURE__ */ new Set();
  for (const o of i) for (const a of Object.keys(o.setenv ?? {})) y.add(a);
  const S = /* @__PURE__ */ new Map();
  for (const o of t) for (const [a, c] of Object.entries(o.setenv ?? {})) y.delete(a), S.set(a, c);
  for (const o of y) l.push(`unset ${o}`);
  for (const [o, a] of S) l.push(`export ${o}=${k(a)}`);
  return t.length ? (l.push(`export LOADEDMODULES=${k(t.map((o) => o.id).join(":"))}`), l.push(`export _LMFILES_=${k(t.map((o) => `/etc/modulefiles/${o.id}.lua`).join(":"))}`)) : (l.push("unset LOADEDMODULES"), l.push("unset _LMFILES_")), `${l.join(`
`)}
`;
}
function se(p, e) {
  return M("__lmod_eval", async (s, i) => {
    const t = s[0] ?? "avail", h = s.slice(1), n = L(i.env);
    if (t === "--help" || t === "-h" || t === "help") return { stdout: ["Modules based on Lua: Lmod (HPC4 Sandbox)", "Usage:", "  module avail [pattern]       List available software modules", "  module list                  List currently loaded modules", "  module load <name> [...]     Activate module(s) in current shell", "  module unload <name> [...]   Remove module(s) from current shell", "  module swap <old> <new>      Replace one module version with another", "  module purge                 Unload all modules", "  module show <name>           Display environment changes for a module", "  module spider [pattern]      Search module descriptions", '  ml [subcommand | [-]name...] Shorthand: "ml" lists, "ml av" searches, "ml foo -bar" loads/unloads', ""].join(`
`), stderr: "", exitCode: 0 };
    if (t === "avail" || t === "av") {
      const g = h[0]?.toLowerCase(), d = p.modules.filter((r) => !g || r.id.toLowerCase().includes(g) || r.summary.toLowerCase().includes(g));
      return d.length ? { stdout: ["------------------------- /etc/modulefiles -------------------------", ...d.map((r) => {
        const u = [r.default ? "D" : "", n.includes(r.id) ? "L" : ""].filter(Boolean).join(","), l = u ? ` (${u})` : "";
        return `   ${(r.id + l).padEnd(22)} ${r.summary}`;
      }), "", "  Where: D = Default module, L = Currently loaded", ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: "", stderr: `No modules matching "${h[0]}" found in /etc/modulefiles.
`, exitCode: 1 };
    }
    if (t === "spider") {
      const g = h[0]?.toLowerCase();
      return { stdout: ["----------------------------------------------------------------------------", "  Spack / Lmod Software Stack:", "----------------------------------------------------------------------------", ...p.modules.filter((d) => !g || d.id.toLowerCase().includes(g) || d.summary.toLowerCase().includes(g)).map((d) => `  ${d.id.padEnd(16)} : ${d.summary} (${d.prefix})`), ""].join(`
`), stderr: "", exitCode: 0 };
    }
    if (t === "list") return n.length ? { stdout: ["Currently Loaded Modules:", ...n.map((g, d) => `  ${d + 1}) ${g}`), ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: `No modules loaded
`, stderr: "", exitCode: 0 };
    if (t === "show" || t === "display") {
      const g = h[0];
      if (!g) return { stdout: "", stderr: `Lmod error: module show requires a module name.
`, exitCode: 1 };
      const d = J(p, g);
      return d ? { stdout: ["-------------------------------------------------------------------", `   /etc/modulefiles/${d.id}.lua:`, "-------------------------------------------------------------------", z(d).trimEnd(), ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: "", stderr: `Lmod has detected the following error: Unable to find module "${g}".
`, exitCode: 1 };
    }
    if (t === "purge" || t === "reset") return { stdout: A(p, i.env, []), stderr: "", exitCode: 0 };
    if (t === "unload" || t === "rm" || t === "del") {
      if (!h.length) return { stdout: "", stderr: `Lmod error: specify at least one module to unload.
`, exitCode: 1 };
      const g = n.filter((d) => !h.some((r) => d === r || d.startsWith(`${r}/`)));
      return { stdout: A(p, i.env, g), stderr: "", exitCode: 0 };
    }
    if (t === "swap" || t === "switch") {
      if (h.length < 2) return { stdout: "", stderr: `Usage: module swap <old-module> <new-module>
`, exitCode: 1 };
      const [g, d] = h, r = J(p, d);
      if (!r) return { stdout: "", stderr: `Lmod has detected the following error: The following module(s) are unknown: "${d}"
`, exitCode: 1 };
      const u = n.filter((l) => l !== g && !l.startsWith(`${g}/`) && l !== r.id);
      return u.push(r.id), { stdout: A(p, i.env, u), stderr: "", exitCode: 0 };
    }
    if (t === "load" || t === "add") {
      if (!h.length) return { stdout: "", stderr: `Lmod error: module load requires at least one module name.
`, exitCode: 1 };
      const g = [...n], d = [];
      for (const r of h) {
        const u = q(p, g, d, r);
        if (!u.ok) return { stdout: "", stderr: u.stderr, exitCode: 1 };
      }
      return { stdout: A(p, i.env, g), stderr: d.length ? `${d.join(`
`)}
` : "", exitCode: 0 };
    }
    if (t === "ml") {
      let g = [...n];
      const d = [];
      for (const r of h) {
        if (r === "-" || r.startsWith("--")) return { stdout: "", stderr: `Lmod error: unknown option "${r}". Try "ml --help".
`, exitCode: 1 };
        if (r.startsWith("-")) {
          const l = r.slice(1);
          g = g.filter((y) => y !== l && !y.startsWith(`${l}/`));
          continue;
        }
        const u = q(p, g, d, r);
        if (!u.ok) return { stdout: "", stderr: u.stderr, exitCode: 1 };
      }
      return { stdout: A(p, i.env, g), stderr: d.length ? `${d.join(`
`)}
` : "", exitCode: 0 };
    }
    return { stdout: "", stderr: `Lmod error: unknown subcommand "${t}". Try "module --help".
`, exitCode: 1 };
  });
}
function K(p) {
  const e = /^(\d+)\s*([kmgKMG]?)[bB]?$/.exec(p.trim());
  if (!e) return null;
  const s = Number.parseInt(e[1], 10), i = (e[2] || "M").toUpperCase();
  return i === "K" ? Math.max(1, Math.round(s / 1024)) : i === "G" ? s * 1024 : s;
}
function X(p) {
  const e = p.split(":");
  if (e[0] !== "gpu") return null;
  const s = e.at(-1);
  if (s === "gpu") return 1;
  const i = Number.parseInt(s, 10);
  return Number.isFinite(i) && i >= 0 ? i : null;
}
function T(p, e) {
  const s = [];
  for (let i = 0; i < p.length; i++) {
    const t = p[i], h = () => p[++i];
    if (t === "--") {
      s.push(...p.slice(i + 1));
      break;
    }
    if (t === "-p" || t === "--partition") {
      const n = h();
      if (!n) return { rest: s, error: `${t} requires a partition name` };
      e.partition = n;
    } else if (t.startsWith("--partition=")) e.partition = t.slice(12);
    else if (t === "-N" || t === "--nodes") {
      const n = Number.parseInt(h() ?? "", 10);
      if (!Number.isFinite(n) || n < 1) return { rest: s, error: "invalid --nodes count" };
      e.nodes = n;
    } else if (t.startsWith("--nodes=")) {
      const n = Number.parseInt(t.slice(8), 10);
      if (!Number.isFinite(n) || n < 1) return { rest: s, error: "invalid --nodes count" };
      e.nodes = n;
    } else if (t === "-c" || t === "--cpus-per-task") {
      const n = Number.parseInt(h() ?? "", 10);
      if (!Number.isFinite(n) || n < 1) return { rest: s, error: "invalid --cpus-per-task count" };
      e.cpusPerTask = n;
    } else if (t.startsWith("--cpus-per-task=")) {
      const n = Number.parseInt(t.slice(16), 10);
      if (!Number.isFinite(n) || n < 1) return { rest: s, error: "invalid --cpus-per-task count" };
      e.cpusPerTask = n;
    } else if (t === "-G" || t === "--gpus" || t === "--gpus-per-node") {
      const n = Number.parseInt(h() ?? "", 10);
      if (!Number.isFinite(n) || n < 0) return { rest: s, error: `invalid ${t} count` };
      e.gpusPerNode = n;
    } else if (t.startsWith("--gpus-per-node=")) {
      const n = Number.parseInt(t.slice(16), 10);
      if (!Number.isFinite(n) || n < 0) return { rest: s, error: "invalid --gpus-per-node count" };
      e.gpusPerNode = n;
    } else if (t.startsWith("--gpus=")) {
      const n = Number.parseInt(t.slice(7), 10);
      if (!Number.isFinite(n) || n < 0) return { rest: s, error: "invalid --gpus count" };
      e.gpusPerNode = n;
    } else if (t.startsWith("--gres=")) {
      const n = X(t.slice(7));
      if (n === null) return { rest: s, error: `unsupported --gres specification "${t}"` };
      e.gpusPerNode = n;
    } else if (t === "--gres") {
      const n = X(h() ?? "");
      if (n === null) return { rest: s, error: "unsupported --gres specification" };
      e.gpusPerNode = n;
    } else if (t === "--mem") {
      const n = K(h() ?? "");
      if (n === null) return { rest: s, error: "invalid --mem specification" };
      e.memoryMiB = n;
    } else if (t.startsWith("--mem=")) {
      const n = K(t.slice(6));
      if (n === null) return { rest: s, error: "invalid --mem specification" };
      e.memoryMiB = n;
    } else if (t === "-t" || t === "--time") {
      const n = h();
      if (!n) return { rest: s, error: "--time requires a value" };
      e.timeLimit = n;
    } else if (t.startsWith("--time=")) e.timeLimit = t.slice(7);
    else if (t === "-J" || t === "--job-name") {
      const n = h();
      if (!n) return { rest: s, error: "--job-name requires a value" };
      e.jobName = n;
    } else if (t.startsWith("--job-name=")) e.jobName = t.slice(11);
    else if (t === "-o" || t === "--output") {
      const n = h();
      if (!n) return { rest: s, error: "--output requires a path" };
      e.outputPattern = n;
    } else if (t.startsWith("--output=")) e.outputPattern = t.slice(9);
    else if (t === "-e" || t === "--error") {
      const n = h();
      if (!n) return { rest: s, error: "--error requires a path" };
      e.errorPattern = n;
    } else if (t.startsWith("--error=")) e.errorPattern = t.slice(8);
    else if (t === "-D" || t === "--chdir") {
      const n = h();
      if (!n) return { rest: s, error: "--chdir requires a directory" };
      e.chdir = n;
    } else if (t.startsWith("--chdir=")) e.chdir = t.slice(8);
    else if (t.startsWith("--export=")) e.exportAll = t.slice(9).toUpperCase() === "ALL";
    else {
      if (t.startsWith("-") && s.length === 0) return { rest: s, error: `unrecognized option "${t}"` };
      s.push(...p.slice(i));
      break;
    }
  }
  return { rest: s };
}
function ie(p) {
  return (p.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) ?? []).map((e) => e.replace(/^['"]|['"]$/g, ""));
}
function oe(p) {
  const e = p.split(/\r?\n/), s = !!e[0]?.startsWith("#!"), i = [];
  for (let t = 0; t < e.length; t++) {
    const h = e[t].trim();
    if (!(t === 0 && h.startsWith("#!")) && h) {
      if (h.startsWith("#SBATCH")) {
        const n = h.slice(7).trim();
        n && i.push(ie(n));
        continue;
      }
      if (!h.startsWith("#")) break;
    }
  }
  return { directives: i, hasShebang: s };
}
function j(p, e, s, i) {
  const t = p.replace(/%j/g, String(i.jobId)).replace(/%x/g, i.jobName).replace(/%N/g, i.node).replace(/%u/g, i.user);
  return s.resolvePath(e, t);
}
function F(p) {
  const e = p.lastIndexOf("/");
  return e >= 0 ? p.slice(e + 1) : p;
}
function G(p) {
  const e = p.lastIndexOf("/");
  return e <= 0 ? "/" : p.slice(0, e);
}
const re = ["down", "alloc", "mix", "idle"], ne = { idle: "IDLE", mix: "MIXED", alloc: "ALLOCATED", down: "DOWN" };
function B(p) {
  if (p.length === 0) return "";
  if (p.length === 1) return p[0];
  const e = p.map((i) => /^([a-zA-Z0-9_-]*?)(\d+)$/.exec(i)), s = e[0]?.[1];
  return s !== void 0 && e.every((i) => i && i[1] === s) ? `${s}[${e.map((i) => i[2]).join(",")}]` : p.join(",");
}
function _(p) {
  const e = p.trim();
  if (!e) return [];
  const s = [];
  let i = 0, t = 0;
  for (let n = 0; n < e.length; n++) {
    const g = e[n];
    g === "[" ? i++ : g === "]" ? i = Math.max(0, i - 1) : g === "," && i === 0 && (s.push(e.slice(t, n).trim()), t = n + 1);
  }
  s.push(e.slice(t).trim());
  const h = [];
  for (const n of s) {
    if (!n) continue;
    const g = /^([a-zA-Z0-9_-]*?)\[([^\]]+)\]$/.exec(n);
    if (!g) {
      h.push(n);
      continue;
    }
    const d = g[1], r = g[2];
    for (const u of r.split(",")) {
      const l = u.trim();
      if (!l) continue;
      const y = /^(\d+)-(\d+)$/.exec(l);
      if (y) {
        const S = Number.parseInt(y[1], 10), o = Number.parseInt(y[2], 10), a = y[1].length;
        if (S <= o && o - S <= 1024) {
          for (let c = S; c <= o; c++) h.push(`${d}${String(c).padStart(a, "0")}`);
          continue;
        }
      }
      h.push(`${d}${l}`);
    }
  }
  return h;
}
class ae {
  jobs = [];
  nextJobId;
  inFlight = /* @__PURE__ */ new Set();
  timers = /* @__PURE__ */ new Set();
  cancelledIds = /* @__PURE__ */ new Set();
  jobGpuIndices = /* @__PURE__ */ new Map();
  opts;
  constructor(e) {
    this.opts = e, this.nextJobId = e.firstJobId ?? 1405015;
  }
  defaultPartition() {
    return this.opts.profile.partitions.find((e) => e.default) ?? this.opts.profile.partitions[0];
  }
  clearJobResources(e) {
    const s = `${e}:`;
    for (const i of this.jobGpuIndices.keys()) i.startsWith(s) && this.jobGpuIndices.delete(i);
  }
  assignJobResources(e, s, i) {
    if (this.clearJobResources(e), !(i <= 0)) for (const t of s) {
      const h = /* @__PURE__ */ new Set();
      for (const d of this.jobs) {
        if (d.id === e || d.state !== "R" || !_(d.nodelist).includes(t.name)) continue;
        const r = this.jobGpuIndices.get(`${d.id}:${t.name}`);
        if (r) for (const u of r) h.add(u);
        else for (let u = 0; u < d.gpusPerNode; u++) h.add(u);
      }
      const n = t.gpu?.count ?? i, g = [];
      for (let d = 0; d < n && g.length < i; d++) h.has(d) || g.push(d);
      for (let d = 0; g.length < i; d++) g.includes(d) || g.push(d);
      this.jobGpuIndices.set(`${e}:${t.name}`, g);
    }
  }
  getJobVisibleGpus(e, s) {
    const i = this.jobGpuIndices.get(`${e}:${s}`);
    if (i) return i.join(",");
    const t = this.jobs.find((h) => h.id === e);
    return !t || t.gpusPerNode <= 0 ? "" : Array.from({ length: t.gpusPerNode }, (h, n) => String(n)).join(",");
  }
  getNodeUsage(e) {
    let s = 0, i = 0, t = 0, h = 0;
    for (const n of this.jobs) n.state === "R" && _(n.nodelist).includes(e) && (s += 1, i += n.cpusPerTask, t += n.gpusPerNode, h += n.memoryMiB);
    return { runningJobs: s, cpus: i, gpus: t, memoryMiB: h };
  }
  effectiveNodeState(e) {
    const s = e.state ?? "idle";
    if (s === "down") return "down";
    if (s === "alloc") return "alloc";
    const i = this.getNodeUsage(e.name), t = e.sockets * e.coresPerSocket, h = e.gpu?.count ?? 0;
    return i.cpus >= t || h > 0 && i.gpus >= h || i.memoryMiB >= e.memoryMiB ? "alloc" : i.runningJobs > 0 || s === "mix" ? "mix" : "idle";
  }
  resolveAllocation(e, s, i, t, h, n = !1) {
    const g = this.opts.profile.partitions.find((c) => c.name === e);
    if (!g) return { error: `invalid partition specified: ${e} (available: ${this.opts.profile.partitions.map((c) => c.name).join(", ")})` };
    if (s > g.nodes.length) return { error: `Requested node count (${s}) exceeds partition "${g.name}" capacity (${g.nodes.length})` };
    const d = g.nodes.map((c) => this.opts.profile.nodes.find((f) => f.name === c)).filter((c) => c !== void 0 && c.state !== "down"), r = d[0];
    if (!r) return { error: `No nodes available in partition "${g.name}"` };
    if (s > d.length) return { error: `Requested node count (${s}) exceeds available up nodes in partition "${g.name}" (${d.length})` };
    const u = d.filter((c) => i <= c.sockets * c.coresPerSocket);
    if (u.length < s) {
      const c = r.sockets * r.coresPerSocket;
      return { error: `Requested --cpus-per-task=${i} exceeds ${r.name} capacity (${c} CPUs)` };
    }
    const l = u.filter((c) => t <= (c.gpu?.count ?? 0));
    if (l.length < s) {
      const c = r.gpu?.count ?? 0;
      return { error: `Requested --gpus-per-node=${t} unavailable in partition "${g.name}" (${r.name} has ${c} GPUs)` };
    }
    const y = l.filter((c) => (h ?? Math.min(16384, c.memoryMiB)) <= c.memoryMiB);
    if (y.length < s) return { error: `Requested --mem=${h ?? Math.min(16384, r.memoryMiB)}M exceeds ${r.name} memory (${r.memoryMiB}M)` };
    const S = y.filter((c) => {
      if (this.effectiveNodeState(c) === "alloc") return !1;
      const f = this.getNodeUsage(c.name), m = c.sockets * c.coresPerSocket - f.cpus, b = (c.gpu?.count ?? 0) - f.gpus, v = h ?? Math.min(16384, c.memoryMiB), $ = c.memoryMiB - f.memoryMiB;
      return m >= i && b >= t && $ >= v;
    });
    if (S.sort((c, f) => {
      const m = this.effectiveNodeState(c) === "idle" ? 0 : 1, b = this.effectiveNodeState(f) === "idle" ? 0 : 1;
      return m - b;
    }), S.length < s) {
      if (n) return { error: `Requested resources are currently busy in partition "${g.name}" (${S.length}/${s} eligible node${s === 1 ? "" : "s"} free)` };
      const c = y.slice(0, s), f = h ?? Math.min(16384, c[0].memoryMiB);
      return { partition: g, nodes: c, memMiB: f };
    }
    const o = S.slice(0, s), a = h ?? Math.min(16384, o[0].memoryMiB);
    return { partition: g, nodes: o, memMiB: a };
  }
  waitDelay(e) {
    return e <= 0 ? Promise.resolve() : new Promise((s) => {
      const i = setTimeout(() => {
        this.timers.delete(i), s();
      }, e);
      this.timers.add(i);
    });
  }
  async flushJobs() {
    for (; this.inFlight.size > 0; ) await Promise.all([...this.inFlight]);
  }
  reset() {
    for (const e of this.timers) clearTimeout(e);
    this.timers.clear(), this.cancelledIds.clear(), this.jobGpuIndices.clear(), this.jobs.length = 0;
  }
  finishInteractiveJob(e, s = 0) {
    const i = this.jobs.find((t) => t.id === e);
    !i || i.state !== "R" && i.state !== "PD" || (this.clearJobResources(e), i.exitCode = s, i.elapsedSeconds = Math.max(1, Math.round((Date.now() - i.submittedAtMs) / 1e3)), i.state = s === 0 ? "CD" : "F", i.reason = s === 0 ? "None" : "NonZeroExitCode", this.opts.onStateChange?.());
  }
  scheduleJobExecution(e, s, i, t, h, n, g) {
    const d = (async () => {
      const r = this.opts.pendingDelayMs ?? 350, u = this.opts.runDelayMs ?? 550;
      if (await this.waitDelay(r), this.cancelledIds.has(e.id)) return;
      const l = this.resolveAllocation(e.partition, e.nodes, e.cpusPerTask, e.gpusPerNode, e.memoryMiB, !1), y = "error" in l ? _(e.nodelist).map((P) => this.opts.profile.nodes.find((x) => x.name === P)).filter((P) => !!P) : l.nodes, S = y[0]?.name ?? _(e.nodelist)[0] ?? e.nodelist;
      e.nodelist = y.length ? B(y.map((P) => P.name)) : e.nodelist;
      const o = { jobId: e.id, jobName: e.name, node: S, user: this.opts.profile.user }, a = j(n, e.workDir, this.opts.fs, o), c = g ? j(g, e.workDir, this.opts.fs, o) : a;
      e.stdoutPath = a, e.stderrPath = c, this.assignJobResources(e.id, y, e.gpusPerNode), e.state = "R", e.reason = "None", this.opts.onStateChange?.();
      const f = this.getJobVisibleGpus(e.id, S), m = { HOME: this.opts.profile.homeDir, USER: this.opts.profile.user, LOGNAME: this.opts.profile.user, SHELL: "/bin/bash", PATH: N, HOSTNAME: S, PWD: e.workDir, SCRATCH: this.opts.profile.scratchDir, SLURM_CLUSTER_NAME: this.opts.profile.id, SLURM_JOB_ID: String(e.id), SLURM_JOBID: String(e.id), SLURM_JOB_NAME: e.name, SLURM_JOB_PARTITION: e.partition, SLURM_JOB_NODELIST: e.nodelist, SLURM_NODELIST: e.nodelist, SLURM_NNODES: String(e.nodes), SLURM_CPUS_PER_TASK: String(e.cpusPerTask), SLURM_MEM_PER_NODE: String(e.memoryMiB), SLURM_SUBMIT_DIR: e.workDir, SLURM_GPUS_ON_NODE: String(e.gpusPerNode), CUDA_VISIBLE_DEVICES: f };
      if (h) {
        for (const [P, x] of t.entries()) P !== "?" && !(P in m) && (m[P] = x);
        t.has("PATH") && (m.PATH = t.get("PATH"));
      }
      const b = G(e.stdoutPath), v = G(e.stderrPath), $ = await this.opts.fs.exists(b), C = await this.opts.fs.exists(v);
      if (!$ || !C) {
        const P = $ ? v : b;
        this.clearJobResources(e.id), e.state = "F", e.exitCode = 1, e.elapsedSeconds = 1, e.reason = `MissingOutputDir(${P})`, this.opts.onStateChange?.();
        return;
      }
      if (await this.waitDelay(u), this.cancelledIds.has(e.id)) {
        this.clearJobResources(e.id);
        return;
      }
      const w = await this.opts.executeOnCompute({ scriptBody: s, scriptArgs: i, cwd: e.workDir, env: m });
      this.clearJobResources(e.id), !this.cancelledIds.has(e.id) && (e.stdoutPath === e.stderrPath ? await this.opts.fs.writeFile(e.stdoutPath, `${w.stdout}${w.stderr}`) : (await this.opts.fs.writeFile(e.stdoutPath, w.stdout), await this.opts.fs.writeFile(e.stderrPath, w.stderr)), e.exitCode = w.exitCode, e.elapsedSeconds = Math.max(1, Math.round((r + u) / 1e3) || 2), e.loadedModulesAtFinish = L(w.env), e.state = w.exitCode === 0 ? "CD" : "F", e.reason = w.exitCode === 0 ? "None" : "NonZeroExitCode", this.opts.onStateChange?.());
    })();
    this.inFlight.add(d), d.finally(() => {
      this.inFlight.delete(d);
    });
  }
  createCommands() {
    const e = M("sinfo", async (d) => {
      if (this.opts.onCommandInspect?.("sinfo"), d.includes("-h") || d.includes("--help")) return { stdout: ["Usage: sinfo [-N] [-l] [-p <partition>] [-n <nodelist>]", "  -N, --Node               Node-centric format (one line per compute node)", "  -l, --long               Include CPU, memory, and GPU GRES columns", "  -p, --partition=<list>   Filter by partition name(s)", "  -n, --nodes=<nodelist>   Filter by node name(s) or hostlist (e.g. gpu[01,02])", ""].join(`
`), stderr: "", exitCode: 0 };
      let r = !1, u = null, l = null;
      for (let S = 0; S < d.length; S++) {
        const o = d[S];
        if (o === "--Node" || o === "--long" || /^-[Nl]+$/.test(o)) r = !0;
        else if (o === "-p" || o === "--partition") {
          const a = d[++S];
          if (!a) return { stdout: "", stderr: `sinfo: error: ${o} requires a partition name
`, exitCode: 1 };
          u = new Set(a.split(",").map((c) => c.replace(/\*$/, "").trim()).filter(Boolean));
        } else if (o.startsWith("--partition=")) {
          const a = o.slice(12);
          u = new Set(a.split(",").map((c) => c.replace(/\*$/, "").trim()).filter(Boolean));
        } else if (o === "-n" || o === "--nodes") {
          const a = d[++S];
          if (!a) return { stdout: "", stderr: `sinfo: error: ${o} requires a nodelist
`, exitCode: 1 };
          l = new Set(_(a));
        } else o.startsWith("--nodes=") && (l = new Set(_(o.slice(8))));
      }
      if (r) return { stdout: ["NODELIST   NODES PARTITION       STATE CPUS    MEMORY GRES", ...this.opts.profile.nodes.filter((S) => !(S.role !== "compute" || u && (!S.partition || !u.has(S.partition)) || l && !l.has(S.name))).map((S) => {
        const o = S.sockets * S.coresPerSocket, a = this.effectiveNodeState(S), c = S.gpu ? `gpu:${S.gpu.model.includes("4090") ? "4090d" : "a30"}:${S.gpu.count}` : "(null)";
        return `${S.name.padEnd(10)} ${"1".padStart(5)} ${(S.partition ?? "-").padEnd(15)} ${a.padEnd(5)} ${String(o).padStart(4)} ${String(S.memoryMiB).padStart(9)} ${c}`;
      }), ""].join(`
`), stderr: "", exitCode: 0 };
      const y = ["PARTITION  AVAIL   TIMELIMIT  NODES  STATE NODELIST"];
      for (const S of this.opts.profile.partitions) {
        if (u && !u.has(S.name)) continue;
        const o = S.nodes.filter((b) => !l || l.has(b)).map((b) => this.opts.profile.nodes.find((v) => v.name === b)).filter((b) => !!b);
        if (!o.length) continue;
        const a = S.default ? `${S.name}*` : S.name, c = Math.floor(S.maxTimeMinutes / 60), f = c >= 24 ? `${Math.floor(c / 24)}-${String(c % 24).padStart(2, "0")}:00:00` : `${String(c).padStart(2, "0")}:00:00`, m = /* @__PURE__ */ new Map();
        for (const b of o) {
          const v = this.effectiveNodeState(b), $ = m.get(v) ?? [];
          $.push(b.name), m.set(v, $);
        }
        for (const b of re) {
          const v = m.get(b);
          if (!v?.length) continue;
          const $ = B(v);
          y.push(`${a.padEnd(10)} ${"up".padEnd(6)} ${f.padStart(10)}  ${String(v.length).padStart(5)}  ${b.padStart(5)} ${$}`);
        }
      }
      return y.push(""), { stdout: y.join(`
`), stderr: "", exitCode: 0 };
    }), s = M("squeue", async (d) => (this.opts.onCommandInspect?.("squeue"), d.includes("--help") || d.includes("-h") ? { stdout: `Usage: squeue [-u user] [-j jobid]
Shows queued (PD) and running (R) jobs. Use "sacct" for completed jobs.
`, stderr: "", exitCode: 0 } : { stdout: ["             JOBID PARTITION     NAME     USER ST       TIME  NODES NODELIST(REASON)", ...this.jobs.filter((r) => r.state === "PD" || r.state === "R").map((r) => {
      const u = r.state === "PD" ? "0:00" : `0:${String(Math.max(1, r.elapsedSeconds)).padStart(2, "0")}`, l = r.state === "PD" ? `(${r.reason})` : r.nodelist;
      return `${String(r.id).padStart(18)} ${r.partition.padStart(9)} ${r.name.slice(0, 8).padStart(8)} ${r.user.padStart(8)} ${r.state.padStart(2)} ${u.padStart(10)} ${String(r.nodes).padStart(6)} ${l}`;
    }), ""].join(`
`), stderr: "", exitCode: 0 })), i = M("sacct", async () => {
      this.opts.onCommandInspect?.("sacct");
      const d = { PD: "PENDING", R: "RUNNING", CD: "COMPLETED", F: "FAILED", CA: "CANCELLED" };
      return { stdout: ["JobID           JobName  Partition  AllocGPUS      State ExitCode", "------------ ---------- ---------- ---------- ---------- --------", ...this.jobs.map((r) => `${String(r.id).padEnd(12)} ${r.name.slice(0, 10).padEnd(10)} ${r.partition.padEnd(10)} ${String(r.gpusPerNode * r.nodes).padStart(10)} ${d[r.state].padEnd(10)} ${`${r.exitCode}:0`.padStart(8)}`), ""].join(`
`), stderr: "", exitCode: 0 };
    }), t = M("scancel", async (d) => {
      if (!d.length) return { stdout: "", stderr: `scancel: error: Specify a job ID or -u <user>
`, exitCode: 1 };
      if (d.includes("-u") || d.includes("--me")) {
        for (const r of this.jobs) (r.state === "PD" || r.state === "R") && (this.cancelledIds.add(r.id), this.clearJobResources(r.id), r.state = "CA", r.reason = "CancelledByUser", this.opts.onCancelInteractiveJob?.(r.id));
        return this.opts.onStateChange?.(), { stdout: "", stderr: "", exitCode: 0 };
      }
      for (const r of d) {
        const u = Number.parseInt(r, 10), l = this.jobs.find((y) => y.id === u);
        if (!l) return { stdout: "", stderr: `scancel: error: Kill job error on job id ${r}: Invalid job id specified
`, exitCode: 1 };
        (l.state === "PD" || l.state === "R") && (this.cancelledIds.add(l.id), this.clearJobResources(l.id), l.state = "CA", l.reason = "CancelledByUser", this.opts.onCancelInteractiveJob?.(l.id));
      }
      return this.opts.onStateChange?.(), { stdout: "", stderr: "", exitCode: 0 };
    }), h = M("scontrol", async (d) => {
      if (this.opts.onCommandInspect?.("scontrol"), d[0] === "show" && d[1] === "job") {
        const r = d[2] ? Number.parseInt(d[2], 10) : void 0, u = r !== void 0 ? this.jobs.filter((l) => l.id === r) : this.jobs;
        return u.length ? { stdout: `${u.map((l) => [`JobId=${l.id} JobName=${l.name}`, `   UserId=${l.user}(1000) JobState=${l.state} Reason=${l.reason}`, `   Partition=${l.partition} NodeList=${l.nodelist}`, `   NumNodes=${l.nodes} NumCPUs=${l.cpusPerTask} TresPerNode=${l.gpusPerNode > 0 ? `gres:gpu:${l.gpusPerNode}` : "cpu"}`, `   WorkDir=${l.workDir}`, `   Command=${l.scriptPath}`, `   StdOut=${l.stdoutPath}`, `   StdErr=${l.stderrPath}`, `   ExitCode=${l.exitCode}:0`].join(`
`)).join(`

`)}
`, stderr: "", exitCode: 0 } : { stdout: "", stderr: `slurm_load_jobs error: Invalid job id specified
`, exitCode: 1 };
      }
      if (d[0] === "show" && d[1] === "node") {
        const r = d[2], u = r ? this.opts.profile.nodes.filter((l) => l.name === r) : this.opts.profile.nodes;
        return u.length ? { stdout: `${u.map((l) => {
          const y = l.sockets * l.coresPerSocket, S = this.getNodeUsage(l.name), o = ne[this.effectiveNodeState(l)], a = [];
          return S.cpus > 0 && a.push(`cpu=${S.cpus}`), S.memoryMiB > 0 && a.push(`mem=${S.memoryMiB}M`), S.gpus > 0 && a.push(`gres/gpu=${S.gpus}`), [`NodeName=${l.name} Arch=x86_64 CoresPerSocket=${l.coresPerSocket} Sockets=${l.sockets}`, `   CPUAlloc=${S.cpus} CPUTot=${y} RealMemory=${l.memoryMiB} AllocMem=${S.memoryMiB} State=${o}`, `   Partitions=${l.partition ?? "(login-only)"} Gres=${l.gpu ? `gpu:${l.gpu.count}(${l.gpu.model})` : "(null)"}${a.length ? ` AllocTRES=${a.join(",")}` : ""}`].join(`
`);
        }).join(`

`)}
`, stderr: "", exitCode: 0 } : { stdout: "", stderr: `Node ${r} not found
`, exitCode: 1 };
      }
      return { stdout: `Usage: scontrol show job [jobid] | scontrol show node [nodename]
`, stderr: "", exitCode: 0 };
    }), n = M("sbatch", async (d, r) => {
      if (!d.length || d.includes("--help") || d.includes("-h")) return { stdout: ["Usage: sbatch [options] <script.sh> [script-args...]", "Common options:", "  -p, --partition=<name>       Target partition (default: gpu-a30)", "  --gpus-per-node=<count>      GPUs requested per node", "  -c, --cpus-per-task=<count>  CPUs per task (default: 1)", "  --mem=<MB|GB>                Memory limit (e.g. 16G)", "  -t, --time=<HH:MM:SS>        Walltime limit", "  -J, --job-name=<name>        Job label in queue", "  -o, --output=<path>          Stdout file (%j = jobid, %x = name)", "  -e, --error=<path>           Stderr file (defaults to --output)", ""].join(`
`), stderr: "", exitCode: d.length ? 0 : 1 };
      const u = T(d, { nodes: 1, cpusPerTask: 1, gpusPerNode: 0, timeLimit: "00:15:00", exportAll: !1 });
      if (u.error) return { stdout: "", stderr: `sbatch: error: ${u.error}
`, exitCode: 1 };
      const l = u.rest[0], y = u.rest.slice(1);
      if (!l) return { stdout: "", stderr: `sbatch: error: No batch script specified
`, exitCode: 1 };
      const S = this.opts.fs.resolvePath(r.cwd, l);
      if (!await this.opts.fs.exists(S)) return { stdout: "", stderr: `sbatch: error: Unable to open file ${l}: No such file or directory
`, exitCode: 1 };
      const o = await this.opts.fs.readFile(S), { directives: a, hasShebang: c } = oe(o);
      if (!c) return { stdout: "", stderr: `sbatch: error: This does not look like a batch script. The first line must start with #! followed by the path to an interpreter (e.g. #!/bin/bash).
`, exitCode: 1 };
      const f = { nodes: 1, cpusPerTask: 1, gpusPerNode: 0, timeLimit: "00:15:00", exportAll: !1 };
      for (const H of a) {
        const V = T(H, f);
        if (V.error) return { stdout: "", stderr: `sbatch: error: in #SBATCH directive: ${V.error}
`, exitCode: 1 };
      }
      T(d, f);
      const m = f.partition ?? this.defaultPartition().name, b = this.resolveAllocation(m, f.nodes, f.cpusPerTask, f.gpusPerNode, f.memoryMiB);
      if ("error" in b) return { stdout: "", stderr: `sbatch: error: Batch job submission failed: ${b.error}
`, exitCode: 1 };
      const v = b.nodes[0].name, $ = B(b.nodes.map((H) => H.name)), C = f.outputPattern ?? "slurm-%j.out", w = f.chdir ? this.opts.fs.resolvePath(r.cwd, f.chdir) : r.cwd, P = f.outputPattern ? G(j(f.outputPattern, w, this.opts.fs, { jobId: this.nextJobId, jobName: f.jobName ?? F(S), node: v, user: this.opts.profile.user })) : w, x = this.nextJobId++, E = f.jobName ?? F(S), D = { jobId: x, jobName: E, node: v, user: this.opts.profile.user }, I = j(C, w, this.opts.fs, D), O = f.errorPattern ? j(f.errorPattern, w, this.opts.fs, D) : I, W = { id: x, name: E, user: this.opts.profile.user, partition: b.partition.name, nodes: f.nodes, cpusPerTask: f.cpusPerTask, gpusPerNode: f.gpusPerNode, memoryMiB: b.memMiB, timeLimit: f.timeLimit, scriptPath: S, workDir: w, stdoutPath: I, stderrPath: O, submittedAtMs: Date.now(), state: "PD", reason: "Priority", nodelist: $, exitCode: 0, elapsedSeconds: 0 };
      this.jobs.push(W), this.opts.onStateChange?.(), this.scheduleJobExecution(W, o, y, r.env, f.exportAll, C, f.errorPattern);
      const Y = await this.opts.fs.exists(P) ? "" : `sbatch: warning: Output directory "${P}" does not exist yet — create it with "mkdir -p ${P}" or the job will fail to write logs.
`;
      return { stdout: `Submitted batch job ${x}
`, stderr: Y, exitCode: 0 };
    }), g = M("srun", async (d, r) => {
      if (this.opts.onCommandInspect?.("srun"), !d.length || d.includes("--help") || d.includes("-h")) return { stdout: ["Usage: srun [options] <command> [args...]", "Examples:", "  srun --partition=gpu-a30 --gpus-per-node=1 nvidia-smi", "  srun --partition=gpu-a30 --gpus-per-node=1 --pty /bin/bash", ""].join(`
`), stderr: "", exitCode: d.length ? 0 : 1 };
      const u = { nodes: 1, cpusPerTask: 1, gpusPerNode: 0, timeLimit: "00:30:00", exportAll: !0 }, l = d.includes("--pty"), y = d.filter((I) => I !== "--pty"), S = T(y, u);
      if (S.error) return { stdout: "", stderr: `srun: error: ${S.error}
`, exitCode: 1 };
      if (!S.rest.length) return { stdout: "", stderr: `srun: error: Missing command to execute on compute node
`, exitCode: 1 };
      const o = u.partition ?? this.defaultPartition().name, a = this.resolveAllocation(o, u.nodes, u.cpusPerTask, u.gpusPerNode, u.memoryMiB, !0);
      if ("error" in a) return { stdout: "", stderr: `srun: error: Unable to allocate resources: ${a.error}
`, exitCode: 1 };
      const c = a.nodes[0].name, f = B(a.nodes.map((I) => I.name)), m = this.nextJobId++;
      this.assignJobResources(m, a.nodes, u.gpusPerNode);
      const b = this.getJobVisibleGpus(m, c), v = u.chdir ? this.opts.fs.resolvePath(r.cwd, u.chdir) : r.cwd, $ = {};
      if (u.exportAll) for (const [I, O] of r.env.entries()) I !== "?" && ($[I] = O);
      else $.HOME = this.opts.profile.homeDir, $.USER = this.opts.profile.user, $.LOGNAME = this.opts.profile.user, $.SHELL = "/bin/bash", $.PATH = N, $.SCRATCH = this.opts.profile.scratchDir;
      $.HOSTNAME = c, $.PWD = v, $.SLURM_CLUSTER_NAME = this.opts.profile.id, $.SLURM_JOB_ID = String(m), $.SLURM_JOBID = String(m), $.SLURM_JOB_PARTITION = a.partition.name, $.SLURM_JOB_NODELIST = f, $.SLURM_NODELIST = f, $.SLURM_NNODES = String(u.nodes), $.SLURM_CPUS_PER_TASK = String(u.cpusPerTask), $.SLURM_GPUS_ON_NODE = String(u.gpusPerNode), $.CUDA_VISIBLE_DEVICES = b;
      const C = F(S.rest[0]), w = /* @__PURE__ */ new Set(["bash", "sh", "zsh"]), P = S.rest.slice(1).every((I) => I === "-i" || I === "-l" || I === "--login");
      if (l && w.has(C) && P && this.opts.onEnterInteractiveShell) {
        const I = { id: m, name: u.jobName ?? "interactive", user: this.opts.profile.user, partition: a.partition.name, nodes: u.nodes, cpusPerTask: u.cpusPerTask, gpusPerNode: u.gpusPerNode, memoryMiB: a.memMiB, timeLimit: u.timeLimit, scriptPath: S.rest.join(" "), workDir: v, stdoutPath: "(interactive pty)", stderrPath: "(interactive pty)", submittedAtMs: Date.now(), state: "R", reason: "None", nodelist: f, exitCode: 0, elapsedSeconds: 1 };
        return this.jobs.push(I), this.opts.onEnterInteractiveShell({ job: I, cwd: v, env: $ }), this.opts.onStateChange?.(), { stdout: [`srun: job ${m} queued and waiting for resources`, `srun: job ${m} has been allocated resources (${f}, ${u.gpusPerNode} GPU${u.gpusPerNode === 1 ? "" : "s"})`, ""].join(`
`), stderr: "", exitCode: 0 };
      }
      const x = { id: m, name: u.jobName ?? C, user: this.opts.profile.user, partition: a.partition.name, nodes: u.nodes, cpusPerTask: u.cpusPerTask, gpusPerNode: u.gpusPerNode, memoryMiB: a.memMiB, timeLimit: u.timeLimit, scriptPath: S.rest.join(" "), workDir: v, stdoutPath: "(srun)", stderrPath: "(srun)", submittedAtMs: Date.now(), state: "R", reason: "None", nodelist: f, exitCode: 0, elapsedSeconds: 1 };
      this.jobs.push(x), this.opts.onStateChange?.();
      const E = S.rest.map((I) => `'${I.replace(/'/g, "'\\''")}'`).join(" "), D = await this.opts.executeOnCompute({ scriptBody: E, scriptArgs: [], cwd: v, env: $ });
      return this.clearJobResources(m), x.exitCode = D.exitCode, x.loadedModulesAtFinish = L(D.env), x.state = D.exitCode === 0 ? "CD" : "F", x.reason = D.exitCode === 0 ? "None" : "NonZeroExitCode", this.opts.onStateChange?.(), { stdout: D.stdout, stderr: D.stderr, exitCode: D.exitCode };
    });
    return [e, s, i, t, h, n, g];
  }
}
function R(p, e) {
  return p.nodes.find((s) => s.name === e) ?? p.nodes.find((s) => s.name === p.loginHost) ?? p.nodes[0];
}
const U = { sinfo: ["sinfo — View Slurm partitions and compute-node availability.", "  sinfo                  Show partitions, state, time limits, and nodelist", "  sinfo -N -l            List individual nodes with CPU, memory, and GPU GRES"].join(`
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
function de(p, e) {
  const s = M("hostname", async (a, c) => ({ stdout: `${c.env.get("HOSTNAME") || p.loginHost}
`, stderr: "", exitCode: 0 })), i = M("lscpu", async (a, c) => {
    e.onHardwareInspect?.("lscpu");
    const f = c.env.get("HOSTNAME") || p.loginHost, m = R(p, f), b = m.sockets * m.coresPerSocket, v = [];
    for (let C = 0; C < m.sockets; C++) {
      const w = C * m.coresPerSocket, P = w + m.coresPerSocket - 1;
      v.push(`NUMA node${C} CPU(s):       ${w}-${P}`);
    }
    const $ = m.caches ? [`L1d cache:               ${m.caches.l1d}`, `L1i cache:               ${m.caches.l1i}`, `L2 cache:                ${m.caches.l2}`, `L3 cache:                ${m.caches.l3}`] : [];
    return { stdout: ["Architecture:            x86_64", "CPU op-mode(s):          32-bit, 64-bit", `CPU(s):                  ${b}`, "Thread(s) per core:      1", `Core(s) per socket:      ${m.coresPerSocket}`, `Socket(s):               ${m.sockets}`, `NUMA node(s):            ${m.sockets}`, `Model name:              ${m.cpuModel}`, ...$, ...v, `Host role:               ${m.role === "login" ? "shared login node (no heavy compute)" : `compute node (${m.partition})`}`, ""].join(`
`), stderr: "", exitCode: 0 };
  }), t = M("free", async (a, c) => {
    e.onHardwareInspect?.("free");
    const f = a.includes("-h") || a.includes("--human"), m = c.env.get("HOSTNAME") || p.loginHost, b = R(p, m).memoryMiB, v = Math.round(b * 0.08), $ = b - v, C = (w) => f ? `${Math.round(w / 1024)}Gi` : String(w);
    return { stdout: ["               total        used        free      shared  buff/cache   available", `Mem:       ${C(b).padStart(9)}   ${C(v).padStart(9)}   ${C($).padStart(9)}   ${C(64).padStart(9)}   ${C(1024).padStart(9)}   ${C($).padStart(9)}`, ""].join(`
`), stderr: "", exitCode: 0 };
  }), h = M("nvidia-smi", async (a, c) => {
    e.onHardwareInspect?.("nvidia-smi");
    const f = c.env.get("HOSTNAME") || p.loginHost, m = R(p, f);
    if (!m.gpu) return { stdout: "", stderr: ["NVIDIA-SMI has failed because it couldn't communicate with the NVIDIA driver.", `Hint: ${f} is a ${m.role} node with 0 GPUs. Submit GPU work to gpu-a30 or gpu-4090d via sbatch or srun.`, ""].join(`
`), exitCode: 9 };
    const b = c.env.get("CUDA_VISIBLE_DEVICES"), v = b !== void 0 && b !== "" ? b.split(",").map(($) => Number.parseInt($.trim(), 10)).filter(Number.isFinite) : [];
    return v.length ? a.includes("-L") || a.includes("--list-gpus") ? { stdout: `${v.map(($, C) => `GPU ${C}: ${m.gpu.model} (UUID: GPU-${f}-0${$})`).join(`
`)}
`, stderr: "", exitCode: 0 } : { stdout: ["+-----------------------------------------------------------------------------------------+", "| NVIDIA-SMI 570.86.15              Driver Version: 570.86.15      CUDA Version: 12.8     |", "|-----------------------------------------+------------------------+----------------------+", "| GPU  Name                 Persistence-M | Bus-Id          Disp.A | Volatile Uncorr. ECC |", "| Fan  Temp   Perf          Pwr:Usage/Cap |           Memory-Usage | GPU-Util  Compute M. |", "|=========================================+========================+======================|", ...v.map(($, C) => [`|   ${String(C).padStart(1)}  ${m.gpu.model.padEnd(26)} On  |   00000000:${String(17 + C).padStart(2, "0")}:00.0 Off |                    0 |`, `| N/A   38C    P0              34W / 165W |       0MiB / ${String(m.gpu.memoryMiB).padStart(5)}MiB |      0%      Default |`, "+-----------------------------------------+------------------------+----------------------+"].join(`
`)), ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: "", stderr: `No GPU devices allocated to this job on ${f} (CUDA_VISIBLE_DEVICES is empty). Request --gpus-per-node=1 or more.
`, exitCode: 6 };
  }), n = M("ps", async () => (e.onProcessSeen?.(e.processes.map((a) => a.pid)), { stdout: ["USER         PID  %CPU   MEM COMMAND", ...e.processes.map((a) => `${a.user.padEnd(10)} ${String(a.pid).padStart(5)} ${a.cpu.toFixed(1).padStart(5)} ${String(a.memoryMiB).padStart(5)}M ${a.command}`), ""].join(`
`), stderr: "", exitCode: 0 })), g = M("kill", async (a) => {
    const c = a.filter((f) => !f.startsWith("-"));
    if (!c.length) return { stdout: "", stderr: `kill: usage: kill [-9] <pid>
`, exitCode: 1 };
    for (const f of c) {
      const m = Number.parseInt(f, 10), b = e.processes.findIndex((v) => v.pid === m);
      if (b < 0) return { stdout: "", stderr: `bash: kill: (${f}) - No such process
`, exitCode: 1 };
      if (e.processes[b].user === "root") return { stdout: "", stderr: `bash: kill: (${m}) - Operation not permitted
`, exitCode: 1 };
      e.processes.splice(b, 1), e.onProcessKilled?.(m);
    }
    return { stdout: "", stderr: "", exitCode: 0 };
  }), d = M("tldr", async (a) => {
    const c = a[0];
    if (!c) return { stdout: `Available quick references: ${Object.keys(U).join(", ")}
Usage: tldr <command>
`, stderr: "", exitCode: 0 };
    const f = U[c];
    return f ? { stdout: `${f}
`, stderr: "", exitCode: 0 } : { stdout: "", stderr: `No tldr entry for "${c}". Try "${c} --help" or one of: ${Object.keys(U).join(", ")}
`, exitCode: 1 };
  }), r = M("__hpc_vec_bench", async (a, c) => {
    let f = "12.8", m = 1024;
    for (let x = 0; x < a.length; x++) {
      const E = a[x];
      if (E === "--cuda-release" && a[x + 1]) f = a[++x];
      else if ((E === "--n" || E === "-n") && a[x + 1]) m = Number.parseInt(a[++x], 10);
      else if (E.startsWith("--n=")) m = Number.parseInt(E.slice(4), 10);
      else if (E === "--help" || E === "-h") return { stdout: ["vec_bench — Simulated CUDA triad vector-bandwidth benchmark", "Usage: vec_bench --n <elements>", 'Output: CSV line "n,host,gpu,cuda,bandwidth_gbps"', "Requires an allocated GPU node (sbatch / srun with --gpus-per-node >= 1).", ""].join(`
`), stderr: "", exitCode: 0 };
    }
    const b = c.env.get("HOSTNAME") || p.loginHost, v = R(p, b);
    if (v.role === "login" || !v.gpu) return { stdout: "", stderr: `vec_bench: FATAL: cannot initialize CUDA device on ${b} (${v.role} node has no GPUs). Submit via sbatch to gpu-a30!
`, exitCode: 2 };
    if (!(c.env.get("CUDA_VISIBLE_DEVICES") ?? "").trim()) return { stdout: "", stderr: `vec_bench: FATAL: CUDA_VISIBLE_DEVICES is unset on ${b}. Did you request --gpus-per-node=1 in #SBATCH?
`, exitCode: 3 };
    if (!Number.isFinite(m) || m <= 0) return { stdout: "", stderr: `vec_bench: invalid --n value (expected positive integer).
`, exitCode: 1 };
    const $ = v.gpu.model.includes("4090") ? 915 : 842, C = m / (m + 2048), w = ($ * (0.22 + 0.78 * C)).toFixed(1), P = v.gpu.model.replace(/\s+/g, "_");
    return { stdout: `${m},${b},${P},cuda-${f},${w}
`, stderr: "", exitCode: 0 };
  }), u = (a, c) => M(a, async (f, m) => {
    if (f.includes("--help") || f.includes("-h")) return { stdout: `${U[c]}
`, stderr: "", exitCode: 0 };
    const b = f.find(($) => !$.startsWith("-") && !$.startsWith("+"));
    if (!b) return { stdout: "", stderr: `${a}: missing file operand (example: ${a} job.sh)
`, exitCode: 1 };
    if (!e.onOpenEditor) return { stdout: "", stderr: `${a}: interactive terminal editor requires an attached UI session.
`, exitCode: 1 };
    const v = await e.onOpenEditor(c, b, m.cwd);
    return v.ok ? { stdout: "", stderr: "", exitCode: 0 } : { stdout: "", stderr: `${a}: ${v.message}
`, exitCode: 1 };
  }), l = u("nano", "nano"), y = u("vim", "vim"), S = u("vi", "vim"), o = M("ssh", async (a, c) => {
    const f = a.filter((v) => !v.startsWith("-"))[0];
    if (!f || a.includes("--help")) return { stdout: `Usage: ssh [user@]<hostname>
Compute nodes only accept SSH when you hold an active Slurm allocation (pam_slurm_adopt).
`, stderr: "", exitCode: f ? 0 : 255 };
    const m = f.includes("@") ? f.split("@").at(-1) : f;
    if (!e.onAttachSshNode) return { stdout: "", stderr: `ssh: Could not resolve hostname ${m}
`, exitCode: 255 };
    const b = await e.onAttachSshNode(m, c.cwd, c.env);
    return b.ok ? { stdout: b.message ? `${b.message}
` : "", stderr: "", exitCode: 0 } : { stdout: "", stderr: `${b.message}
`, exitCode: b.exitCode ?? 255 };
  });
  return [s, i, t, h, n, g, d, r, l, y, S, o];
}
const le = "source /etc/profile.d/lmod.sh; (exit ${__HPC_PREV_EXIT:-0})", ce = 18e4;
function ue(p) {
  return `'${p.replace(/'/g, "'\\''")}'`;
}
const pe = { "/home/cadet/README.txt": ["HPC4 Cluster Playground (Simulated · Offline)", "=============================================", "", "You are on login01. Try exploring the simulated cluster:", "  sinfo                                  # View partitions (gpu-a30, gpu-4090d, cpu)", "  lscpu                                  # Check sockets, NUMA nodes, and L1d/L2/L3 caches", "  module avail                           # Inspect pre-installed Spack modules", "  sbatch examples/gpu_probe.sbatch       # Submit a batch job to gpu-a30", "  srun -p gpu-a30 -G 1 --pty /bin/bash   # Open an interactive shell on gpu01!", "  vim examples/gpu_probe.sbatch          # Edit any file with vim or nano", ""].join(`
`), "/home/cadet/examples/gpu_probe.sbatch": ["#!/bin/bash", "#SBATCH --job-name=gpu-probe", "#SBATCH --partition=gpu-a30", "#SBATCH --gpus-per-node=1", "#SBATCH --cpus-per-task=4", "#SBATCH --output=/scratch/cadet/probe-%j.out", "", "module load cuda/12.8", 'echo "Running on $(hostname) with GPUs: $CUDA_VISIBLE_DEVICES"', "nvidia-smi -L", "vec_bench --n 4096", ""].join(`
`) }, he = ["module", "ml", "sinfo", "sbatch", "squeue", "sacct", "scancel", "scontrol", "srun", "ssh", "nano", "vim", "vi", "nvidia-smi", "lscpu", "free", "hostname", "tldr", "ls", "cd", "pwd", "cat", "head", "tail", "grep", "awk", "sed", "sort", "uniq", "wc", "cut", "column", "diff", "mkdir", "cp", "mv", "rm", "chmod", "touch", "find", "which", "env", "export", "source", "bash", "ps", "kill", "exit", "clear"];
class me {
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
  constructor(e = {}) {
    this.profile = e.profile ?? Z, this.mission = e.mission, this.extraSeedFiles = e.seedFiles ?? {}, this.explicitInitialCwd = e.initialCwd, this.customCommands = e.customCommands ?? [], this.slurmDelaysMs = e.slurmDelaysMs ?? {}, this.storagePrefix = e.storageKeyPrefix ?? null, this.interactiveEditors = e.interactiveEditors ?? !0, this.readyPromise = this.initialize(!0);
  }
  async ready() {
    await this.readyPromise;
  }
  subscribe(e) {
    return this.listeners.add(e), () => {
      this.listeners.delete(e);
    };
  }
  notify() {
    for (const e of this.listeners) e();
  }
  get topFrame() {
    return this.frames[this.frames.length - 1];
  }
  formatDisplayPath(e) {
    const s = this.topFrame.env.HOME || this.profile.homeDir;
    return e === s ? "~" : e.startsWith(`${s}/`) ? `~${e.slice(s.length)}` : e;
  }
  readDraftStorage() {
    if (!this.storagePrefix || !this.mission || typeof localStorage > "u") return null;
    try {
      return localStorage.getItem(`${this.storagePrefix}:draft:${this.mission.id}`);
    } catch {
      return null;
    }
  }
  writeDraftStorage(e) {
    if (!(!this.storagePrefix || !this.mission || typeof localStorage > "u")) try {
      const s = `${this.storagePrefix}:draft:${this.mission.id}`;
      e === this.mission.editableFile.initialContent ? localStorage.removeItem(s) : localStorage.setItem(s, e);
    } catch {
    }
  }
  readPlaygroundStorage() {
    if (!this.storagePrefix || this.mission || typeof localStorage > "u") return null;
    try {
      const e = localStorage.getItem(`${this.storagePrefix}:playground-files`);
      if (!e) return null;
      const s = JSON.parse(e);
      if (!s || typeof s != "object" || Array.isArray(s)) return null;
      const i = {};
      for (const [t, h] of Object.entries(s)) t.startsWith(`${this.profile.homeDir}/`) && typeof h == "string" && (i[t] = h);
      return i;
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
      const e = await this.listTree(this.profile.homeDir, 64), s = {};
      let i = 0;
      for (const t of e) {
        if (t.kind !== "file") continue;
        const h = await this.fs.readFile(t.path);
        if (i += h.length, i > ce) break;
        s[t.path] = h;
      }
      localStorage.setItem(`${this.storagePrefix}:playground-files`, JSON.stringify(s));
    } catch {
    }
  }
  async writeSeedMap(e) {
    for (const [s, i] of Object.entries(e)) {
      const t = s.lastIndexOf("/");
      t > 0 && await this.fs.mkdir(s.slice(0, t), { recursive: !0 });
      const h = typeof i == "string" ? i : i.content;
      await this.fs.writeFile(s, h), typeof i == "object" && i.mode !== void 0 && await this.fs.chmod(s, i.mode);
    }
  }
  async initialize(e) {
    const { Bash: s, InMemoryFs: i } = await import("./bash-runtime.js");
    if (this.slurm?.reset(), this.activeEditorState = null, this.fs = new i(), this.processes = (this.profile.initialProcesses ?? []).map((o) => ({ ...o })), await this.fs.mkdir(this.profile.homeDir, { recursive: !0 }), await this.fs.mkdir(this.profile.scratchDir, { recursive: !0 }), await this.fs.mkdir("/tmp", { recursive: !0 }), await te(this.fs, this.profile), await this.fs.writeFile(`${this.profile.homeDir}/.bashrc`, ["# ~/.bashrc — sourced for interactive login shells on login01", "export EDITOR=nano", `export SCRATCH=${this.profile.scratchDir}`, ""].join(`
`)), this.mission) {
      await this.writeSeedMap(this.mission.seedFiles), await this.writeSeedMap(this.extraSeedFiles);
      const o = this.mission.editableFile.path, a = o.slice(0, o.lastIndexOf("/"));
      a && await this.fs.mkdir(a, { recursive: !0 });
      const c = e ? this.readDraftStorage() : null;
      await this.fs.writeFile(o, c ?? this.mission.editableFile.initialContent);
    } else if (await this.writeSeedMap(pe), await this.writeSeedMap(this.extraSeedFiles), e) {
      const o = this.readPlaygroundStorage();
      o && await this.writeSeedMap(o);
    }
    let t = null;
    const h = /* @__PURE__ */ new Set();
    this.slurm = new ae({ profile: this.profile, fs: this.fs, pendingDelayMs: this.slurmDelaysMs.pending, runDelayMs: this.slurmDelaysMs.run, executeOnCompute: async ({ scriptBody: o, scriptArgs: a, cwd: c, env: f }) => {
      const m = `source /etc/profile.d/lmod.sh
${a.length ? `set -- ${a.map(ue).join(" ")}` : "set --"}
${o}`;
      return this.bash.exec(m, { cwd: c, env: f, replaceEnv: !0, rawScript: !0 });
    }, onEnterInteractiveShell: ({ job: o, cwd: a, env: c }) => {
      t = { cwd: a, env: c, lastExitCode: 0, jobId: o.id, origin: "srun", partition: o.partition, gpusPerNode: o.gpusPerNode };
    }, onCancelInteractiveJob: (o) => {
      h.add(o), this.frames.some((a) => a.jobId === o) && (this.frames = this.frames.filter((a, c) => c === 0 || a.jobId !== o));
    }, onStateChange: () => {
      this.notify();
    } });
    const n = se(this.profile), g = de(this.profile, { processes: this.processes, onOpenEditor: async (o, a, c) => {
      if (!this.interactiveEditors) return { ok: !1, message: "interactive editors are disabled in this session" };
      const f = a.replace(/^~(?=\/|$)/, this.profile.homeDir), m = this.fs.resolvePath(c, f), b = m.lastIndexOf("/"), v = b <= 0 ? "/" : m.slice(0, b);
      if (!await this.fs.exists(v)) return { ok: !1, message: `cannot open "${a}": parent directory "${v}" does not exist` };
      if (await this.fs.exists(m)) {
        if ((await this.fs.stat(m)).isDirectory) return { ok: !1, message: `"${a}" is a directory` };
        const $ = await this.fs.readFile(m);
        this.activeEditorState = { kind: o, path: m, displayPath: this.formatDisplayPath(m), initialContent: $, isNewFile: !1 };
      } else this.activeEditorState = { kind: o, path: m, displayPath: this.formatDisplayPath(m), initialContent: "", isNewFile: !0 };
      return { ok: !0 };
    }, onAttachSshNode: async (o, a, c) => {
      const f = this.profile.nodes.find((C) => C.name === o);
      if (!f) return { ok: !1, exitCode: 255, message: `ssh: Could not resolve hostname ${o}: Name or service not known` };
      const m = c.get("HOSTNAME") || this.profile.loginHost;
      if (o === m) return { ok: !0, message: `Already connected to ${o}.` };
      if (f.role === "login") {
        const C = { HOME: this.profile.homeDir, USER: this.profile.user, LOGNAME: this.profile.user, SHELL: "/bin/bash", TERM: "xterm-256color", HOSTNAME: f.name, SCRATCH: this.profile.scratchDir, PATH: N, PWD: a };
        return t = { cwd: a, env: C, lastExitCode: 0, origin: "ssh" }, { ok: !0, message: `Connected to ${f.name}. Type "exit" to return.` };
      }
      const b = this.slurm.jobs.find((C) => C.state === "R" && _(C.nodelist).includes(o));
      if (!b) return { ok: !1, exitCode: 255, message: [`Access denied by pam_slurm_adopt: user ${this.profile.user} has no active jobs on node ${o}.`, `Hint: Allocate resources first with "srun --partition=${f.partition ?? "gpu-a30"} --gpus-per-node=${f.gpu ? 1 : 0} --pty /bin/bash" or "sbatch".`].join(`
`) };
      const v = this.slurm.getJobVisibleGpus(b.id, o), $ = { HOME: this.profile.homeDir, USER: this.profile.user, LOGNAME: this.profile.user, SHELL: "/bin/bash", TERM: "xterm-256color", HOSTNAME: o, SCRATCH: this.profile.scratchDir, PATH: N, PWD: a, SLURM_JOB_ID: String(b.id), SLURM_JOBID: String(b.id), SLURM_JOB_PARTITION: b.partition, SLURM_JOB_NODELIST: o, SLURM_GPUS_ON_NODE: String(b.gpusPerNode), CUDA_VISIBLE_DEVICES: v };
      return t = { cwd: a, env: $, lastExitCode: 0, jobId: b.id, origin: "ssh", partition: b.partition, gpusPerNode: b.gpusPerNode }, { ok: !0, message: `Attached to ${o} via Slurm job ${b.id} (pam_slurm_adopt). Type "exit" to detach.` };
    } }), d = this.slurm.createCommands(), r = this.explicitInitialCwd ?? this.mission?.initialCwd ?? this.profile.homeDir;
    await this.fs.mkdir(r, { recursive: !0 });
    const u = { HOME: this.profile.homeDir, USER: this.profile.user, LOGNAME: this.profile.user, SHELL: "/bin/bash", TERM: "xterm-256color", HOSTNAME: this.profile.loginHost, SCRATCH: this.profile.scratchDir, PATH: N, PWD: r };
    this.frames = [{ cwd: r, env: u, lastExitCode: 0, origin: "login" }];
    let l = !1;
    this.markTurnStart = () => {
      l = !1;
    }, this.didTurnSurvive = () => l;
    const y = M("__hpc_turn_done", async (o) => {
      l = !0;
      const a = Number.parseInt(o[0] ?? "0", 10);
      return { stdout: "", stderr: "", exitCode: Number.isFinite(a) ? a : 0 };
    });
    this.consumeFrameTransitions = () => {
      const o = t;
      t = null;
      const a = [...h];
      return h.clear(), { pushed: o, cancelled: a };
    };
    const S = this.customCommands.map((o) => M(o.name, (a, c) => o.execute(a, { cwd: c.cwd, env: c.env, stdin: String(c.stdin) })));
    this.bash = new s({ fs: this.fs, cwd: r, env: u, customCommands: [n, ...g, ...d, y, ...S] });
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
    return L(this.topFrame.env);
  }
  get editor() {
    return this.activeEditorState;
  }
  get shellStack() {
    return this.frames.map((e, s) => ({ depth: s, host: e.env.HOSTNAME || this.profile.loginHost, cwd: e.cwd, jobId: e.jobId, partition: e.partition, gpusPerNode: e.gpusPerNode }));
  }
  get prompt() {
    const e = this.formatDisplayPath(this.topFrame.cwd), s = this.host;
    return `${this.topFrame.env.USER || this.profile.user}@${s}:${e}$ `;
  }
  async exitInteractiveShell(e = 0) {
    if (await this.ready(), this.frames.length <= 1) return { command: "exit", stdout: "", stderr: `logout: primary ${this.profile.loginHost} session stays open (use Reset to start fresh).
`, exitCode: 0, cwd: this.cwd, host: this.host, env: { ...this.env } };
    const s = this.frames.pop();
    let i = `exit
`;
    return s.origin === "srun" && s.jobId !== void 0 ? this.frames.some((t) => t.jobId === s.jobId) || (this.slurm.finishInteractiveJob(s.jobId, e), i += `srun: Relinquishing job allocation ${s.jobId}
`) : s.origin === "ssh" && (i += `Connection to ${s.env.HOSTNAME || "remote"} closed.
`), this.topFrame.lastExitCode = e, this.notify(), { command: "exit", stdout: i, stderr: "", exitCode: e, cwd: this.cwd, host: this.host, env: { ...this.env } };
  }
  async openEditor(e, s) {
    await this.ready();
    const i = s.replace(/^~(?=\/|$)/, this.profile.homeDir), t = this.fs.resolvePath(this.cwd, i), h = await this.fs.exists(t), n = h ? await this.fs.readFile(t) : "", g = { kind: e, path: t, displayPath: this.formatDisplayPath(t), initialContent: n, isNewFile: !h };
    return this.activeEditorState = g, this.notify(), g;
  }
  async saveEditor(e) {
    if (await this.ready(), !this.activeEditorState) return;
    const s = this.activeEditorState.path;
    await this.writeFile(s, e), this.activeEditorState = { ...this.activeEditorState, initialContent: e, isNewFile: !1 }, this.notify();
  }
  closeEditor() {
    this.activeEditorState && (this.activeEditorState = null, this.notify());
  }
  async run(e) {
    await this.ready();
    const s = e.trim();
    if (!s) return { command: e, stdout: "", stderr: "", exitCode: this.topFrame.lastExitCode, cwd: this.cwd, host: this.host, env: { ...this.env } };
    this.history.push(s);
    const i = this.topFrame, t = i.env.HOSTNAME || this.profile.loginHost, h = i.cwd, n = /^(?:exit|logout)(?:\s+(\d+))?$/.exec(s);
    if (n) {
      const m = n[1] ? Number.parseInt(n[1], 10) : 0, b = await this.exitInteractiveShell(m);
      return this.commandLog.push({ command: s, host: t, cwd: h, exitCode: b.exitCode }), b;
    }
    const g = this.activeEditorState;
    this.markTurnStart();
    const d = { ...i.env, PWD: i.cwd, __HPC_PREV_EXIT: String(i.lastExitCode), BASH_HISTORY: JSON.stringify(this.history) }, r = `${le}
${e}
__hpc_turn_done "$?"`, u = await this.bash.exec(r, { cwd: i.cwd, env: d, replaceEnv: !0, rawScript: !0 }), l = {};
    for (const [m, b] of Object.entries(u.env)) m === "?" || m === "__HPC_PREV_EXIT" || m === "BASH_HISTORY" || (l[m] = b);
    l.HOSTNAME || (l.HOSTNAME = t), l.HOME || (l.HOME = this.profile.homeDir), l.USER || (l.USER = this.profile.user), l.PATH || (l.PATH = N), i.cwd = l.PWD || i.cwd, i.env = l, i.lastExitCode = u.exitCode;
    const { pushed: y, cancelled: S } = this.consumeFrameTransitions();
    y && this.frames.push(y);
    let o = u.stdout, a = "";
    i.jobId !== void 0 && S.includes(i.jobId) && (a = `srun: Job step aborted: allocation ${i.jobId} cancelled.
`);
    const c = /^bash: (?:syntax error:|line \d+:|execution limit|security violation)/m.test(u.stderr) || u.exitCode === 124 || u.exitCode === 126;
    if (!this.didTurnSurvive() && !c && !y) if (this.frames.length > 1) {
      const m = await this.exitInteractiveShell(u.exitCode);
      o = `${o}${m.stdout}`;
    } else a = `${a}logout: primary ${this.profile.loginHost} session stays open (use Reset to start fresh).
`;
    if (this.commandLog.push({ command: s, host: t, cwd: h, exitCode: u.exitCode }), this.mission) {
      const m = await this.readFile(this.mission.editableFile.path);
      m !== null && this.writeDraftStorage(m);
    } else await this.persistPlaygroundStorage();
    const f = this.activeEditorState && this.activeEditorState !== g ? this.activeEditorState : void 0;
    return this.notify(), { command: e, stdout: o, stderr: `${u.stderr}${a}`, exitCode: u.exitCode, cwd: this.cwd, host: this.host, env: { ...this.env }, openedEditor: f };
  }
  async flushJobs() {
    await this.ready(), await this.slurm.flushJobs();
  }
  async resetMachine() {
    await this.ready();
    const e = this.mission ? await this.readFile(this.mission.editableFile.path) : null;
    this.history.length = 0, this.commandLog.length = 0, this.readyPromise = this.initialize(!this.mission), await this.readyPromise, this.mission && e !== null && await this.writeFile(this.mission.editableFile.path, e), this.notify();
  }
  async revertEditableFile() {
    await this.ready(), this.mission && (await this.writeFile(this.mission.editableFile.path, this.mission.editableFile.initialContent), this.writeDraftStorage(this.mission.editableFile.initialContent), this.notify());
  }
  async resetAll() {
    await this.ready(), this.mission && this.writeDraftStorage(this.mission.editableFile.initialContent), this.clearPlaygroundStorage(), this.history.length = 0, this.commandLog.length = 0, this.readyPromise = this.initialize(!1), await this.readyPromise, this.notify();
  }
  async fileExists(e) {
    await this.ready();
    const s = this.fs.resolvePath(this.cwd, e);
    return this.fs.exists(s);
  }
  async isDirectory(e) {
    await this.ready();
    const s = this.fs.resolvePath(this.cwd, e);
    try {
      return (await this.fs.stat(s)).isDirectory;
    } catch {
      return !1;
    }
  }
  async readFile(e) {
    await this.ready();
    const s = this.fs.resolvePath(this.cwd, e);
    try {
      return await this.fs.readFile(s);
    } catch {
      return null;
    }
  }
  async writeFile(e, s) {
    await this.ready();
    const i = this.fs.resolvePath(this.cwd, e), t = i.lastIndexOf("/");
    t > 0 && await this.fs.mkdir(i.slice(0, t), { recursive: !0 }), await this.fs.writeFile(i, s), this.mission && i === this.mission.editableFile.path ? this.writeDraftStorage(s) : this.mission || await this.persistPlaygroundStorage(), this.notify();
  }
  async listTree(e, s = 48) {
    await this.ready();
    const i = this.fs.resolvePath(this.cwd, e), t = [], h = async (n) => {
      if (t.length >= s) return;
      let g;
      try {
        g = [...await this.fs.readdir(n)].sort();
      } catch {
        return;
      }
      for (const d of g) {
        if (t.length >= s) return;
        if (d.startsWith(".")) continue;
        const r = n === "/" ? `/${d}` : `${n}/${d}`;
        try {
          const u = await this.fs.stat(r);
          u.isDirectory ? (t.push({ path: r, kind: "dir" }), await h(r)) : t.push({ path: r, kind: "file", sizeBytes: u.size });
        } catch {
        }
      }
    };
    return await h(i), t;
  }
  async complete(e, s = e.length) {
    await this.ready();
    const i = e.slice(0, s).split(/\s+/), t = i.at(-1) ?? "";
    if (i.length <= 1 && !t.includes("/")) return he.filter((o) => o.startsWith(t)).sort();
    const h = i[0], n = i[1], g = ["avail", "list", "load", "unload", "swap", "purge", "show", "spider"], d = ["load", "add", "show", "display", "unload", "rm", "del", "swap", "switch", "avail", "av", "spider"], r = ["list", "purge", "reset", "help", "-h", "--help"];
    if (h === "module" && i.length === 2) return g.filter((o) => o.startsWith(t));
    if (h === "module" && d.includes(n ?? "")) return this.profile.modules.map((o) => o.id).filter((o) => o.startsWith(t));
    if (h === "ml" && i.length === 2) return t.startsWith("-") ? this.profile.modules.map((o) => `-${o.id}`).filter((o) => o.startsWith(t)) : [...g, ...this.profile.modules.map((o) => o.id)].filter((o) => o.startsWith(t));
    if (h === "ml" && i.length >= 3) return r.includes(n ?? "") ? [] : t.startsWith("-") && !d.includes(n ?? "") ? this.profile.modules.map((o) => `-${o.id}`).filter((o) => o.startsWith(t)) : this.profile.modules.map((o) => o.id).filter((o) => o.startsWith(t));
    if (h === "ssh" && i.length === 2) return this.profile.nodes.map((o) => o.name).filter((o) => o.startsWith(t));
    if (i.at(-2) === "-p" || i.at(-2) === "--partition") return this.profile.partitions.map((o) => o.name).filter((o) => o.startsWith(t));
    const u = t.lastIndexOf("/"), l = u >= 0 ? t.slice(0, u + 1) : "", y = u >= 0 ? t.slice(u + 1) : t, S = l ? this.fs.resolvePath(this.cwd, l.replace(/^~(?=\/|$)/, this.profile.homeDir)) : this.cwd;
    try {
      const o = await this.fs.readdir(S), a = [];
      for (const c of o.sort()) {
        if (!y && c.startsWith(".") || !c.startsWith(y)) continue;
        const f = S === "/" ? `/${c}` : `${S}/${c}`, m = await this.fs.stat(f);
        a.push(`${l}${c}${m.isDirectory ? "/" : ""}`);
      }
      return a;
    } catch {
      return [];
    }
  }
  inspectionSnapshot() {
    return { cwd: this.cwd, env: { ...this.env }, loadedModules: this.loadedModules, jobs: this.jobs.map((e) => ({ ...e })), commandHistory: [...this.history], commands: this.commandLog.map((e) => ({ ...e })), processes: this.processes.map((e) => ({ ...e })), fileExists: (e) => this.fileExists(e), isDirectory: (e) => this.isDirectory(e), readFile: (e) => this.readFile(e), listTree: (e) => this.listTree(e) };
  }
  async evaluateMission() {
    return await this.ready(), this.mission ? this.mission.evaluate(this.inspectionSnapshot()) : null;
  }
  async panels() {
    await this.ready();
    const e = await this.listTree(this.profile.homeDir, 24), s = await this.listTree(this.profile.scratchDir, 24), i = this.loadedModules, t = (this.env.PATH || N).split(":").filter(Boolean), h = this.frames.map((r) => {
      const u = r.env.HOSTNAME || this.profile.loginHost;
      return r.jobId ? `${u} (job ${r.jobId})` : u;
    }).join(" -> "), n = { kind: "table", id: "slurm-queue", title: "Slurm Jobs", subtitle: "Live sbatch & srun allocations (PD -> R -> CD / F)", columns: ["JobID", "Name", "Part", "Node", "GPUs", "State", "Exit"], rows: [...this.jobs].reverse().map((r) => ({ cells: [String(r.id), r.name, r.partition, r.nodelist, String(r.gpusPerNode * r.nodes), r.state, `${r.exitCode}:0`], tone: r.state === "CD" ? "good" : r.state === "F" || r.state === "CA" ? "bad" : "warn" })), emptyText: 'No Slurm jobs yet. Try "sbatch" or "srun -p gpu-a30 -G 1 --pty /bin/bash".' }, g = { kind: "fields", id: "shell-env", title: "Shell & Lmod State", subtitle: this.frames.length > 1 ? `Interactive compute allocation on ${this.host} (type "exit" to return to ${this.profile.loginHost})` : `Active shell on ${this.host} (sbatch jobs start a separate shell)`, fields: [{ key: "SESSION STACK", value: h, tone: this.frames.length > 1 ? "warn" : "neutral" }, { key: "HOST · CWD", value: `${this.host}:${this.cwd}`, tone: "neutral" }, { key: "LOADEDMODULES", value: i.length ? i.join(", ") : "(none loaded in active shell)", tone: i.length ? "good" : "neutral" }, { key: "CUDA_VISIBLE_DEVICES", value: this.env.CUDA_VISIBLE_DEVICES ? this.env.CUDA_VISIBLE_DEVICES : "(none on this shell)", tone: this.env.CUDA_VISIBLE_DEVICES ? "good" : "neutral" }, { key: "PATH", value: t.join(":"), sub: `${t.length} search directories`, tone: "neutral" }] }, d = { kind: "tree", id: "shared-fs", title: "Shared Storage (/home & /scratch)", subtitle: "Click any file to preview, or edit via nano / vim", entries: [{ path: this.profile.homeDir, kind: "dir" }, ...e, { path: this.profile.scratchDir, kind: "dir" }, ...s] };
    return [n, g, d];
  }
}
export {
  N as B,
  me as S,
  Z as h,
  L as p
};
