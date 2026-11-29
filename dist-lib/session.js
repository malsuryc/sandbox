function L(d, e) {
  return { name: d, trusted: !0, execute: e };
}
const Ce = { id: "hpc4-sandbox", name: "HPC4 Teaching Sandbox (Simulated)", loginHost: "login01", user: "cadet", homeDir: "/home/cadet", scratchDir: "/scratch/cadet", mounts: [{ path: "/home/cadet", label: "/home/cadet", quotaSummary: "200 GB quota · backed up (14d)", retentionSummary: "Keep source code, configs, and sbatch scripts here." }, { path: "/scratch/cadet", label: "/scratch/cadet", quotaSummary: "500 GB quota · high-speed parallel FS", retentionSummary: "60-day inactivity purge, not backed up. Write job outputs & datasets here." }, { path: "/opt/spack", label: "/opt/spack", quotaSummary: "Read-only shared software stack", retentionSummary: "Pre-built compilers, MPI, and CUDA toolkits activated via Lmod." }], nodes: [{ name: "login01", role: "login", cpuModel: "Intel(R) Xeon(R) Gold 6448Y", sockets: 1, coresPerSocket: 16, memoryMiB: 65536, caches: { l1d: "48 KiB (per core)", l1i: "32 KiB (per core)", l2: "2 MiB (per core)", l3: "60 MiB (per socket)" }, state: "idle" }, { name: "gpu01", role: "compute", partition: "gpu-a30", cpuModel: "Intel(R) Xeon(R) Gold 6448Y", sockets: 2, coresPerSocket: 32, memoryMiB: 524288, caches: { l1d: "48 KiB (per core)", l1i: "32 KiB (per core)", l2: "2 MiB (per core)", l3: "60 MiB (per socket)" }, gpu: { model: "NVIDIA A30", memoryMiB: 24576, count: 4 }, state: "idle" }, { name: "gpu02", role: "compute", partition: "gpu-a30", cpuModel: "Intel(R) Xeon(R) Gold 6448Y", sockets: 2, coresPerSocket: 32, memoryMiB: 524288, caches: { l1d: "48 KiB (per core)", l1i: "32 KiB (per core)", l2: "2 MiB (per core)", l3: "60 MiB (per socket)" }, gpu: { model: "NVIDIA A30", memoryMiB: 24576, count: 4 }, state: "idle" }, { name: "gpu03", role: "compute", partition: "gpu-4090d", cpuModel: "AMD EPYC 9354 32-Core Processor", sockets: 2, coresPerSocket: 32, memoryMiB: 524288, caches: { l1d: "32 KiB (per core)", l1i: "32 KiB (per core)", l2: "1 MiB (per core)", l3: "256 MiB (per socket)" }, gpu: { model: "NVIDIA GeForce RTX 4090 D", memoryMiB: 24576, count: 4 }, state: "idle" }, { name: "cpu01", role: "compute", partition: "cpu", cpuModel: "Intel(R) Xeon(R) Gold 6448Y", sockets: 2, coresPerSocket: 32, memoryMiB: 262144, caches: { l1d: "48 KiB (per core)", l1i: "32 KiB (per core)", l2: "2 MiB (per core)", l3: "60 MiB (per socket)" }, state: "idle" }], partitions: [{ name: "gpu-a30", default: !0, maxTimeMinutes: 1440, nodes: ["gpu01", "gpu02"], summary: "4× NVIDIA A30 (24 GB HBM2) · 64 cores · 512 GiB DDR5" }, { name: "gpu-4090d", maxTimeMinutes: 720, nodes: ["gpu03"], summary: "4× NVIDIA RTX 4090 D (24 GB GDDR6X) · 64 cores · 512 GiB DDR5" }, { name: "cpu", maxTimeMinutes: 2880, nodes: ["cpu01"], summary: "CPU-only compute · 64 cores · 256 GiB DDR5 (0 GPUs)" }], modules: [{ id: "gcc/13.2", family: "compiler", version: "13.2.0", default: !0, summary: "GNU Compiler Collection 13.2.0 (C, C++, gfortran)", prefix: "/opt/spack/gcc-13.2", prependPath: ["/opt/spack/gcc-13.2/bin"], prependLdLibraryPath: ["/opt/spack/gcc-13.2/lib64"], setenv: { CC: "/opt/spack/gcc-13.2/bin/gcc", CXX: "/opt/spack/gcc-13.2/bin/g++", FC: "/opt/spack/gcc-13.2/bin/gfortran" }, executables: [{ name: "gcc", script: `#!/bin/bash
if [ "$1" = "--version" ] || [ "$1" = "-V" ]; then
  echo "gcc (Spack GCC) 13.2.0"
  echo "Copyright (C) 2023 Free Software Foundation, Inc."
  exit 0
fi
__hpc_compiler_stub gcc 13.2.0 "$@"
` }, { name: "g++", script: `#!/bin/bash
if [ "$1" = "--version" ] || [ "$1" = "-V" ]; then
  echo "g++ (Spack GCC) 13.2.0"
  echo "Copyright (C) 2023 Free Software Foundation, Inc."
  exit 0
fi
__hpc_compiler_stub g++ 13.2.0 "$@"
` }] }, { id: "cuda/11.8", family: "cuda", version: "11.8.89", summary: "NVIDIA CUDA Toolkit 11.8 (legacy build)", prefix: "/opt/spack/cuda-11.8", prependPath: ["/opt/spack/cuda-11.8/bin"], prependLdLibraryPath: ["/opt/spack/cuda-11.8/lib64"], setenv: { CUDA_HOME: "/opt/spack/cuda-11.8" }, executables: [{ name: "nvcc", script: `#!/bin/bash
if [ "$1" = "--version" ] || [ "$1" = "-V" ]; then
  echo "nvcc: NVIDIA (R) Cuda compiler driver"
  echo "Cuda compilation tools, release 11.8, V11.8.89"
  exit 0
fi
__hpc_compiler_stub nvcc 11.8 "$@"
` }, { name: "vec_bench", script: `#!/bin/bash
__hpc_vec_bench --cuda-release 11.8 "$@"
` }] }, { id: "cuda/12.8", family: "cuda", version: "12.8.61", default: !0, summary: "NVIDIA CUDA Toolkit 12.8 + vec_bench bandwidth probe", prefix: "/opt/spack/cuda-12.8", prependPath: ["/opt/spack/cuda-12.8/bin"], prependLdLibraryPath: ["/opt/spack/cuda-12.8/lib64"], setenv: { CUDA_HOME: "/opt/spack/cuda-12.8" }, executables: [{ name: "nvcc", script: `#!/bin/bash
if [ "$1" = "--version" ] || [ "$1" = "-V" ]; then
  echo "nvcc: NVIDIA (R) Cuda compiler driver"
  echo "Cuda compilation tools, release 12.8, V12.8.61"
  echo "Build cuda_12.8.r12.8/compiler.35404655_0"
  exit 0
fi
__hpc_compiler_stub nvcc 12.8 "$@"
` }, { name: "vec_bench", script: `#!/bin/bash
__hpc_vec_bench --cuda-release 12.8 "$@"
` }] }, { id: "openmpi/5.0", family: "mpi", version: "5.0.5", default: !0, summary: "Open MPI 5.0.5 with Slurm PMI2/PMIx launcher support", prefix: "/opt/spack/openmpi-5.0", prependPath: ["/opt/spack/openmpi-5.0/bin"], prependLdLibraryPath: ["/opt/spack/openmpi-5.0/lib"], setenv: { MPI_HOME: "/opt/spack/openmpi-5.0", MPICC: "/opt/spack/openmpi-5.0/bin/mpicc", MPICXX: "/opt/spack/openmpi-5.0/bin/mpicxx", MPIFC: "/opt/spack/openmpi-5.0/bin/mpifort" }, executables: [{ name: "mpirun", script: `#!/bin/bash
if [ "$1" = "--version" ] || [ "$1" = "-V" ]; then
  echo "mpirun (Open MPI) 5.0.5"
  exit 0
fi
__hpc_mpirun "$@"
` }, { name: "mpiexec", script: `#!/bin/bash
if [ "$1" = "--version" ] || [ "$1" = "-V" ]; then
  echo "mpiexec (Open MPI) 5.0.5"
  exit 0
fi
__hpc_mpirun "$@"
` }, { name: "mpicc", script: `#!/bin/bash
if [ "$1" = "--version" ] || [ "$1" = "-V" ]; then
  echo "gcc (Spack GCC / Open MPI 5.0.5 wrapper) 13.2.0"
  exit 0
fi
__hpc_compiler_stub mpicc 5.0.5 "$@"
` }, { name: "mpicxx", script: `#!/bin/bash
if [ "$1" = "--version" ] || [ "$1" = "-V" ]; then
  echo "g++ (Spack GCC / Open MPI 5.0.5 wrapper) 13.2.0"
  exit 0
fi
__hpc_compiler_stub mpicxx 5.0.5 "$@"
` }] }], initialProcesses: [{ pid: 1042, user: "cadet", cpu: 0.1, memoryMiB: 14, command: "-bash" }, { pid: 1188, user: "root", cpu: 0.2, memoryMiB: 32, command: " munged" }] }, H = "/usr/local/bin:/usr/bin:/bin";
function Me(d) {
  return typeof d.get == "function";
}
function ee(d) {
  const e = Me(d) ? d.get("LOADEDMODULES") : d.LOADEDMODULES;
  return e ? e.split(":").map((s) => s.trim()).filter(Boolean) : [];
}
function q(d) {
  return `'${d.replace(/'/g, "'\\''")}'`;
}
const we = `# Lmod shell initialization (/etc/profile.d/lmod.sh)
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
function Se(d) {
  const e = ["-- -*- lua -*-", `-- Modulefile for ${d.id}`, `help([[${d.summary}]])`, `whatis("Name: ${d.family}")`, `whatis("Version: ${d.version}")`, `family("${d.family}")`];
  for (const s of d.prependPath ?? []) e.push(`prepend_path("PATH", "${s}")`);
  for (const s of d.prependLdLibraryPath ?? []) e.push(`prepend_path("LD_LIBRARY_PATH", "${s}")`);
  e.push(`prepend_path("CMAKE_PREFIX_PATH", "${d.prefix}")`);
  for (const [s, n] of Object.entries(d.setenv ?? {})) e.push(`setenv("${s}", "${n}")`);
  return `${e.join(`
`)}
`;
}
async function Pe(d, e) {
  await d.mkdir("/etc/profile.d", { recursive: !0 }), await d.writeFile("/etc/profile.d/lmod.sh", we);
  for (const s of e.modules) {
    const n = `/etc/modulefiles/${s.id}.lua`, t = n.lastIndexOf("/");
    await d.mkdir(n.slice(0, t), { recursive: !0 }), await d.writeFile(n, Se(s)), await d.mkdir(`${s.prefix}/bin`, { recursive: !0 });
    for (const b of s.executables ?? []) {
      const u = `${s.prefix}/bin/${b.name}`;
      await d.writeFile(u, b.script), await d.chmod(u, 493);
    }
  }
}
function xe(d, e) {
  const s = d.modules.find((t) => t.id === e);
  if (s) return s;
  const n = d.modules.filter((t) => t.id.split("/")[0] === e || t.family === e);
  if (n.length) return n.find((t) => t.default) ?? n.at(-1);
}
function de(d, e, s, n) {
  const t = xe(d, n);
  if (!t) return { ok: !1, stderr: `Lmod has detected the following error: The following module(s) are unknown: "${n}"
Try "module avail" to view available modules.
` };
  const b = e.findIndex((u) => {
    const v = d.modules.find((g) => g.id === u);
    return v && v.family === t.family && v.id !== t.id;
  });
  if (b >= 0) {
    const u = e[b];
    e[b] = t.id, s.push(`Lmod is automatically replacing "${u}" with "${t.id}".`);
  } else e.includes(t.id) || e.push(t.id);
  return { ok: !0 };
}
function K(d, e, s) {
  const n = ee(e).map((o) => d.modules.find((a) => a.id === o)).filter((o) => !!o), t = s.map((o) => d.modules.find((a) => a.id === o)).filter((o) => !!o), b = new Set(d.modules.flatMap((o) => o.prependPath ?? [])), u = new Set(d.modules.flatMap((o) => o.prependLdLibraryPath ?? [])), v = (e.get("PATH") || H).split(":").filter((o) => o && !b.has(o)), g = [...[...t].reverse().flatMap((o) => o.prependPath ?? []), ...v].join(":") || H, l = (e.get("LD_LIBRARY_PATH") || "").split(":").filter((o) => o && !u.has(o)), r = [...[...t].reverse().flatMap((o) => o.prependLdLibraryPath ?? []), ...l].filter(Boolean).join(":"), h = [`export PATH=${q(g)}`];
  r ? h.push(`export LD_LIBRARY_PATH=${q(r)}`) : h.push("unset LD_LIBRARY_PATH");
  const x = new Set(n.map((o) => o.prefix)), p = (e.get("CMAKE_PREFIX_PATH") || "").split(":").filter((o) => o && !x.has(o)), m = [...t].reverse().map((o) => o.prefix), f = [.../* @__PURE__ */ new Set([...m, ...p])].filter(Boolean).join(":");
  f ? h.push(`export CMAKE_PREFIX_PATH=${q(f)}`) : h.push("unset CMAKE_PREFIX_PATH");
  const $ = /* @__PURE__ */ new Set();
  for (const o of n) for (const a of Object.keys(o.setenv ?? {})) $.add(a);
  const i = /* @__PURE__ */ new Map();
  for (const o of t) for (const [a, c] of Object.entries(o.setenv ?? {})) $.delete(a), i.set(a, c);
  for (const o of $) h.push(`unset ${o}`);
  for (const [o, a] of i) h.push(`export ${o}=${q(a)}`);
  return t.length ? (h.push(`export LOADEDMODULES=${q(t.map((o) => o.id).join(":"))}`), h.push(`export _LMFILES_=${q(t.map((o) => `/etc/modulefiles/${o.id}.lua`).join(":"))}`)) : (h.push("unset LOADEDMODULES"), h.push("unset _LMFILES_")), `${h.join(`
`)}
`;
}
function ye(d, e) {
  return L("__lmod_eval", async (s, n) => {
    const t = s[0] ?? "avail", b = s.slice(1), u = ee(n.env);
    if (t === "--help" || t === "-h" || t === "help") return { stdout: ["Modules based on Lua: Lmod (HPC4 Sandbox)", "Usage:", "  module avail [pattern]       List available software modules", "  module list                  List currently loaded modules", "  module load <name> [...]     Activate module(s) in current shell", "  module unload <name> [...]   Remove module(s) from current shell", "  module swap <old> <new>      Replace one module version with another", "  module purge                 Unload all modules", "  module show <name>           Display environment changes for a module", "  module spider [pattern]      Search module descriptions", '  ml [subcommand | [-]name...] Shorthand: "ml" lists, "ml av" searches, "ml foo -bar" loads/unloads', ""].join(`
`), stderr: "", exitCode: 0 };
    if (t === "avail" || t === "av") {
      const v = b[0]?.toLowerCase(), g = d.modules.filter((l) => !v || l.id.toLowerCase().includes(v) || l.summary.toLowerCase().includes(v));
      return g.length ? { stdout: ["------------------------- /etc/modulefiles -------------------------", ...g.map((l) => {
        const r = [l.default ? "D" : "", u.includes(l.id) ? "L" : ""].filter(Boolean).join(","), h = r ? ` (${r})` : "";
        return `   ${(l.id + h).padEnd(22)} ${l.summary}`;
      }), "", "  Where: D = Default module, L = Currently loaded", ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: "", stderr: `No modules matching "${b[0]}" found in /etc/modulefiles.
`, exitCode: 1 };
    }
    if (t === "spider") {
      const v = b[0]?.toLowerCase();
      return { stdout: ["----------------------------------------------------------------------------", "  Spack / Lmod Software Stack:", "----------------------------------------------------------------------------", ...d.modules.filter((g) => !v || g.id.toLowerCase().includes(v) || g.summary.toLowerCase().includes(v)).map((g) => `  ${g.id.padEnd(16)} : ${g.summary} (${g.prefix})`), ""].join(`
`), stderr: "", exitCode: 0 };
    }
    if (t === "list") return u.length ? { stdout: ["Currently Loaded Modules:", ...u.map((v, g) => `  ${g + 1}) ${v}`), ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: `No modules loaded
`, stderr: "", exitCode: 0 };
    if (t === "show" || t === "display") {
      const v = b[0];
      if (!v) return { stdout: "", stderr: `Lmod error: module show requires a module name.
`, exitCode: 1 };
      const g = xe(d, v);
      return g ? { stdout: ["-------------------------------------------------------------------", `   /etc/modulefiles/${g.id}.lua:`, "-------------------------------------------------------------------", Se(g).trimEnd(), ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: "", stderr: `Lmod has detected the following error: Unable to find module "${v}".
`, exitCode: 1 };
    }
    if (t === "purge" || t === "reset") return { stdout: K(d, n.env, []), stderr: "", exitCode: 0 };
    if (t === "unload" || t === "rm" || t === "del") {
      if (!b.length) return { stdout: "", stderr: `Lmod error: specify at least one module to unload.
`, exitCode: 1 };
      const v = u.filter((g) => !b.some((l) => g === l || g.startsWith(`${l}/`)));
      return { stdout: K(d, n.env, v), stderr: "", exitCode: 0 };
    }
    if (t === "swap" || t === "switch") {
      if (b.length < 2) return { stdout: "", stderr: `Usage: module swap <old-module> <new-module>
`, exitCode: 1 };
      const [v, g] = b, l = (p) => {
        if (p === v || p.startsWith(`${v}/`)) return !0;
        const m = d.modules.find((f) => f.id === p);
        return !!(m && m.family === v);
      };
      if (!u.some(l)) return { stdout: "", stderr: `Lmod has detected the following error: Unable to swap "${v}": module is not currently loaded.
`, exitCode: 1 };
      const r = u.filter((p) => !l(p)), h = [], x = de(d, r, h, g);
      return x.ok ? { stdout: K(d, n.env, r), stderr: h.length ? `${h.join(`
`)}
` : "", exitCode: 0 } : { stdout: "", stderr: x.stderr, exitCode: 1 };
    }
    if (t === "load" || t === "add") {
      if (!b.length) return { stdout: "", stderr: `Lmod error: module load requires at least one module name.
`, exitCode: 1 };
      const v = [...u], g = [];
      for (const l of b) {
        const r = de(d, v, g, l);
        if (!r.ok) return { stdout: "", stderr: r.stderr, exitCode: 1 };
      }
      return { stdout: K(d, n.env, v), stderr: g.length ? `${g.join(`
`)}
` : "", exitCode: 0 };
    }
    if (t === "ml") {
      let v = [...u];
      const g = [];
      for (const l of b) {
        if (l === "-" || l.startsWith("--")) return { stdout: "", stderr: `Lmod error: unknown option "${l}". Try "ml --help".
`, exitCode: 1 };
        if (l.startsWith("-")) {
          const h = l.slice(1);
          v = v.filter((x) => x !== h && !x.startsWith(`${h}/`));
          continue;
        }
        const r = de(d, v, g, l);
        if (!r.ok) return { stdout: "", stderr: r.stderr, exitCode: 1 };
      }
      return { stdout: K(d, n.env, v), stderr: g.length ? `${g.join(`
`)}
` : "", exitCode: 0 };
    }
    return { stdout: "", stderr: `Lmod error: unknown subcommand "${t}". Try "module --help".
`, exitCode: 1 };
  });
}
function he(d) {
  const e = /^(\d+)\s*([kmgKMG]?)[bB]?$/.exec(d.trim());
  if (!e) return null;
  const s = Number.parseInt(e[1], 10), n = (e[2] || "M").toUpperCase();
  return n === "K" ? Math.max(1, Math.round(s / 1024)) : n === "G" ? s * 1024 : s;
}
function me(d) {
  const e = d.split(":");
  if (e[0] !== "gpu") return null;
  const s = e.at(-1);
  if (s === "gpu") return 1;
  const n = Number.parseInt(s, 10);
  return Number.isFinite(n) && n >= 0 ? n : null;
}
function te(d, e) {
  const s = [];
  for (let n = 0; n < d.length; n++) {
    const t = d[n], b = () => d[++n];
    if (t === "--") {
      s.push(...d.slice(n + 1));
      break;
    }
    if (t === "-p" || t === "--partition") {
      const u = b();
      if (!u) return { rest: s, error: `${t} requires a partition name` };
      e.partition = u, e.explicitPartition = !0;
    } else if (t.startsWith("--partition=")) e.partition = t.slice(12), e.explicitPartition = !0;
    else if (t === "-N" || t === "--nodes") {
      const u = Number.parseInt(b() ?? "", 10);
      if (!Number.isFinite(u) || u < 1) return { rest: s, error: "invalid --nodes count" };
      e.nodes = u;
    } else if (t.startsWith("--nodes=")) {
      const u = Number.parseInt(t.slice(8), 10);
      if (!Number.isFinite(u) || u < 1) return { rest: s, error: "invalid --nodes count" };
      e.nodes = u;
    } else if (t === "-c" || t === "--cpus-per-task") {
      const u = Number.parseInt(b() ?? "", 10);
      if (!Number.isFinite(u) || u < 1) return { rest: s, error: "invalid --cpus-per-task count" };
      e.cpusPerTask = u, e.explicitCpusPerTask = !0;
    } else if (t.startsWith("--cpus-per-task=")) {
      const u = Number.parseInt(t.slice(16), 10);
      if (!Number.isFinite(u) || u < 1) return { rest: s, error: "invalid --cpus-per-task count" };
      e.cpusPerTask = u, e.explicitCpusPerTask = !0;
    } else if (t === "-G" || t === "--gpus" || t === "--gpus-per-node") {
      const u = Number.parseInt(b() ?? "", 10);
      if (!Number.isFinite(u) || u < 0) return { rest: s, error: `invalid ${t} count` };
      e.gpusPerNode = u, e.explicitGpus = !0;
    } else if (t.startsWith("--gpus-per-node=")) {
      const u = Number.parseInt(t.slice(16), 10);
      if (!Number.isFinite(u) || u < 0) return { rest: s, error: "invalid --gpus-per-node count" };
      e.gpusPerNode = u, e.explicitGpus = !0;
    } else if (t.startsWith("--gpus=")) {
      const u = Number.parseInt(t.slice(7), 10);
      if (!Number.isFinite(u) || u < 0) return { rest: s, error: "invalid --gpus count" };
      e.gpusPerNode = u, e.explicitGpus = !0;
    } else if (t.startsWith("--gres=")) {
      const u = me(t.slice(7));
      if (u === null) return { rest: s, error: `unsupported --gres specification "${t}"` };
      e.gpusPerNode = u, e.explicitGpus = !0;
    } else if (t === "--gres") {
      const u = me(b() ?? "");
      if (u === null) return { rest: s, error: "unsupported --gres specification" };
      e.gpusPerNode = u, e.explicitGpus = !0;
    } else if (t === "--mem") {
      const u = he(b() ?? "");
      if (u === null) return { rest: s, error: "invalid --mem specification" };
      e.memoryMiB = u;
    } else if (t.startsWith("--mem=")) {
      const u = he(t.slice(6));
      if (u === null) return { rest: s, error: "invalid --mem specification" };
      e.memoryMiB = u;
    } else if (t === "-t" || t === "--time") {
      const u = b();
      if (!u) return { rest: s, error: "--time requires a value" };
      e.timeLimit = u;
    } else if (t.startsWith("--time=")) e.timeLimit = t.slice(7);
    else if (t === "-J" || t === "--job-name") {
      const u = b();
      if (!u) return { rest: s, error: "--job-name requires a value" };
      e.jobName = u;
    } else if (t.startsWith("--job-name=")) e.jobName = t.slice(11);
    else if (t === "-o" || t === "--output") {
      const u = b();
      if (!u) return { rest: s, error: "--output requires a path" };
      e.outputPattern = u;
    } else if (t.startsWith("--output=")) e.outputPattern = t.slice(9);
    else if (t === "-e" || t === "--error") {
      const u = b();
      if (!u) return { rest: s, error: "--error requires a path" };
      e.errorPattern = u;
    } else if (t.startsWith("--error=")) e.errorPattern = t.slice(8);
    else if (t === "-D" || t === "--chdir") {
      const u = b();
      if (!u) return { rest: s, error: "--chdir requires a directory" };
      e.chdir = u;
    } else if (t.startsWith("--chdir=")) e.chdir = t.slice(8);
    else if (t === "--cpu-bind") {
      const u = b();
      if (!u) return { rest: s, error: "--cpu-bind requires a policy" };
      e.cpuBind = u;
    } else if (t.startsWith("--cpu-bind=")) e.cpuBind = t.slice(11);
    else if (t.startsWith("--export=")) e.exportAll = t.slice(9).toUpperCase() === "ALL";
    else {
      if (t.startsWith("-") && s.length === 0) return { rest: s, error: `unrecognized option "${t}"` };
      s.push(...d.slice(n));
      break;
    }
  }
  return { rest: s };
}
function ke(d) {
  return (d.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) ?? []).map((e) => e.replace(/^['"]|['"]$/g, ""));
}
function Ne(d) {
  const e = d.split(/\r?\n/), s = !!e[0]?.startsWith("#!"), n = [];
  for (let t = 0; t < e.length; t++) {
    const b = e[t].trim();
    if (!(t === 0 && b.startsWith("#!")) && b) {
      if (b.startsWith("#SBATCH")) {
        const u = b.slice(7).trim();
        u && n.push(ke(u));
        continue;
      }
      if (!b.startsWith("#")) break;
    }
  }
  return { directives: n, hasShebang: s };
}
function X(d, e, s, n) {
  const t = d.replace(/%j/g, String(n.jobId)).replace(/%x/g, n.jobName).replace(/%N/g, n.node).replace(/%u/g, n.user);
  return s.resolvePath(e, t);
}
function ce(d) {
  const e = d.lastIndexOf("/");
  return e >= 0 ? d.slice(e + 1) : d;
}
function le(d) {
  const e = d.lastIndexOf("/");
  return e <= 0 ? "/" : d.slice(0, e);
}
const _e = ["down", "alloc", "mix", "idle"], Ie = { idle: "IDLE", mix: "MIXED", alloc: "ALLOCATED", down: "DOWN" };
function Y(d) {
  if (d.length === 0) return "";
  if (d.length === 1) return d[0];
  const e = d.map((n) => /^([a-zA-Z0-9_-]*?)(\d+)$/.exec(n)), s = e[0]?.[1];
  return s !== void 0 && e.every((n) => n && n[1] === s) ? `${s}[${e.map((n) => n[2]).join(",")}]` : d.join(",");
}
function W(d) {
  const e = d.trim();
  if (!e) return [];
  const s = [];
  let n = 0, t = 0;
  for (let u = 0; u < e.length; u++) {
    const v = e[u];
    v === "[" ? n++ : v === "]" ? n = Math.max(0, n - 1) : v === "," && n === 0 && (s.push(e.slice(t, u).trim()), t = u + 1);
  }
  s.push(e.slice(t).trim());
  const b = [];
  for (const u of s) {
    if (!u) continue;
    const v = /^([a-zA-Z0-9_-]*?)\[([^\]]+)\]$/.exec(u);
    if (!v) {
      b.push(u);
      continue;
    }
    const g = v[1], l = v[2];
    for (const r of l.split(",")) {
      const h = r.trim();
      if (!h) continue;
      const x = /^(\d+)-(\d+)$/.exec(h);
      if (x) {
        const p = Number.parseInt(x[1], 10), m = Number.parseInt(x[2], 10), f = x[1].length;
        if (p <= m && m - p <= 1024) {
          for (let $ = p; $ <= m; $++) b.push(`${g}${String($).padStart(f, "0")}`);
          continue;
        }
      }
      b.push(`${g}${h}`);
    }
  }
  return b;
}
class Be {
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
    for (const n of this.jobGpuIndices.keys()) n.startsWith(s) && this.jobGpuIndices.delete(n);
  }
  assignJobResources(e, s, n) {
    if (this.clearJobResources(e), !(n <= 0)) for (const t of s) {
      const b = /* @__PURE__ */ new Set();
      for (const g of this.jobs) {
        if (g.id === e || g.state !== "R" || !W(g.nodelist).includes(t.name)) continue;
        const l = this.jobGpuIndices.get(`${g.id}:${t.name}`);
        if (l) for (const r of l) b.add(r);
        else for (let r = 0; r < g.gpusPerNode; r++) b.add(r);
      }
      const u = t.gpu?.count ?? n, v = [];
      for (let g = 0; g < u && v.length < n; g++) b.has(g) || v.push(g);
      for (let g = 0; v.length < n; g++) v.includes(g) || v.push(g);
      this.jobGpuIndices.set(`${e}:${t.name}`, v);
    }
  }
  getJobVisibleGpus(e, s) {
    const n = this.jobGpuIndices.get(`${e}:${s}`);
    if (n) return n.join(",");
    const t = this.jobs.find((b) => b.id === e);
    return !t || t.gpusPerNode <= 0 ? "" : Array.from({ length: t.gpusPerNode }, (b, u) => String(u)).join(",");
  }
  getNodeUsage(e, s) {
    let n = 0, t = 0, b = 0, u = 0;
    for (const v of this.jobs) v.state === "R" && (s !== void 0 && v.id === s || W(v.nodelist).includes(e) && (n += 1, t += v.cpusPerTask, b += v.gpusPerNode, u += v.memoryMiB));
    return { runningJobs: n, cpus: t, gpus: b, memoryMiB: u };
  }
  getNodeAllocatedMemoryMiB(e) {
    return this.getNodeUsage(e).memoryMiB;
  }
  effectiveNodeState(e) {
    const s = e.state ?? "idle";
    if (s === "down") return "down";
    if (s === "alloc") return "alloc";
    const n = this.getNodeUsage(e.name), t = e.sockets * e.coresPerSocket, b = e.gpu?.count ?? 0;
    return n.cpus >= t || b > 0 && n.gpus >= b || n.memoryMiB >= e.memoryMiB ? "alloc" : n.runningJobs > 0 || s === "mix" ? "mix" : "idle";
  }
  resolveAllocation(e, s, n, t, b, u = !1, v) {
    const g = this.opts.profile.partitions.find((i) => i.name === e);
    if (!g) return { error: `invalid partition specified: ${e} (available: ${this.opts.profile.partitions.map((i) => i.name).join(", ")})` };
    if (s > g.nodes.length) return { error: `Requested node count (${s}) exceeds partition "${g.name}" capacity (${g.nodes.length})` };
    const l = g.nodes.map((i) => this.opts.profile.nodes.find((o) => o.name === i)).filter((i) => i !== void 0 && i.state !== "down"), r = l[0];
    if (!r) return { error: `No nodes available in partition "${g.name}"` };
    if (s > l.length) return { error: `Requested node count (${s}) exceeds available up nodes in partition "${g.name}" (${l.length})` };
    const h = l.filter((i) => n <= i.sockets * i.coresPerSocket);
    if (h.length < s) {
      const i = r.sockets * r.coresPerSocket;
      return { error: `Requested --cpus-per-task=${n} exceeds ${r.name} capacity (${i} CPUs)` };
    }
    const x = h.filter((i) => t <= (i.gpu?.count ?? 0));
    if (x.length < s) {
      const i = r.gpu?.count ?? 0;
      return { error: `Requested --gpus-per-node=${t} unavailable in partition "${g.name}" (${r.name} has ${i} GPUs)` };
    }
    const p = x.filter((i) => (b ?? Math.min(16384, i.memoryMiB)) <= i.memoryMiB);
    if (p.length < s) return { error: `Requested --mem=${b ?? Math.min(16384, r.memoryMiB)}M exceeds ${r.name} memory (${r.memoryMiB}M)` };
    const m = p.filter((i) => {
      const o = this.getNodeUsage(i.name, v);
      if (v === void 0 && this.effectiveNodeState(i) === "alloc") return !1;
      const a = i.sockets * i.coresPerSocket - o.cpus, c = (i.gpu?.count ?? 0) - o.gpus, S = b ?? Math.min(16384, i.memoryMiB), w = i.memoryMiB - o.memoryMiB;
      return a >= n && c >= t && w >= S;
    });
    if (m.sort((i, o) => {
      const a = this.effectiveNodeState(i) === "idle" ? 0 : 1, c = this.effectiveNodeState(o) === "idle" ? 0 : 1;
      return a - c;
    }), m.length < s) {
      if (u) return { error: `Requested resources are currently busy in partition "${g.name}" (${m.length}/${s} eligible node${s === 1 ? "" : "s"} free)` };
      const i = p.slice(0, s), o = b ?? Math.min(16384, i[0].memoryMiB);
      return { partition: g, nodes: i, memMiB: o };
    }
    const f = m.slice(0, s), $ = b ?? Math.min(16384, f[0].memoryMiB);
    return { partition: g, nodes: f, memMiB: $ };
  }
  waitDelay(e) {
    return e <= 0 ? Promise.resolve() : new Promise((s) => {
      const n = setTimeout(() => {
        this.timers.delete(n), s();
      }, e);
      this.timers.add(n);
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
    const n = this.jobs.find((t) => t.id === e);
    !n || n.state !== "R" && n.state !== "PD" || (this.clearJobResources(e), n.exitCode = s, n.elapsedSeconds = Math.max(1, Math.round((Date.now() - n.submittedAtMs) / 1e3)), n.state = s === 0 ? "CD" : "F", n.reason = s === 0 ? "None" : "NonZeroExitCode", this.opts.onStateChange?.());
  }
  scheduleJobExecution(e, s, n, t, b, u, v) {
    const g = (async () => {
      const l = this.opts.pendingDelayMs ?? 350, r = this.opts.runDelayMs ?? 550;
      if (await this.waitDelay(l), this.cancelledIds.has(e.id)) return;
      const h = this.resolveAllocation(e.partition, e.nodes, e.cpusPerTask, e.gpusPerNode, e.memoryMiB, !1), x = "error" in h ? W(e.nodelist).map((C) => this.opts.profile.nodes.find((N) => N.name === C)).filter((C) => !!C) : h.nodes, p = x[0]?.name ?? W(e.nodelist)[0] ?? e.nodelist;
      e.nodelist = x.length ? Y(x.map((C) => C.name)) : e.nodelist;
      const m = { jobId: e.id, jobName: e.name, node: p, user: this.opts.profile.user }, f = X(u, e.workDir, this.opts.fs, m), $ = v ? X(v, e.workDir, this.opts.fs, m) : f;
      e.stdoutPath = f, e.stderrPath = $, this.assignJobResources(e.id, x, e.gpusPerNode), e.state = "R", e.reason = "None", this.opts.onStateChange?.();
      const i = this.getJobVisibleGpus(e.id, p), o = { HOME: this.opts.profile.homeDir, USER: this.opts.profile.user, LOGNAME: this.opts.profile.user, SHELL: "/bin/bash", PATH: H, HOSTNAME: p, PWD: e.workDir, SCRATCH: this.opts.profile.scratchDir, SLURM_CLUSTER_NAME: this.opts.profile.id, SLURM_JOB_ID: String(e.id), SLURM_JOBID: String(e.id), SLURM_JOB_NAME: e.name, SLURM_JOB_PARTITION: e.partition, SLURM_JOB_NODELIST: e.nodelist, SLURM_NODELIST: e.nodelist, SLURM_NNODES: String(e.nodes), SLURM_CPUS_PER_TASK: String(e.cpusPerTask), SLURM_MEM_PER_NODE: String(e.memoryMiB), SLURM_SUBMIT_DIR: e.workDir, SLURM_GPUS_ON_NODE: String(e.gpusPerNode), CUDA_VISIBLE_DEVICES: i };
      if (b) {
        for (const [C, N] of t.entries()) C !== "?" && !(C in o) && (o[C] = N);
        t.has("PATH") && (o.PATH = t.get("PATH"));
      }
      const a = le(e.stdoutPath), c = le(e.stderrPath), S = await this.opts.fs.exists(a), w = await this.opts.fs.exists(c);
      if (!S || !w) {
        const C = S ? c : a;
        this.clearJobResources(e.id), e.state = "F", e.exitCode = 1, e.elapsedSeconds = 1, e.reason = `MissingOutputDir(${C})`, this.opts.onStateChange?.();
        return;
      }
      if (await this.waitDelay(r), this.cancelledIds.has(e.id)) {
        this.clearJobResources(e.id);
        return;
      }
      const M = await this.opts.executeOnCompute({ scriptBody: s, scriptArgs: n, cwd: e.workDir, env: o });
      this.clearJobResources(e.id), !this.cancelledIds.has(e.id) && (e.stdoutPath === e.stderrPath ? await this.opts.fs.writeFile(e.stdoutPath, `${M.stdout}${M.stderr}`) : (await this.opts.fs.writeFile(e.stdoutPath, M.stdout), await this.opts.fs.writeFile(e.stderrPath, M.stderr)), e.exitCode = M.exitCode, e.elapsedSeconds = Math.max(1, Math.round((l + r) / 1e3) || 2), e.loadedModulesAtFinish = ee(M.env), e.state = M.exitCode === 0 ? "CD" : "F", e.reason = M.exitCode === 0 ? "None" : "NonZeroExitCode", this.opts.onStateChange?.());
    })();
    this.inFlight.add(g), g.finally(() => {
      this.inFlight.delete(g);
    });
  }
  createCommands() {
    const e = L("sinfo", async (g) => {
      if (this.opts.onCommandInspect?.("sinfo"), g.includes("-h") || g.includes("--help")) return { stdout: ["Usage: sinfo [-N] [-l] [-p <partition>] [-n <nodelist>]", "  -N, --Node               Node-centric format (one line per compute node)", "  -l, --long               Include CPU, memory, and GPU GRES columns", "  -p, --partition=<list>   Filter by partition name(s)", "  -n, --nodes=<nodelist>   Filter by node name(s) or hostlist (e.g. gpu[01,02])", ""].join(`
`), stderr: "", exitCode: 0 };
      let l = !1, r = null, h = null;
      for (let p = 0; p < g.length; p++) {
        const m = g[p];
        if (m === "--Node" || m === "--long" || /^-[Nl]+$/.test(m)) l = !0;
        else if (m === "-p" || m === "--partition") {
          const f = g[++p];
          if (!f) return { stdout: "", stderr: `sinfo: error: ${m} requires a partition name
`, exitCode: 1 };
          r = new Set(f.split(",").map(($) => $.replace(/\*$/, "").trim()).filter(Boolean));
        } else if (m.startsWith("--partition=")) {
          const f = m.slice(12);
          r = new Set(f.split(",").map(($) => $.replace(/\*$/, "").trim()).filter(Boolean));
        } else if (m === "-n" || m === "--nodes") {
          const f = g[++p];
          if (!f) return { stdout: "", stderr: `sinfo: error: ${m} requires a nodelist
`, exitCode: 1 };
          h = new Set(W(f));
        } else m.startsWith("--nodes=") && (h = new Set(W(m.slice(8))));
      }
      if (l) return { stdout: ["NODELIST   NODES PARTITION       STATE CPUS    MEMORY GRES", ...this.opts.profile.nodes.filter((p) => !(p.role !== "compute" || r && (!p.partition || !r.has(p.partition)) || h && !h.has(p.name))).map((p) => {
        const m = p.sockets * p.coresPerSocket, f = this.effectiveNodeState(p), $ = p.gpu ? `gpu:${p.gpu.model.includes("4090") ? "4090d" : "a30"}:${p.gpu.count}` : "(null)";
        return `${p.name.padEnd(10)} ${"1".padStart(5)} ${(p.partition ?? "-").padEnd(15)} ${f.padEnd(5)} ${String(m).padStart(4)} ${String(p.memoryMiB).padStart(9)} ${$}`;
      }), ""].join(`
`), stderr: "", exitCode: 0 };
      const x = ["PARTITION  AVAIL   TIMELIMIT  NODES  STATE NODELIST"];
      for (const p of this.opts.profile.partitions) {
        if (r && !r.has(p.name)) continue;
        const m = p.nodes.filter((a) => !h || h.has(a)).map((a) => this.opts.profile.nodes.find((c) => c.name === a)).filter((a) => !!a);
        if (!m.length) continue;
        const f = p.default ? `${p.name}*` : p.name, $ = Math.floor(p.maxTimeMinutes / 60), i = $ >= 24 ? `${Math.floor($ / 24)}-${String($ % 24).padStart(2, "0")}:00:00` : `${String($).padStart(2, "0")}:00:00`, o = /* @__PURE__ */ new Map();
        for (const a of m) {
          const c = this.effectiveNodeState(a), S = o.get(c) ?? [];
          S.push(a.name), o.set(c, S);
        }
        for (const a of _e) {
          const c = o.get(a);
          if (!c?.length) continue;
          const S = Y(c);
          x.push(`${f.padEnd(10)} ${"up".padEnd(6)} ${i.padStart(10)}  ${String(c.length).padStart(5)}  ${a.padStart(5)} ${S}`);
        }
      }
      return x.push(""), { stdout: x.join(`
`), stderr: "", exitCode: 0 };
    }), s = L("squeue", async (g) => (this.opts.onCommandInspect?.("squeue"), g.includes("--help") || g.includes("-h") ? { stdout: `Usage: squeue [-u user] [-j jobid]
Shows queued (PD) and running (R) jobs. Use "sacct" for completed jobs.
`, stderr: "", exitCode: 0 } : { stdout: ["             JOBID PARTITION     NAME     USER ST       TIME  NODES NODELIST(REASON)", ...this.jobs.filter((l) => l.state === "PD" || l.state === "R").map((l) => {
      const r = l.state === "PD" ? "0:00" : `0:${String(Math.max(1, l.elapsedSeconds)).padStart(2, "0")}`, h = l.state === "PD" ? `(${l.reason})` : l.nodelist;
      return `${String(l.id).padStart(18)} ${l.partition.padStart(9)} ${l.name.slice(0, 8).padStart(8)} ${l.user.padStart(8)} ${l.state.padStart(2)} ${r.padStart(10)} ${String(l.nodes).padStart(6)} ${h}`;
    }), ""].join(`
`), stderr: "", exitCode: 0 })), n = L("sacct", async () => {
      this.opts.onCommandInspect?.("sacct");
      const g = { PD: "PENDING", R: "RUNNING", CD: "COMPLETED", F: "FAILED", CA: "CANCELLED" };
      return { stdout: ["JobID           JobName  Partition  AllocGPUS      State ExitCode", "------------ ---------- ---------- ---------- ---------- --------", ...this.jobs.map((l) => `${String(l.id).padEnd(12)} ${l.name.slice(0, 10).padEnd(10)} ${l.partition.padEnd(10)} ${String(l.gpusPerNode * l.nodes).padStart(10)} ${g[l.state].padEnd(10)} ${`${l.exitCode}:0`.padStart(8)}`), ""].join(`
`), stderr: "", exitCode: 0 };
    }), t = L("scancel", async (g) => {
      if (!g.length) return { stdout: "", stderr: `scancel: error: Specify a job ID or -u <user>
`, exitCode: 1 };
      if (g.includes("-u") || g.includes("--me")) {
        for (const l of this.jobs) (l.state === "PD" || l.state === "R") && (this.cancelledIds.add(l.id), this.clearJobResources(l.id), l.state = "CA", l.reason = "CancelledByUser", this.opts.onCancelInteractiveJob?.(l.id));
        return this.opts.onStateChange?.(), { stdout: "", stderr: "", exitCode: 0 };
      }
      for (const l of g) {
        const r = Number.parseInt(l, 10), h = this.jobs.find((x) => x.id === r);
        if (!h) return { stdout: "", stderr: `scancel: error: Kill job error on job id ${l}: Invalid job id specified
`, exitCode: 1 };
        (h.state === "PD" || h.state === "R") && (this.cancelledIds.add(h.id), this.clearJobResources(h.id), h.state = "CA", h.reason = "CancelledByUser", this.opts.onCancelInteractiveJob?.(h.id));
      }
      return this.opts.onStateChange?.(), { stdout: "", stderr: "", exitCode: 0 };
    }), b = L("scontrol", async (g) => {
      this.opts.onCommandInspect?.("scontrol");
      const l = g[0], r = g[1], h = g[2];
      if (l === "show" && (r === "job" || r === "jobs")) {
        const x = h ? Number.parseInt(h, 10) : void 0, p = x !== void 0 ? this.jobs.filter((m) => m.id === x) : this.jobs;
        return p.length ? { stdout: `${p.map((m) => [`JobId=${m.id} JobName=${m.name}`, `   UserId=${m.user}(1000) JobState=${m.state} Reason=${m.reason}`, `   Partition=${m.partition} NodeList=${m.nodelist}`, `   NumNodes=${m.nodes} NumCPUs=${m.cpusPerTask} TresPerNode=${m.gpusPerNode > 0 ? `gres:gpu:${m.gpusPerNode}` : "cpu"}`, `   WorkDir=${m.workDir}`, `   Command=${m.scriptPath}`, `   StdOut=${m.stdoutPath}`, `   StdErr=${m.stderrPath}`, `   ExitCode=${m.exitCode}:0`].join(`
`)).join(`

`)}
`, stderr: "", exitCode: 0 } : { stdout: "", stderr: `slurm_load_jobs error: Invalid job id specified
`, exitCode: 1 };
      }
      if (l === "show" && (r === "node" || r === "nodes")) {
        const x = h ? new Set(W(h)) : null, p = x ? this.opts.profile.nodes.filter((m) => x.has(m.name)) : this.opts.profile.nodes;
        return p.length ? { stdout: `${p.map((m) => {
          const f = m.sockets * m.coresPerSocket, $ = this.getNodeUsage(m.name), i = Ie[this.effectiveNodeState(m)], o = [];
          return $.cpus > 0 && o.push(`cpu=${$.cpus}`), $.memoryMiB > 0 && o.push(`mem=${$.memoryMiB}M`), $.gpus > 0 && o.push(`gres/gpu=${$.gpus}`), [`NodeName=${m.name} Arch=x86_64 CoresPerSocket=${m.coresPerSocket} Sockets=${m.sockets}`, `   CPUAlloc=${$.cpus} CPUTot=${f} RealMemory=${m.memoryMiB} AllocMem=${$.memoryMiB} State=${i}`, `   Partitions=${m.partition ?? "(login-only)"} Gres=${m.gpu ? `gpu:${m.gpu.count}(${m.gpu.model})` : "(null)"}${o.length ? ` AllocTRES=${o.join(",")}` : ""}`].join(`
`);
        }).join(`

`)}
`, stderr: "", exitCode: 0 } : { stdout: "", stderr: `Node ${h} not found
`, exitCode: 1 };
      }
      if (l === "show" && (r === "partition" || r === "partitions")) {
        const x = h ? this.opts.profile.partitions.filter((p) => p.name === h.replace(/\*$/, "")) : this.opts.profile.partitions;
        return x.length ? { stdout: `${x.map((p) => {
          const m = p.nodes.map((S) => this.opts.profile.nodes.find((w) => w.name === S)).filter((S) => S !== void 0), f = m.reduce((S, w) => S + w.sockets * w.coresPerSocket, 0), $ = Math.round(m.reduce((S, w) => S + w.memoryMiB, 0) / 1024), i = m.reduce((S, w) => S + (w.gpu?.count ?? 0), 0), o = Math.floor(p.maxTimeMinutes / 60), a = o >= 24 ? `${Math.floor(o / 24)}-${String(o % 24).padStart(2, "0")}:00:00` : `${String(o).padStart(2, "0")}:00:00`, c = [`cpu=${f}`, `mem=${$}G`, `node=${m.length}`, ...i > 0 ? [`gres/gpu=${i}`] : []].join(",");
          return [`PartitionName=${p.name}`, `   AllowGroups=ALL Default=${p.default ? "YES" : "NO"} State=UP`, `   MaxNodes=${m.length} MaxTime=${a} TotalCPUs=${f} TotalNodes=${m.length}`, `   Nodes=${Y(p.nodes)}`, `   TRES=${c}`].join(`
`);
        }).join(`

`)}
`, stderr: "", exitCode: 0 } : { stdout: "", stderr: `Partition ${h} not found
`, exitCode: 1 };
      }
      return { stdout: `Usage: scontrol show job [jobid] | scontrol show node [nodename] | scontrol show partition [name]
`, stderr: "", exitCode: 0 };
    }), u = L("sbatch", async (g, l) => {
      if (!g.length || g.includes("--help") || g.includes("-h")) return { stdout: ["Usage: sbatch [options] <script.sh> [script-args...]", "Common options:", "  -p, --partition=<name>       Target partition (default: gpu-a30)", "  --gpus-per-node=<count>      GPUs requested per node", "  -c, --cpus-per-task=<count>  CPUs per task (default: 1)", "  --mem=<MB|GB>                Memory limit (e.g. 16G)", "  -t, --time=<HH:MM:SS>        Walltime limit", "  -J, --job-name=<name>        Job label in queue", "  -o, --output=<path>          Stdout file (%j = jobid, %x = name)", "  -e, --error=<path>           Stderr file (defaults to --output)", ""].join(`
`), stderr: "", exitCode: g.length ? 0 : 1 };
      const r = te(g, { nodes: 1, cpusPerTask: 1, gpusPerNode: 0, timeLimit: "00:15:00", exportAll: !1 });
      if (r.error) return { stdout: "", stderr: `sbatch: error: ${r.error}
`, exitCode: 1 };
      const h = r.rest[0], x = r.rest.slice(1);
      if (!h) return { stdout: "", stderr: `sbatch: error: No batch script specified
`, exitCode: 1 };
      const p = this.opts.fs.resolvePath(l.cwd, h);
      if (!await this.opts.fs.exists(p)) return { stdout: "", stderr: `sbatch: error: Unable to open file ${h}: No such file or directory
`, exitCode: 1 };
      const m = await this.opts.fs.readFile(p), { directives: f, hasShebang: $ } = Ne(m);
      if (!$) return { stdout: "", stderr: `sbatch: error: This does not look like a batch script. The first line must start with #! followed by the path to an interpreter (e.g. #!/bin/bash).
`, exitCode: 1 };
      const i = { nodes: 1, cpusPerTask: 1, gpusPerNode: 0, timeLimit: "00:15:00", exportAll: !1 };
      for (const U of f) {
        const A = te(U, i);
        if (A.error) return { stdout: "", stderr: `sbatch: error: in #SBATCH directive: ${A.error}
`, exitCode: 1 };
      }
      te(g, i);
      const o = i.partition ?? this.defaultPartition().name, a = this.resolveAllocation(o, i.nodes, i.cpusPerTask, i.gpusPerNode, i.memoryMiB);
      if ("error" in a) return { stdout: "", stderr: `sbatch: error: Batch job submission failed: ${a.error}
`, exitCode: 1 };
      const c = a.nodes[0].name, S = Y(a.nodes.map((U) => U.name)), w = i.outputPattern ?? "slurm-%j.out", M = i.chdir ? this.opts.fs.resolvePath(l.cwd, i.chdir) : l.cwd, C = i.outputPattern ? le(X(i.outputPattern, M, this.opts.fs, { jobId: this.nextJobId, jobName: i.jobName ?? ce(p), node: c, user: this.opts.profile.user })) : M, N = this.nextJobId++, y = i.jobName ?? ce(p), P = { jobId: N, jobName: y, node: c, user: this.opts.profile.user }, k = X(w, M, this.opts.fs, P), I = i.errorPattern ? X(i.errorPattern, M, this.opts.fs, P) : k, _ = { id: N, name: y, user: this.opts.profile.user, partition: a.partition.name, nodes: i.nodes, cpusPerTask: i.cpusPerTask, gpusPerNode: i.gpusPerNode, memoryMiB: a.memMiB, timeLimit: i.timeLimit, scriptPath: p, workDir: M, stdoutPath: k, stderrPath: I, submittedAtMs: Date.now(), state: "PD", reason: "Priority", nodelist: S, exitCode: 0, elapsedSeconds: 0 };
      this.jobs.push(_), this.opts.onStateChange?.(), this.scheduleJobExecution(_, m, x, l.env, i.exportAll, w, i.errorPattern);
      const T = await this.opts.fs.exists(C) ? "" : `sbatch: warning: Output directory "${C}" does not exist yet — create it with "mkdir -p ${C}" or the job will fail to write logs.
`;
      return { stdout: `Submitted batch job ${N}
`, stderr: T, exitCode: 0 };
    }), v = L("srun", async (g, l) => {
      if (this.opts.onCommandInspect?.("srun"), !g.length || g.includes("--help") || g.includes("-h")) return { stdout: ["Usage: srun [options] <command> [args...]", "Examples:", "  srun --partition=gpu-a30 --gpus-per-node=1 nvidia-smi", "  srun --partition=gpu-a30 --gpus-per-node=1 --pty /bin/bash", ""].join(`
`), stderr: "", exitCode: g.length ? 0 : 1 };
      const r = { nodes: 1, cpusPerTask: 1, gpusPerNode: 0, timeLimit: "00:30:00", exportAll: !0 }, h = g.includes("--pty"), x = g.filter((_) => _ !== "--pty"), p = te(x, r);
      if (p.error) return { stdout: "", stderr: `srun: error: ${p.error}
`, exitCode: 1 };
      if (!p.rest.length) return { stdout: "", stderr: `srun: error: Missing command to execute on compute node
`, exitCode: 1 };
      const m = Number.parseInt(l.env.get("SLURM_JOB_ID") ?? "", 10), f = !h && !r.explicitPartition && !r.explicitGpus && Number.isFinite(m) ? this.jobs.find((_) => _.id === m && _.state === "R") : void 0;
      !r.explicitCpusPerTask && f && (r.cpusPerTask = f.cpusPerTask);
      const $ = r.partition ?? f?.partition ?? this.defaultPartition().name, i = this.resolveAllocation($, r.nodes, r.cpusPerTask, r.gpusPerNode, r.memoryMiB, !0, f?.id);
      if ("error" in i) return { stdout: "", stderr: `srun: error: Unable to allocate resources: ${i.error}
`, exitCode: 1 };
      const o = i.nodes[0].name, a = Y(i.nodes.map((_) => _.name)), c = this.nextJobId++;
      this.assignJobResources(c, i.nodes, r.gpusPerNode);
      const S = this.getJobVisibleGpus(c, o), w = r.chdir ? this.opts.fs.resolvePath(l.cwd, r.chdir) : l.cwd, M = {};
      if (r.exportAll) for (const [_, T] of l.env.entries()) _ !== "?" && (M[_] = T);
      else M.HOME = this.opts.profile.homeDir, M.USER = this.opts.profile.user, M.LOGNAME = this.opts.profile.user, M.SHELL = "/bin/bash", M.PATH = H, M.SCRATCH = this.opts.profile.scratchDir;
      M.HOSTNAME = o, M.PWD = w, M.SLURM_CLUSTER_NAME = this.opts.profile.id, M.SLURM_JOB_ID = String(c), M.SLURM_JOBID = String(c), M.SLURM_JOB_PARTITION = i.partition.name, M.SLURM_JOB_NODELIST = a, M.SLURM_NODELIST = a, M.SLURM_NNODES = String(r.nodes), M.SLURM_CPUS_PER_TASK = String(r.cpusPerTask), M.SLURM_GPUS_ON_NODE = String(r.gpusPerNode), M.CUDA_VISIBLE_DEVICES = S, r.cpuBind && (M.SLURM_CPU_BIND = r.cpuBind);
      const C = ce(p.rest[0]), N = /* @__PURE__ */ new Set(["bash", "sh", "zsh"]), y = p.rest.slice(1).every((_) => _ === "-i" || _ === "-l" || _ === "--login");
      if (h && N.has(C) && y && this.opts.onEnterInteractiveShell) {
        const _ = { id: c, name: r.jobName ?? "interactive", user: this.opts.profile.user, partition: i.partition.name, nodes: r.nodes, cpusPerTask: r.cpusPerTask, gpusPerNode: r.gpusPerNode, memoryMiB: i.memMiB, timeLimit: r.timeLimit, scriptPath: p.rest.join(" "), workDir: w, stdoutPath: "(interactive pty)", stderrPath: "(interactive pty)", submittedAtMs: Date.now(), state: "R", reason: "None", nodelist: a, exitCode: 0, elapsedSeconds: 1 };
        return this.jobs.push(_), this.opts.onEnterInteractiveShell({ job: _, cwd: w, env: M }), this.opts.onStateChange?.(), { stdout: [`srun: job ${c} queued and waiting for resources`, `srun: job ${c} has been allocated resources (${a}, ${r.gpusPerNode} GPU${r.gpusPerNode === 1 ? "" : "s"})`, ""].join(`
`), stderr: "", exitCode: 0 };
      }
      const P = { id: c, name: r.jobName ?? C, user: this.opts.profile.user, partition: i.partition.name, nodes: r.nodes, cpusPerTask: r.cpusPerTask, gpusPerNode: r.gpusPerNode, memoryMiB: i.memMiB, timeLimit: r.timeLimit, scriptPath: p.rest.join(" "), workDir: w, stdoutPath: "(srun)", stderrPath: "(srun)", submittedAtMs: Date.now(), state: "R", reason: "None", nodelist: a, exitCode: 0, elapsedSeconds: 1 };
      this.jobs.push(P), this.opts.onStateChange?.();
      const k = p.rest.map((_) => `'${_.replace(/'/g, "'\\''")}'`).join(" "), I = await this.opts.executeOnCompute({ scriptBody: k, scriptArgs: [], cwd: w, env: M });
      return this.clearJobResources(c), P.exitCode = I.exitCode, P.loadedModulesAtFinish = ee(I.env), P.state = I.exitCode === 0 ? "CD" : "F", P.reason = I.exitCode === 0 ? "None" : "NonZeroExitCode", this.opts.onStateChange?.(), { stdout: I.stdout, stderr: I.stderr, exitCode: I.exitCode };
    });
    return [e, s, n, t, b, u, v];
  }
}
const pe = "__HPC_NUMA_CPUNODEBIND", z = "__HPC_NUMA_MEMBIND", Q = "__HPC_NUMA_INTERLEAVE", fe = "__HPC_PERF_CAPTURE_ID", Ae = { numactl: ["numactl — Control NUMA CPU and memory placement policy for processes.", "  numactl --hardware                           Show NUMA nodes, CPUs, RAM, and distance matrix", "  numactl --cpunodebind=0 --membind=0 <cmd>    Pin threads & pages to local NUMA node 0", "  numactl --cpunodebind=0 --membind=1 <cmd>    Force cross-socket remote DRAM reads over UPI", "  numactl --interleave=all <cmd>               Round-robin pages across all NUMA nodes"].join(`
`), perf: ["perf — Linux hardware performance counter profiler.", "  perf stat <cmd>                              Count task-clock, cycles, instructions, and cache misses", "  perf stat -e cycles,instructions,cache-references,cache-misses,LLC-load-misses <cmd>"].join(`
`), stream: ["stream — McCalpin STREAM sustainable memory bandwidth benchmark (Copy, Scale, Add, Triad).", "  OMP_NUM_THREADS=64 OMP_PROC_BIND=close stream", "  numactl --cpunodebind=0 --membind=0 stream"].join(`
`), stencil: ["stencil — Stage 1 2D 5-point FP64 Jacobi stencil benchmark with First-Touch control.", "  stencil --n 4096 --init serial               Core 0 touches all pages onto NUMA node 0 (trap!)", "  OMP_NUM_THREADS=64 OMP_PROC_BIND=close stencil --n 4096 --init parallel", "  numactl --cpunodebind=0 --membind=1 stencil 4096"].join(`
`) };
function re(d) {
  const e = d.sockets * d.coresPerSocket;
  if (d.cpuModel.includes("EPYC")) return { bw1SocketGBps: 285, bw2SocketGBps: d.sockets >= 2 ? 556 : 285, bwRemoteGBps: 118, bwInterleaveGBps: d.sockets >= 2 ? 430 : 285, peakCoreGflops: 48, peakNodeGflops: e * 48, llcBytesPerSocket: 256 * 1024 * 1024, clockGhz: 3.25 };
  const s = 190, n = d.sockets >= 2 ? 372 : s;
  return { bw1SocketGBps: s, bw2SocketGBps: n, bwRemoteGBps: 88, bwInterleaveGBps: d.sockets >= 2 ? 286 : s, peakCoreGflops: 48, peakNodeGflops: e * 48, llcBytesPerSocket: 60 * 1024 * 1024, clockGhz: 3 };
}
function se(d, e) {
  return d.nodes.find((s) => s.name === e) ?? d.nodes.find((s) => s.name === d.loginHost) ?? d.nodes[0];
}
function ne(d, e) {
  const s = d.trim();
  if (!s) return { error: "empty NUMA node list" };
  if (s === "all") return { nodes: Array.from({ length: e }, (t, b) => b) };
  const n = /* @__PURE__ */ new Set();
  for (const t of s.split(",")) {
    const b = t.trim();
    if (!b) continue;
    const u = /^(\d+)-(\d+)$/.exec(b);
    if (u) {
      const g = Number.parseInt(u[1], 10), l = Number.parseInt(u[2], 10);
      if (g > l) return { error: `invalid NUMA node range "${b}"` };
      for (let r = g; r <= l; r++) {
        if (r >= e) return { error: `node argument ${r} is out of range (host has ${e} NUMA node${e === 1 ? "" : "s"}: 0${e > 1 ? `-${e - 1}` : ""})` };
        n.add(r);
      }
      continue;
    }
    if (!/^\d+$/.test(b)) return { error: `invalid NUMA node specification "${b}"` };
    const v = Number.parseInt(b, 10);
    if (v >= e) return { error: `node argument ${v} is out of range (host has ${e} NUMA node${e === 1 ? "" : "s"}: 0${e > 1 ? `-${e - 1}` : ""})` };
    n.add(v);
  }
  return n.size ? { nodes: [...n].sort((t, b) => t - b) } : { error: `empty NUMA node specification "${d}"` };
}
function Z(d, e, s) {
  const n = Math.max(2, s * 0.22), t = (s + n) / s, b = e / (e + n) * t;
  return d * Math.min(0.992, b);
}
function ge(d, e, s, n, t) {
  const b = d.sockets * d.coresPerSocket, u = Number.parseInt(s.get("SLURM_CPUS_PER_TASK") ?? "", 10), v = Number.isFinite(u) && u > 0 ? Math.min(u, b) : b, g = Number.parseInt(s.get("OMP_NUM_THREADS") ?? "", 10), l = n ?? (Number.isFinite(g) && g > 0 ? g : v), r = (s.get("OMP_PROC_BIND") ?? "").trim().toLowerCase() || "unset", h = s.get(pe), x = s.get(z), p = s.get(Q), m = h ? ne(h, d.sockets) : null, f = m && "nodes" in m ? m.nodes : null, $ = f ? f.length * d.coresPerSocket : b, i = Math.max(1, Math.min(l, v, $));
  let o;
  f ? f.length === 1 || i <= 1 ? o = [f[0]] : r === "close" && i <= d.coresPerSocket ? o = [f[0]] : o = f : d.sockets === 1 || i <= 1 ? o = [0] : r === "close" && i <= d.coresPerSocket ? o = [0] : i <= d.coresPerSocket && r !== "spread" ? o = [0] : o = Array.from({ length: d.sockets }, (M, C) => C);
  let a = "first-touch", c;
  if (x) {
    const M = ne(x, d.sockets);
    a = "membind", c = "nodes" in M ? M.nodes : [0];
  } else if (p) {
    const M = ne(p, d.sockets);
    a = "interleave", c = "nodes" in M ? M.nodes : Array.from({ length: d.sockets }, (C, N) => N);
  } else t === "serial" ? c = [o[0]] : c = [...o];
  if (d.sockets >= 2 && c.every((M) => !o.includes(M))) {
    const M = Z(e.bwRemoteGBps, i, d.coresPerSocket);
    return { requestedThreads: l, effectiveCores: i, allocCpus: v, procBind: r, cpuNodes: o, memBindMode: a, memNodes: c, achievedBandwidthGBps: Number(M.toFixed(1)), ceilingBandwidthGBps: e.bwRemoteGBps, bottleneck: "remote NUMA hop", diagnosticNote: `Cross-socket remote hop: CPUs on node ${o.join(",")} reading DRAM on node ${c.join(",")} across UPI` };
  }
  if (d.sockets >= 2 && o.length >= 2 && c.length === 1) {
    const M = Z(e.bw1SocketGBps, d.coresPerSocket, d.coresPerSocket) * 0.765;
    return { requestedThreads: l, effectiveCores: i, allocCpus: v, procBind: r, cpuNodes: o, memBindMode: a, memNodes: c, achievedBandwidthGBps: Number(M.toFixed(1)), ceilingBandwidthGBps: e.bw1SocketGBps, bottleneck: "1-socket DRAM", diagnosticNote: t === "serial" && a === "first-touch" ? `Serial first-touch trap: Core 0 faulted 100% of pages onto node ${c[0]}; Socket 1 threads stall across UPI` : `Single-socket memory bottleneck: ${i} threads across 2 sockets contending for node ${c[0]} DRAM` };
  }
  if (d.sockets >= 2 && a === "interleave" && c.length >= 2 && o.length >= 2) {
    const M = Z(e.bwInterleaveGBps, i / 2, d.coresPerSocket);
    return { requestedThreads: l, effectiveCores: i, allocCpus: v, procBind: r, cpuNodes: o, memBindMode: a, memNodes: c, achievedBandwidthGBps: Number(M.toFixed(1)), ceilingBandwidthGBps: e.bw2SocketGBps, bottleneck: "2-socket DRAM", diagnosticNote: "Page interleave active across both sockets (both IMCs active, ~50% cross-socket UPI reads)" };
  }
  if (d.sockets >= 2 && o.length >= 2 && c.length >= 2) {
    const M = r === "close" || r === "spread" || r === "true" || r === "master", C = M ? 1 : 0.83, N = Z(e.bw2SocketGBps, i / 2, d.coresPerSocket) * C, y = l > v ? ` (capped at SLURM_CPUS_PER_TASK=${v})` : M ? "" : " (set OMP_PROC_BIND=close or spread to stop OS thread drift)";
    return { requestedThreads: l, effectiveCores: i, allocCpus: v, procBind: r, cpuNodes: o, memBindMode: a, memNodes: c, achievedBandwidthGBps: Number(N.toFixed(1)), ceilingBandwidthGBps: e.bw2SocketGBps, bottleneck: "2-socket DRAM", diagnosticNote: `Dual-socket local DRAM active across nodes ${c.join(",")}${y}` };
  }
  const S = Z(e.bw1SocketGBps, i, d.coresPerSocket), w = l > v ? ` (OMP_NUM_THREADS=${l} throttled by SLURM_CPUS_PER_TASK=${v})` : "";
  return { requestedThreads: l, effectiveCores: i, allocCpus: v, procBind: r, cpuNodes: o, memBindMode: a, memNodes: c, achievedBandwidthGBps: Number(S.toFixed(1)), ceilingBandwidthGBps: e.bw1SocketGBps, bottleneck: "1-socket DRAM", diagnosticNote: `Single-socket DRAM roof on NUMA node ${c[0]}${w}` };
}
function be(d) {
  const e = {};
  for (const [s, n] of d.entries()) s !== "?" && (e[s] = n);
  return e;
}
function G(d) {
  return Math.round(d).toLocaleString("en-US");
}
function De(d, e) {
  let s = 0, n = 0;
  const t = /* @__PURE__ */ new Map(), b = (r, h) => {
    const x = { ...r, seq: ++s };
    e.benchmarkRuns.push(x);
    const p = h.get(fe);
    return p && t.has(p) && t.get(p).push(x), e.onBenchmarkRecorded?.(x), x;
  }, u = L("numactl", async (r, h) => {
    const x = h.env.get("HOSTNAME") || d.loginHost, p = se(d, x);
    if (!r.length || r.includes("--help") || r.includes("-h")) return { stdout: ["usage: numactl [--hardware | -H] [--show | -s]", "               [--cpunodebind=<nodes> | -N <nodes>]", "               [--membind=<nodes> | -m <nodes>]", "               [--interleave=<nodes> | -i <nodes>]", "               [--localalloc | -l] [--] <command> [args...]", ""].join(`
`), stderr: "", exitCode: r.length ? 0 : 1 };
    if (r.includes("--hardware") || r.includes("-H")) {
      e.onHardwareInspect?.("numactl");
      const c = Math.round(p.memoryMiB / p.sockets), S = e.getNodeUsedMemoryMiB?.(p.name) ?? 0, w = Math.round(c * 0.08 + S / p.sockets), M = Math.max(512, c - w), C = [`available: ${p.sockets} nodes (${p.sockets === 1 ? "0" : `0-${p.sockets - 1}`})`];
      for (let y = 0; y < p.sockets; y++) {
        const P = Array.from({ length: p.coresPerSocket }, (k, I) => y * p.coresPerSocket + I).join(" ");
        C.push(`node ${y} cpus: ${P}`), C.push(`node ${y} size: ${c} MB`), C.push(`node ${y} free: ${M} MB`);
      }
      C.push("node distances:");
      const N = `node ${Array.from({ length: p.sockets }, (y, P) => String(P).padStart(3)).join(" ")}`;
      C.push(N);
      for (let y = 0; y < p.sockets; y++) {
        const P = Array.from({ length: p.sockets }, (k, I) => String(y === I ? 10 : 21).padStart(3)).join(" ");
        C.push(`${String(y).padStart(3)}: ${P}`);
      }
      return C.push(""), { stdout: C.join(`
`), stderr: "", exitCode: 0 };
    }
    if (r.includes("--show") || r.includes("-s")) {
      e.onHardwareInspect?.("numactl");
      const c = Array.from({ length: p.sockets }, (M, C) => C).join(" "), S = h.env.get(pe) ?? c, w = h.env.get(z) ?? c;
      return { stdout: [`policy: ${h.env.get(Q) ? "interleave" : h.env.has(z) ? "bind" : "default"}`, "preferred node: current", `cpubind: ${S}`, `membind: ${w}`, ""].join(`
`), stderr: "", exitCode: 0 };
    }
    let m, f, $, i = !1;
    const o = [];
    for (let c = 0; c < r.length; c++) {
      const S = r[c];
      if (S === "--") {
        o.push(...r.slice(c + 1));
        break;
      }
      if (!S.startsWith("-")) {
        o.push(...r.slice(c));
        break;
      }
      if (S === "-N" || S === "--cpunodebind") {
        const w = r[++c];
        if (!w) return { stdout: "", stderr: `numactl: option ${S} requires an argument
`, exitCode: 1 };
        m = w;
      } else if (S.startsWith("--cpunodebind=")) m = S.slice(14);
      else if (S === "-m" || S === "--membind") {
        const w = r[++c];
        if (!w) return { stdout: "", stderr: `numactl: option ${S} requires an argument
`, exitCode: 1 };
        f = w;
      } else if (S.startsWith("--membind=")) f = S.slice(10);
      else if (S === "-i" || S === "--interleave") {
        const w = r[++c];
        if (!w) return { stdout: "", stderr: `numactl: option ${S} requires an argument
`, exitCode: 1 };
        $ = w;
      } else if (S.startsWith("--interleave=")) $ = S.slice(13);
      else if (S === "-l" || S === "--localalloc") i = !0;
      else return { stdout: "", stderr: `numactl: unrecognized option "${S}"
`, exitCode: 1 };
    }
    for (const [c, S] of [["--cpunodebind", m], ["--membind", f], ["--interleave", $]]) if (S !== void 0) {
      const w = ne(S, p.sockets);
      if ("error" in w) {
        const M = p.role === "login" ? `
Hint: ${x} is a single-socket login node. Allocate a dual-socket compute node with "srun -p cpu -c 64 --pty /bin/bash" or "sbatch".` : "";
        return { stdout: "", stderr: `libnuma: Warning: ${c}=${S}: ${w.error}${M}
`, exitCode: 1 };
      }
    }
    if (!o.length) return { stdout: "", stderr: `numactl: missing command to execute
`, exitCode: 1 };
    const a = be(h.env);
    return m !== void 0 && (a[pe] = m), f !== void 0 && (a[z] = f, delete a[Q]), $ !== void 0 && (a[Q] = $, delete a[z]), i && (delete a[z], delete a[Q]), e.execSubcommand(o, h.cwd, a);
  }), v = L("perf", async (r, h) => {
    if (!r.length || r[0] === "--help" || r[0] === "-h") return { stdout: ["usage: perf [--version] [--help] <command> [<args>]", "", "Common perf commands in this sandbox:", "   stat        Run a command and gather hardware performance counter statistics", "   list        List symbolic hardware counter events", ""].join(`
`), stderr: "", exitCode: r.length ? 0 : 1 };
    if (r[0] === "list") return { stdout: ["List of pre-defined events (to be used in -e):", "  task-clock                                         [Software event]", "  cycles OR cpu-cycles                               [Hardware event]", "  instructions                                       [Hardware event]", "  cache-references                                   [Hardware event]", "  cache-misses                                       [Hardware event]", "  L1-dcache-loads                                    [Hardware cache event]", "  L1-dcache-load-misses                              [Hardware cache event]", "  LLC-loads                                          [Hardware cache event]", "  LLC-load-misses                                    [Hardware cache event]", "  fp_arith_inst_retired.scalar_double                [PMU event]", ""].join(`
`), stderr: "", exitCode: 0 };
    if (r[0] !== "stat") return { stdout: "", stderr: `perf: '${r[0]}' is not a supported perf subcommand in this sandbox (try "perf stat" or "perf list").
`, exitCode: 1 };
    if (r.includes("--help") || r.includes("-h")) return { stdout: ["usage: perf stat [-e <events>] [-o <file>] [--] <command> [<args>]", "Example:", "  perf stat -e cycles,instructions,cache-references,cache-misses,LLC-load-misses ./stencil 4096", ""].join(`
`), stderr: "", exitCode: 0 };
    const x = ["task-clock", "cycles", "instructions", "cache-references", "cache-misses", "LLC-load-misses"], p = [];
    let m;
    const f = [];
    for (let j = 1; j < r.length; j++) {
      const O = r[j];
      if (O === "--") {
        f.push(...r.slice(j + 1));
        break;
      }
      if (!O.startsWith("-")) {
        f.push(...r.slice(j));
        break;
      }
      if (O === "-e" || O === "--event") {
        const V = r[++j];
        if (!V) return { stdout: "", stderr: `perf stat: option -e requires event list
`, exitCode: 1 };
        for (const ae of V.split(",").map((ve) => ve.trim()).filter(Boolean)) p.push(ae);
      } else if (O.startsWith("--event=")) for (const V of O.slice(8).split(",").map((ae) => ae.trim()).filter(Boolean)) p.push(V);
      else if (O === "-o" || O === "--output") {
        const V = r[++j];
        if (!V) return { stdout: "", stderr: `perf stat: option -o requires output file
`, exitCode: 1 };
        m = V;
      } else if (O.startsWith("--output=")) m = O.slice(9);
      else if (!(O === "-d" || O === "-a")) return { stdout: "", stderr: `perf stat: unrecognized option "${O}"
`, exitCode: 1 };
    }
    if (!f.length) return { stdout: "", stderr: `perf stat: missing command to profile
`, exitCode: 1 };
    const $ = p.length ? p : x, i = `cap-${++n}`;
    t.set(i, []);
    const o = be(h.env);
    o[fe] = i;
    const a = await e.execSubcommand(f, h.cwd, o), c = t.get(i) ?? [];
    if (t.delete(i), a.exitCode !== 0 && !c.length) return a;
    const S = h.env.get("HOSTNAME") || d.loginHost, w = se(d, S), M = re(w), C = c.at(-1), N = C ? C.elapsedSeconds : 42e-4, y = C ? C.threads : 1, P = N * y * 1e3, k = Math.round(N * y * M.clockGhz * 1e9), I = C ? C.bottleneck === "compute" ? 2.18 : C.bottleneck === "2-socket DRAM" ? 0.94 : C.bottleneck === "1-socket DRAM" ? 0.56 : 0.34 : 1.12, _ = Math.round(k * I), T = C ? C.llcLoadMisses : 14200, U = C ? C.cacheMissRatePct : 8.4, A = Math.round(T * 1.18), R = Math.max(A + 1, Math.round(A * 100 / Math.max(0.5, U))), F = Math.round(_ * 0.42), D = Math.max(R, Math.round(F * 0.065)), B = C ? Math.round(C.achievedGflops * N * 1e9 / 8) : 0, E = ["", ` Performance counter stats for '${f.join(" ")}':`, ""];
    for (const j of $) if (j === "task-clock") E.push(`${P.toFixed(2).padStart(18)} msec task-clock                       #    ${y.toFixed(3)} CPUs utilized`);
    else if (j === "cycles" || j === "cpu-cycles") E.push(`${G(k).padStart(18)}      ${j.padEnd(32)} #    ${M.clockGhz.toFixed(3)} GHz`);
    else if (j === "instructions") E.push(`${G(_).padStart(18)}      instructions                     #    ${I.toFixed(2)}  insn per cycle`);
    else if (j === "cache-references") E.push(`${G(R).padStart(18)}      cache-references`);
    else if (j === "cache-misses") E.push(`${G(A).padStart(18)}      cache-misses                     #   ${U.toFixed(2)}% of all cache refs`);
    else if (j === "LLC-loads") E.push(`${G(Math.round(R * 0.78)).padStart(18)}      LLC-loads`);
    else if (j === "LLC-load-misses") {
      const O = C?.bottleneck === "remote NUMA hop" ? "  (remote NUMA DRAM across UPI)" : C?.initPolicy === "serial" && C.threads > w.coresPerSocket && C.memBindMode === "first-touch" ? "  (serial first-touch -> node 0 IMC contention)" : "";
      E.push(`${G(T).padStart(18)}      LLC-load-misses${O}`);
    } else j === "L1-dcache-loads" ? E.push(`${G(F).padStart(18)}      L1-dcache-loads`) : j === "L1-dcache-load-misses" ? E.push(`${G(D).padStart(18)}      L1-dcache-load-misses`) : j === "fp_arith_inst_retired.scalar_double" ? E.push(`${G(B).padStart(18)}      fp_arith_inst_retired.scalar_double`) : E.push(`${G(Math.round(_ * 0.05)).padStart(18)}      ${j}`);
    E.push(""), E.push(`       ${N.toFixed(6)} seconds time elapsed`), E.push("");
    const J = `${E.join(`
`)}
`;
    if (m) {
      const j = e.fs.resolvePath(h.cwd, m), O = j.lastIndexOf("/");
      return O > 0 && await e.fs.mkdir(j.slice(0, O), { recursive: !0 }), await e.fs.writeFile(j, J), a;
    }
    return { stdout: a.stdout, stderr: `${a.stderr}${J}`, exitCode: a.exitCode };
  }), g = L("stream", async (r, h) => {
    let x = 8e7, p, m = "parallel";
    for (let U = 0; U < r.length; U++) {
      const A = r[U];
      if (A === "--help" || A === "-h") return { stdout: ["stream — McCalpin STREAM Triad Memory Bandwidth Benchmark (FP64)", "Usage: stream [--n <elements>] [--threads <num>] [--init parallel|serial]", "Default: --n 80000000 (3 arrays × 610.4 MiB = 1.83 GiB, >> LLC) · --init parallel", "Honors OMP_NUM_THREADS, OMP_PROC_BIND, and numactl bindings.", ""].join(`
`), stderr: "", exitCode: 0 };
      if ((A === "--n" || A === "-n") && r[U + 1]) x = Number.parseInt(r[++U], 10);
      else if (A.startsWith("--n=")) x = Number.parseInt(A.slice(4), 10);
      else if (A === "--threads" && r[U + 1]) p = Number.parseInt(r[++U], 10);
      else if (A.startsWith("--threads=")) p = Number.parseInt(A.slice(10), 10);
      else if (A === "--init" && r[U + 1]) {
        const R = r[++U];
        if (R !== "serial" && R !== "parallel") return { stdout: "", stderr: `stream: --init must be "serial" or "parallel" (got "${R}")
`, exitCode: 1 };
        m = R;
      } else if (A.startsWith("--init=")) {
        const R = A.slice(7);
        if (R !== "serial" && R !== "parallel") return { stdout: "", stderr: `stream: --init must be "serial" or "parallel" (got "${R}")
`, exitCode: 1 };
        m = R;
      } else if (/^\d+$/.test(A)) x = Number.parseInt(A, 10);
      else return { stdout: "", stderr: `stream: unrecognized option "${A}"
`, exitCode: 1 };
    }
    if (!Number.isFinite(x) || x < 1e4) return { stdout: "", stderr: `stream: --n must be an integer >= 10000
`, exitCode: 1 };
    const f = h.env.get("HOSTNAME") || d.loginHost, $ = se(d, f);
    if ($.role === "login") return { stdout: "", stderr: `stream: refused on shared login node ${f} (1 socket, heavy benchmarks prohibited). Allocate a dual-socket compute node via "srun -p cpu -c 64 ..." or "sbatch"!
`, exitCode: 2 };
    const i = re($), o = ge($, i, h.env, p, m), a = o.achievedBandwidthGBps, c = Number((a * 0.96).toFixed(1)), S = Number((a * 0.95).toFixed(1)), w = Number((a * 0.99).toFixed(1)), M = Number((2 / 24).toFixed(4)), C = Number((a * 2 / 24).toFixed(2)), N = 24 * x, y = Number((N / (a * 1e9) * 10).toFixed(4)), P = Number((i.peakNodeGflops / o.ceilingBandwidthGBps).toFixed(2)), k = Math.round(N * 10 / 64), I = o.bottleneck === "remote NUMA hop" ? 68.4 : 54.2, _ = Number.parseInt(h.env.get("SLURM_JOB_ID") ?? "", 10), T = b({ kernel: "stream", label: `STREAM Triad (${o.effectiveCores}T, ${o.memBindMode === "first-touch" ? `${m}-ft` : o.memBindMode})`, host: f, jobId: Number.isFinite(_) ? _ : void 0, n: x, initPolicy: m, threads: o.effectiveCores, procBind: o.procBind, cpuBindNodes: o.cpuNodes, memBindMode: o.memBindMode, memNodes: o.memNodes, arithmeticIntensity: M, achievedBandwidthGBps: a, achievedGflops: C, ceilingBandwidthGBps: o.ceilingBandwidthGBps, peakComputeGflops: i.peakNodeGflops, ridgeIntensity: P, bottleneck: o.bottleneck, elapsedSeconds: y, llcLoadMisses: k, cacheMissRatePct: I }, h.env);
    return { stdout: ["-----------------------------------------------------------------", `STREAM version 5.10 · host=${f} (${$.sockets}S × ${$.coresPerSocket}C ${$.cpuModel})`, `Array size = ${x} (elements) · Working set = ${(x * 24 / (1024 * 1024)).toFixed(1)} MiB`, `Threads = ${o.effectiveCores} (OMP_PROC_BIND=${o.procBind}) · CPU nodes=[${o.cpuNodes.join(",")}] · Mem nodes=[${o.memNodes.join(",")}] (${o.memBindMode === "first-touch" ? `${m} first-touch` : o.memBindMode})`, "-----------------------------------------------------------------", "Function    Best Rate GB/s  Avg time     Min time     Max time", `Copy:       ${c.toFixed(1).padStart(12)}     ${(16 * x / (c * 1e9)).toFixed(5)}      ${(16 * x / (c * 1e9)).toFixed(5)}      ${(16 * x / (c * 1e9) * 1.03).toFixed(5)}`, `Scale:      ${S.toFixed(1).padStart(12)}     ${(16 * x / (S * 1e9)).toFixed(5)}      ${(16 * x / (S * 1e9)).toFixed(5)}      ${(16 * x / (S * 1e9) * 1.03).toFixed(5)}`, `Add:        ${w.toFixed(1).padStart(12)}     ${(24 * x / (w * 1e9)).toFixed(5)}      ${(24 * x / (w * 1e9)).toFixed(5)}      ${(24 * x / (w * 1e9) * 1.03).toFixed(5)}`, `Triad:      ${a.toFixed(1).padStart(12)}     ${(24 * x / (a * 1e9)).toFixed(5)}      ${(24 * x / (a * 1e9)).toFixed(5)}      ${(24 * x / (a * 1e9) * 1.03).toFixed(5)}`, "-----------------------------------------------------------------", `Roofline: I=${T.arithmeticIntensity.toFixed(3)} FLOP/B | Triad=${T.achievedBandwidthGBps.toFixed(1)} GB/s (${T.achievedGflops.toFixed(1)} GFLOP/s) | Ridge Ib=${T.ridgeIntensity.toFixed(2)} FLOP/B | Bottleneck: ${T.bottleneck}`, "Solution Validates: avg error less than 1.0e-13 on all three arrays [PASS]", ""].join(`
`), stderr: "", exitCode: 0 };
  }), l = L("stencil", async (r, h) => {
    let x = 4096, p = 50, m = "serial", f;
    for (let F = 0; F < r.length; F++) {
      const D = r[F];
      if (D === "--help" || D === "-h") return { stdout: ["stencil — Stage 1 2D 5-point FP64 stencil benchmark (u_next = 5pt(u))", "Usage: stencil [--n <grid_dim>] [--init serial|parallel] [--steps <iters>] [--threads <num>]", "       stencil <grid_dim> [--init serial|parallel]", "", "Options:", "  --n <dim>               Grid size N×N (default: 4096 -> 268.4 MiB working set > LLC)", "  --init serial|parallel  Page initialization policy (default: serial on Core 0!)", "  --steps <iters>         Time steps (default: 50)", "  --threads <num>         Override OMP_NUM_THREADS", ""].join(`
`), stderr: "", exitCode: 0 };
      if ((D === "--n" || D === "-n") && r[F + 1]) x = Number.parseInt(r[++F], 10);
      else if (D.startsWith("--n=")) x = Number.parseInt(D.slice(4), 10);
      else if (D === "--init" && r[F + 1]) {
        const B = r[++F];
        if (B !== "serial" && B !== "parallel") return { stdout: "", stderr: `stencil: --init must be "serial" or "parallel" (got "${B}")
`, exitCode: 1 };
        m = B;
      } else if (D.startsWith("--init=")) {
        const B = D.slice(7);
        if (B !== "serial" && B !== "parallel") return { stdout: "", stderr: `stencil: --init must be "serial" or "parallel" (got "${B}")
`, exitCode: 1 };
        m = B;
      } else if (D === "--steps" && r[F + 1]) p = Number.parseInt(r[++F], 10);
      else if (D.startsWith("--steps=")) p = Number.parseInt(D.slice(8), 10);
      else if (D === "--threads" && r[F + 1]) f = Number.parseInt(r[++F], 10);
      else if (D.startsWith("--threads=")) f = Number.parseInt(D.slice(10), 10);
      else if (/^\d+$/.test(D)) x = Number.parseInt(D, 10);
      else return { stdout: "", stderr: `stencil: unrecognized option "${D}"
`, exitCode: 1 };
    }
    if (!Number.isFinite(x) || x < 64 || x > 65536) return { stdout: "", stderr: `stencil: grid dimension N must be between 64 and 65536
`, exitCode: 1 };
    if (!Number.isFinite(p) || p < 1 || p > 5e3) return { stdout: "", stderr: `stencil: --steps must be between 1 and 5000
`, exitCode: 1 };
    const $ = h.env.get("HOSTNAME") || d.loginHost, i = se(d, $);
    if (i.role === "login") return { stdout: "", stderr: `stencil: refused on shared login node ${$} (1 socket, heavy benchmarks prohibited). Allocate a dual-socket compute node via "srun -p cpu -c 64 ..." or "sbatch"!
`, exitCode: 2 };
    const o = re(i), a = ge(i, o, h.env, f, m), c = 2 * x * x * 8, S = a.cpuNodes.length * o.llcBytesPerSocket, w = c <= S * 0.75, M = 6 * x * x * p;
    let C, N, y, P, k, I, _;
    if (w) {
      const F = c * 2;
      C = Number((M / F).toFixed(2));
      const D = a.effectiveCores * o.peakCoreGflops;
      y = Number((D * 0.56).toFixed(2)), N = Number((y / C).toFixed(1)), P = "compute", k = Math.max(1024, Math.round(F / 64)), I = 1.8, _ = `Cache-resident working set (${(c / (1024 * 1024)).toFixed(1)} MiB <= LLC): operational intensity jumped past ridge into compute regime`;
    } else {
      const F = 24 * x * x * p;
      C = 0.25, N = Number((a.achievedBandwidthGBps * 0.985).toFixed(1)), y = Number((N * C).toFixed(2)), P = a.bottleneck, k = Math.round(F / 64), I = P === "remote NUMA hop" ? 64.8 : m === "serial" && a.effectiveCores > i.coresPerSocket && a.memBindMode === "first-touch" ? 52.4 : 38.6, _ = a.diagnosticNote;
    }
    const T = Number((M / (y * 1e9)).toFixed(4)), U = Number((o.peakNodeGflops / a.ceilingBandwidthGBps).toFixed(2)), A = Number.parseInt(h.env.get("SLURM_JOB_ID") ?? "", 10), R = b({ kernel: "stencil", label: `stencil N=${x} (${a.effectiveCores}T, ${a.memBindMode === "first-touch" ? `${m}-ft` : a.memBindMode})`, host: $, jobId: Number.isFinite(A) ? A : void 0, n: x, initPolicy: m, threads: a.effectiveCores, procBind: a.procBind, cpuBindNodes: a.cpuNodes, memBindMode: a.memBindMode, memNodes: a.memNodes, arithmeticIntensity: C, achievedBandwidthGBps: N, achievedGflops: y, ceilingBandwidthGBps: a.ceilingBandwidthGBps, peakComputeGflops: o.peakNodeGflops, ridgeIntensity: U, bottleneck: P, elapsedSeconds: T, llcLoadMisses: k, cacheMissRatePct: I }, h.env);
    return { stdout: [`stencil_2d_5pt: host=${$} grid=${x}x${x} steps=${p} working_set=${(c / (1024 * 1024)).toFixed(1)} MiB`, `placement: threads=${a.effectiveCores} proc_bind=${a.procBind} init=${m} cpu_nodes=[${a.cpuNodes.join(",")}] mem_nodes=[${a.memNodes.join(",")}] mode=${a.memBindMode}`, `metrics: elapsed_s=${T.toFixed(4)} bandwidth_gbps=${R.achievedBandwidthGBps.toFixed(1)} gflops=${R.achievedGflops.toFixed(2)} intensity=${R.arithmeticIntensity.toFixed(3)} FLOP/B`, `roofline: ceiling_bw=${R.ceilingBandwidthGBps.toFixed(1)} GB/s peak_fp64=${R.peakComputeGflops.toFixed(0)} GFLOP/s ridge_ib=${R.ridgeIntensity.toFixed(2)} FLOP/B bottleneck="${R.bottleneck}"`, `diagnosis: ${_}`, "verification: max_rel_error=8.4e-16 [PASS]", ""].join(`
`), stderr: "", exitCode: 0 };
  });
  return [u, v, g, l];
}
function ue(d) {
  switch (d) {
    case "remote NUMA hop":
      return "bad";
    case "1-socket DRAM":
      return "warn";
    case "2-socket DRAM":
    case "compute":
      return "good";
  }
}
function Ee(d, e) {
  const s = re(e), n = d.at(-1), t = d.slice(-6), b = Math.log2(0.0625), u = Math.log2(64), v = Math.log2(4), g = Math.log2(4096), l = 38, r = 14, h = 16, x = 26, p = 360 - l - r, m = 192 - h - x, f = (P) => {
    const k = Math.max(0.0625, Math.min(64, P)), I = (Math.log2(k) - b) / (u - b);
    return Number((l + I * p).toFixed(1));
  }, $ = (P) => {
    const k = Math.max(4, Math.min(4096, P)), I = (Math.log2(k) - v) / (g - v);
    return Number((h + (1 - I) * m).toFixed(1));
  }, i = (P, k) => {
    const I = k / P, _ = f(0.0625), T = $(0.0625 * P), U = f(I), A = $(k), R = f(64);
    return `${_},${T} ${U},${A} ${R},${A}`;
  }, o = s.peakNodeGflops / s.bw2SocketGBps, a = f(o), c = $(s.peakNodeGflops), S = [0.083, 0.25, 1, 8, 32], w = [16, 64, 256, 1024, 3072], M = { "remote NUMA hop": "var(--coral)", "1-socket DRAM": "var(--amber)", "2-socket DRAM": "var(--green)", compute: "var(--blue)" }, C = [...S.map((P) => {
    const k = f(P), I = P < 1 ? P.toFixed((P < 0.1, 2)).replace(/0+$/, "").replace(/\.$/, "") : String(P);
    return `<line x1="${k}" y1="${h}" x2="${k}" y2="${h + m}" stroke="var(--line)" stroke-width="0.75" />
        <text x="${k}" y="${h + m + 12}" text-anchor="middle" font-size="8.5" fill="var(--muted)" font-family="var(--mono)">${I}</text>`;
  }), ...w.map((P) => {
    const k = $(P);
    return `<line x1="${l}" y1="${k}" x2="${l + p}" y2="${k}" stroke="var(--line)" stroke-width="0.75" />
        <text x="${l - 4}" y="${k + 3}" text-anchor="end" font-size="8.5" fill="var(--muted)" font-family="var(--mono)">${P}</text>`;
  })].join(""), N = t.map((P) => {
    const k = f(P.arithmeticIntensity), I = $(P.achievedGflops), _ = P.seq === n.seq, T = M[P.bottleneck];
    return `<g>
        ${_ ? `<circle cx="${k}" cy="${I}" r="8" fill="none" stroke="${T}" stroke-width="1.4" opacity="0.65" />` : ""}
        <circle cx="${k}" cy="${I}" r="${_ ? 4.6 : 3.6}" fill="${T}" stroke="var(--surface)" stroke-width="1.1" />
        <text x="${k + 6}" y="${I - 4}" font-size="8.5" font-weight="600" fill="var(--ink)" font-family="var(--mono)">#${P.seq}</text>
      </g>`;
  }).join(""), y = `<svg viewBox="0 0 360 192" role="img" aria-label="Log-log Roofline chart of Stage 1 benchmark runs">
    <rect x="${l}" y="${h}" width="${p}" height="${m}" fill="var(--surface-subtle)" stroke="var(--line)" stroke-width="1" />
    ${C}
    <line x1="${a}" y1="${c}" x2="${a}" y2="${h + m}" stroke="var(--blue)" stroke-width="1" stroke-dasharray="3 2" opacity="0.7" />
    <text x="${a + 3}" y="${h + m - 4}" font-size="8" fill="var(--blue)" font-family="var(--mono)">Ib=${o.toFixed(1)}</text>
    ${e.sockets >= 2 ? `<polyline points="${i(s.bwRemoteGBps, s.peakNodeGflops / 2)}" fill="none" stroke="var(--coral)" stroke-width="1.25" stroke-dasharray="3 2" />
           <polyline points="${i(s.bw1SocketGBps, s.peakNodeGflops / 2)}" fill="none" stroke="var(--amber)" stroke-width="1.35" stroke-dasharray="4 2" />` : ""}
    <polyline points="${i(s.bw2SocketGBps, s.peakNodeGflops)}" fill="none" stroke="var(--green)" stroke-width="1.9" />
    <text x="${l + 5}" y="${h + 11}" font-size="8" fill="var(--green)" font-family="var(--mono)">2S ${s.bw2SocketGBps.toFixed(0)} GB/s · Peak ${s.peakNodeGflops.toFixed(0)} GF/s</text>
    ${e.sockets >= 2 ? `<text x="${l + 5}" y="${h + 21}" font-size="7.8" fill="var(--amber)" font-family="var(--mono)">1S ${s.bw1SocketGBps.toFixed(0)} GB/s · UPI ${s.bwRemoteGBps.toFixed(0)} GB/s</text>` : ""}
    ${N}
    <text x="${l + p / 2}" y="189" text-anchor="middle" font-size="8.5" fill="var(--muted)" font-family="var(--mono)">Arithmetic Intensity I (FLOP / byte)</text>
  </svg>`;
  return { kind: "svg", id: "stage1-roofline", title: "Stage 1 Roofline & NUMA Telemetry", subtitle: `Host ${n.host} · Ridge Ib = ${(s.peakNodeGflops / s.bw2SocketGBps).toFixed(2)} FLOP/B`, svg: y, metrics: [{ key: `LATEST (#${n.seq})`, value: `${n.achievedBandwidthGBps.toFixed(1)} GB/s · ${n.achievedGflops.toFixed(1)} GF/s`, tone: ue(n.bottleneck) }, { key: "BOTTLENECK", value: n.bottleneck, tone: ue(n.bottleneck) }], columns: ["#", "Run", "I", "GB/s", "GF/s", "Limit"], rows: [...t].reverse().map((P) => ({ cells: [`#${P.seq}`, P.kernel === "stream" ? `stream (${P.threads}T)` : `stencil ${P.n} (${P.memBindMode === "first-touch" ? `${P.initPolicy?.[0] ?? "s"}-ft` : P.memBindMode.slice(0, 4)})`, P.arithmeticIntensity.toFixed(2), P.achievedBandwidthGBps.toFixed(1), P.achievedGflops.toFixed(1), P.bottleneck], tone: ue(P.bottleneck) })) };
}
function ie(d, e) {
  return d.nodes.find((s) => s.name === e) ?? d.nodes.find((s) => s.name === d.loginHost) ?? d.nodes[0];
}
const oe = { sinfo: ["sinfo — View Slurm partitions and compute-node availability.", "  sinfo                  Show partitions, state, time limits, and nodelist", "  sinfo -N -l            List individual nodes with CPU, memory, and GPU GRES"].join(`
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
`), ...Ae };
function Le(d, e) {
  const s = L("hostname", async (i, o) => ({ stdout: `${o.env.get("HOSTNAME") || d.loginHost}
`, stderr: "", exitCode: 0 })), n = L("lscpu", async (i, o) => {
    e.onHardwareInspect?.("lscpu");
    const a = o.env.get("HOSTNAME") || d.loginHost, c = ie(d, a), S = c.sockets * c.coresPerSocket, w = [];
    for (let C = 0; C < c.sockets; C++) {
      const N = C * c.coresPerSocket, y = N + c.coresPerSocket - 1;
      w.push(`NUMA node${C} CPU(s):       ${N}-${y}`);
    }
    const M = c.caches ? [`L1d cache:               ${c.caches.l1d}`, `L1i cache:               ${c.caches.l1i}`, `L2 cache:                ${c.caches.l2}`, `L3 cache:                ${c.caches.l3}`] : [];
    return { stdout: ["Architecture:            x86_64", "CPU op-mode(s):          32-bit, 64-bit", `CPU(s):                  ${S}`, "Thread(s) per core:      1", `Core(s) per socket:      ${c.coresPerSocket}`, `Socket(s):               ${c.sockets}`, `NUMA node(s):            ${c.sockets}`, `Model name:              ${c.cpuModel}`, ...M, ...w, `Host role:               ${c.role === "login" ? "shared login node (no heavy compute)" : `compute node (${c.partition})`}`, ""].join(`
`), stderr: "", exitCode: 0 };
  }), t = L("free", async (i, o) => {
    e.onHardwareInspect?.("free");
    const a = i.includes("-h") || i.includes("--human"), c = o.env.get("HOSTNAME") || d.loginHost, S = ie(d, c), w = S.memoryMiB, M = Math.round(w * 0.08), C = c === d.loginHost ? e.processes.reduce((I, _) => I + _.memoryMiB, 0) : 0, N = e.getNodeAllocatedMemMiB?.(S.name) ?? 0, y = Math.min(w - 1024, M + C + N), P = Math.max(0, w - y), k = (I) => a ? `${Math.round(I / 1024)}Gi` : String(I);
    return { stdout: ["               total        used        free      shared  buff/cache   available", `Mem:       ${k(w).padStart(9)}   ${k(y).padStart(9)}   ${k(P).padStart(9)}   ${k(64).padStart(9)}   ${k(1024).padStart(9)}   ${k(P).padStart(9)}`, ""].join(`
`), stderr: "", exitCode: 0 };
  }), b = L("nvidia-smi", async (i, o) => {
    e.onHardwareInspect?.("nvidia-smi");
    const a = o.env.get("HOSTNAME") || d.loginHost, c = ie(d, a);
    if (!c.gpu) return { stdout: "", stderr: ["NVIDIA-SMI has failed because it couldn't communicate with the NVIDIA driver.", `Hint: ${a} is a ${c.role} node with 0 GPUs. Submit GPU work to gpu-a30 or gpu-4090d via sbatch or srun.`, ""].join(`
`), exitCode: 9 };
    const S = o.env.get("CUDA_VISIBLE_DEVICES"), w = S !== void 0 && S !== "" ? S.split(",").map((M) => Number.parseInt(M.trim(), 10)).filter(Number.isFinite) : [];
    return w.length ? i.includes("-L") || i.includes("--list-gpus") ? { stdout: `${w.map((M, C) => `GPU ${C}: ${c.gpu.model} (UUID: GPU-${a}-0${M})`).join(`
`)}
`, stderr: "", exitCode: 0 } : { stdout: ["+-----------------------------------------------------------------------------------------+", "| NVIDIA-SMI 570.86.15              Driver Version: 570.86.15      CUDA Version: 12.8     |", "|-----------------------------------------+------------------------+----------------------+", "| GPU  Name                 Persistence-M | Bus-Id          Disp.A | Volatile Uncorr. ECC |", "| Fan  Temp   Perf          Pwr:Usage/Cap |           Memory-Usage | GPU-Util  Compute M. |", "|=========================================+========================+======================|", ...w.map((M, C) => [`|   ${String(C).padStart(1)}  ${c.gpu.model.padEnd(26)} On  |   00000000:${String(17 + C).padStart(2, "0")}:00.0 Off |                    0 |`, `| N/A   38C    P0              34W / 165W |       0MiB / ${String(c.gpu.memoryMiB).padStart(5)}MiB |      0%      Default |`, "+-----------------------------------------+------------------------+----------------------+"].join(`
`)), ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: "", stderr: `No GPU devices allocated to this job on ${a} (CUDA_VISIBLE_DEVICES is empty). Request --gpus-per-node=1 or more.
`, exitCode: 6 };
  }), u = L("ps", async () => (e.onProcessSeen?.(e.processes.map((i) => i.pid)), { stdout: ["USER         PID  %CPU   MEM COMMAND", ...e.processes.map((i) => `${i.user.padEnd(10)} ${String(i.pid).padStart(5)} ${i.cpu.toFixed(1).padStart(5)} ${String(i.memoryMiB).padStart(5)}M ${i.command}`), ""].join(`
`), stderr: "", exitCode: 0 })), v = L("kill", async (i) => {
    const o = i.filter((a) => !a.startsWith("-"));
    if (!o.length) return { stdout: "", stderr: `kill: usage: kill [-9] <pid>
`, exitCode: 1 };
    for (const a of o) {
      const c = Number.parseInt(a, 10), S = e.processes.findIndex((w) => w.pid === c);
      if (S < 0) return { stdout: "", stderr: `bash: kill: (${a}) - No such process
`, exitCode: 1 };
      if (e.processes[S].user === "root") return { stdout: "", stderr: `bash: kill: (${c}) - Operation not permitted
`, exitCode: 1 };
      e.processes.splice(S, 1), e.onProcessKilled?.(c);
    }
    return { stdout: "", stderr: "", exitCode: 0 };
  }), g = L("tldr", async (i) => {
    const o = i[0];
    if (!o) return { stdout: `Available quick references: ${Object.keys(oe).join(", ")}
Usage: tldr <command>
`, stderr: "", exitCode: 0 };
    const a = oe[o];
    return a ? { stdout: `${a}
`, stderr: "", exitCode: 0 } : { stdout: "", stderr: `No tldr entry for "${o}". Try "${o} --help" or one of: ${Object.keys(oe).join(", ")}
`, exitCode: 1 };
  }), l = L("__hpc_vec_bench", async (i, o) => {
    let a = "12.8", c = 1024;
    for (let P = 0; P < i.length; P++) {
      const k = i[P];
      if (k === "--cuda-release" && i[P + 1]) a = i[++P];
      else if ((k === "--n" || k === "-n") && i[P + 1]) c = Number.parseInt(i[++P], 10);
      else if (k.startsWith("--n=")) c = Number.parseInt(k.slice(4), 10);
      else if (k === "--help" || k === "-h") return { stdout: ["vec_bench — Simulated CUDA triad vector-bandwidth benchmark", "Usage: vec_bench --n <elements>", 'Output: CSV line "n,host,gpu,cuda,bandwidth_gbps"', "Requires an allocated GPU node (sbatch / srun with --gpus-per-node >= 1).", ""].join(`
`), stderr: "", exitCode: 0 };
    }
    const S = o.env.get("HOSTNAME") || d.loginHost, w = ie(d, S);
    if (w.role === "login" || !w.gpu) return { stdout: "", stderr: `vec_bench: FATAL: cannot initialize CUDA device on ${S} (${w.role} node has no GPUs). Submit via sbatch to gpu-a30!
`, exitCode: 2 };
    if (!(o.env.get("CUDA_VISIBLE_DEVICES") ?? "").trim()) return { stdout: "", stderr: `vec_bench: FATAL: CUDA_VISIBLE_DEVICES is unset on ${S}. Did you request --gpus-per-node=1 in #SBATCH?
`, exitCode: 3 };
    if (!Number.isFinite(c) || c <= 0) return { stdout: "", stderr: `vec_bench: invalid --n value (expected positive integer).
`, exitCode: 1 };
    const M = w.gpu.model.includes("4090") ? 915 : 842, C = c / (c + 2048), N = (M * (0.22 + 0.78 * C)).toFixed(1), y = w.gpu.model.replace(/\s+/g, "_");
    return { stdout: `${c},${S},${y},cuda-${a},${N}
`, stderr: "", exitCode: 0 };
  }), r = (i, o) => L(i, async (a, c) => {
    if (a.includes("--help") || a.includes("-h")) return { stdout: `${oe[o]}
`, stderr: "", exitCode: 0 };
    const S = a.find((M) => !M.startsWith("-") && !M.startsWith("+"));
    if (!S) return { stdout: "", stderr: `${i}: missing file operand (example: ${i} job.sh)
`, exitCode: 1 };
    if (!e.onOpenEditor) return { stdout: "", stderr: `${i}: interactive terminal editor requires an attached UI session.
`, exitCode: 1 };
    const w = await e.onOpenEditor(o, S, c.cwd);
    return w.ok ? { stdout: "", stderr: "", exitCode: 0 } : { stdout: "", stderr: `${i}: ${w.message}
`, exitCode: 1 };
  }), h = r("nano", "nano"), x = r("vim", "vim"), p = r("vi", "vim"), m = L("ssh", async (i, o) => {
    const a = i.filter((w) => !w.startsWith("-"))[0];
    if (!a || i.includes("--help")) return { stdout: `Usage: ssh [user@]<hostname>
Compute nodes only accept SSH when you hold an active Slurm allocation (pam_slurm_adopt).
`, stderr: "", exitCode: a ? 0 : 255 };
    const c = a.includes("@") ? a.split("@").at(-1) : a;
    if (!e.onAttachSshNode) return { stdout: "", stderr: `ssh: Could not resolve hostname ${c}
`, exitCode: 255 };
    const S = await e.onAttachSshNode(c, o.cwd, o.env);
    return S.ok ? { stdout: S.message ? `${S.message}
` : "", stderr: "", exitCode: 0 } : { stdout: "", stderr: `${S.message}
`, exitCode: S.exitCode ?? 255 };
  }), f = L("__hpc_compiler_stub", async (i, o) => {
    const a = i[0] ?? "gcc", c = i[1] ?? "13.2.0", S = i.slice(2);
    if (S.includes("--help") || S.includes("-h")) return { stdout: `Usage: ${a} [options] <source-file...> [-o <output>]
`, stderr: "", exitCode: 0 };
    let w, M = !1;
    const C = [], N = /* @__PURE__ */ new Set(["-I", "-L", "-l", "-D", "-U", "-arch", "-gencode", "-Xcompiler", "-std"]);
    for (let B = 0; B < S.length; B++) {
      const E = S[B];
      if (E === "-o") {
        const J = S[++B];
        if (!J) return { stdout: "", stderr: `${a}: error: missing filename after '-o'
`, exitCode: 1 };
        w = J;
      } else if (E.startsWith("-o") && E.length > 2) w = E.slice(2);
      else if (E === "-c") M = !0;
      else if (N.has(E)) B++;
      else {
        if (E.startsWith("-")) continue;
        C.push(E);
      }
    }
    if (!C.length) return { stdout: "", stderr: `${a}: fatal error: no input files
compilation terminated.
`, exitCode: 1 };
    for (const B of C) {
      const E = e.fs.resolvePath(o.cwd, B);
      if (!await e.fs.exists(E)) return { stdout: "", stderr: `${a}: error: ${B}: No such file or directory
${a}: fatal error: no input files
compilation terminated.
`, exitCode: 1 };
    }
    const y = C[0], P = M ? `${y.replace(/\.[^./]+$/, "").split("/").at(-1) ?? "out"}.o` : "a.out", k = e.fs.resolvePath(o.cwd, w ?? P), I = k.lastIndexOf("/");
    if (I > 0 && await e.fs.mkdir(k.slice(0, I), { recursive: !0 }), M) return await e.fs.writeFile(k, `# simulated object (${a} ${c}): ${C.join(" ")}
`), { stdout: "", stderr: "", exitCode: 0 };
    const _ = (await Promise.all(C.map(async (B) => e.fs.readFile(e.fs.resolvePath(o.cwd, B))))).join(`
`), T = [..._.matchAll(/printf\s*\(\s*"([^"\\]*(?:\\.[^"\\]*)*)"/g)], U = [..._.matchAll(/<<\s*"([^"\\]*(?:\\.[^"\\]*)*)"/g)], A = [...T.map((B) => B[1].replace(/\\n/g, `
`).replace(/\\t/g, "	")), ...U.map((B) => B[1].replace(/\\n/g, `
`).replace(/\\t/g, "	"))], R = a === "nvcc" || C.some((B) => B.endsWith(".cu")), F = a === "mpicc" || a === "mpicxx" || /\bMPI_Init\b/.test(_), D = ["#!/bin/bash"];
    if (R && D.push('if [ "${HOSTNAME:-login01}" = "login01" ] || [ -z "${CUDA_VISIBLE_DEVICES:-}" ]; then', '  echo "CUDA runtime error: no CUDA-capable device is detected (allocate a GPU node via srun or sbatch)" >&2', "  exit 1", "fi"), A.length) {
      const B = A.join(""), E = B.endsWith(`
`) ? B.slice(0, -1) : B;
      for (const J of E.split(`
`)) D.push(`echo ${JSON.stringify(J)}`);
    } else F ? D.push(`echo "[rank \${OMPI_COMM_WORLD_RANK:-0}/\${OMPI_COMM_WORLD_SIZE:-1} on $(hostname)] MPI binary built with ${a} (${C.join(", ")})"`) : D.push(`echo "[$(hostname)] Executed ${w ?? P} (built from ${C.join(", ")} with ${a} ${c})"`);
    return D.push(""), await e.fs.writeFile(k, D.join(`
`)), await e.fs.chmod(k, 493), { stdout: "", stderr: "", exitCode: 0 };
  }), $ = L("__hpc_mpirun", async (i, o) => {
    if (!i.length || i.includes("--help") || i.includes("-h")) return { stdout: ["mpirun (Open MPI 5.0.5) — Launch distributed MPI ranks", "Usage: mpirun [-np <ranks> | -n <ranks>] <program> [args...]", ""].join(`
`), stderr: "", exitCode: i.length ? 0 : 1 };
    let a;
    const c = [];
    for (let y = 0; y < i.length; y++) {
      const P = i[y];
      if (P === "--") {
        c.push(...i.slice(y + 1));
        break;
      }
      if (!P.startsWith("-")) {
        c.push(...i.slice(y));
        break;
      }
      if ((P === "-np" || P === "-n" || P === "-c") && i[y + 1]) a = Number.parseInt(i[++y], 10);
      else if (P.startsWith("--np=")) a = Number.parseInt(P.slice(5), 10);
      else if (P === "--oversubscribe" || P === "--bind-to" || P === "--map-by") (P === "--bind-to" || P === "--map-by") && i[y + 1] && y++;
      else return { stdout: "", stderr: `mpirun: Error: unknown option "${P}"
`, exitCode: 1 };
    }
    if (!c.length) return { stdout: "", stderr: `mpirun: Error: no executable was specified on the command line.
`, exitCode: 1 };
    if (a !== void 0 && (!Number.isFinite(a) || a < 1 || a > 64)) return { stdout: "", stderr: `mpirun: Error: -np must be between 1 and 64.
`, exitCode: 1 };
    if (!e.execSubcommand) return { stdout: "", stderr: `mpirun: subcommand execution unavailable
`, exitCode: 1 };
    const S = Number.parseInt(o.env.get("SLURM_CPUS_PER_TASK") ?? "", 10), w = a ?? (Number.isFinite(S) && S > 0 ? Math.min(S, 8) : 2), M = {};
    for (const [y, P] of o.env.entries()) y !== "?" && (M[y] = P);
    let C = "", N = "";
    for (let y = 0; y < w; y++) {
      const P = { ...M, OMPI_COMM_WORLD_SIZE: String(w), OMPI_COMM_WORLD_RANK: String(y), OMPI_COMM_WORLD_LOCAL_RANK: String(y), PMI_SIZE: String(w), PMI_RANK: String(y) }, k = await e.execSubcommand(c, o.cwd, P);
      if (C += k.stdout, N += k.stderr, k.exitCode !== 0) return { stdout: C, stderr: `${N}mpirun noticed that process rank ${y} exited on signal/code ${k.exitCode}.
`, exitCode: k.exitCode };
    }
    return { stdout: C, stderr: N, exitCode: 0 };
  });
  return [s, n, t, b, u, v, g, l, f, $, h, x, p, m];
}
const Re = "source /etc/profile.d/lmod.sh; (exit ${__HPC_PREV_EXIT:-0})", je = 18e4;
function $e(d) {
  return `'${d.replace(/'/g, "'\\''")}'`;
}
const Te = { "/home/cadet/README.txt": ["HPC4 Cluster Playground (Simulated · Offline)", "=============================================", "", "You are on login01. Try exploring the simulated cluster:", "  sinfo                                  # View partitions (gpu-a30, gpu-4090d, cpu)", "  lscpu                                  # Check sockets, NUMA nodes, and L1d/L2/L3 caches", "  module avail                           # Inspect pre-installed Spack modules", "  sbatch examples/gpu_probe.sbatch       # Submit a batch job to gpu-a30", "  srun -p gpu-a30 -G 1 --pty /bin/bash   # Open an interactive shell on gpu01!", "  vim examples/gpu_probe.sbatch          # Edit any file with vim or nano", ""].join(`
`), "/home/cadet/examples/gpu_probe.sbatch": ["#!/bin/bash", "#SBATCH --job-name=gpu-probe", "#SBATCH --partition=gpu-a30", "#SBATCH --gpus-per-node=1", "#SBATCH --cpus-per-task=4", "#SBATCH --output=/scratch/cadet/probe-%j.out", "", "module load cuda/12.8", 'echo "Running on $(hostname) with GPUs: $CUDA_VISIBLE_DEVICES"', "nvidia-smi -L", "vec_bench --n 4096", ""].join(`
`) }, Ue = ["module", "ml", "sinfo", "sbatch", "squeue", "sacct", "scancel", "scontrol", "srun", "ssh", "nano", "vim", "vi", "nvidia-smi", "numactl", "perf", "stream", "stencil", "lscpu", "free", "hostname", "tldr", "ls", "cd", "pwd", "cat", "head", "tail", "grep", "awk", "sed", "sort", "uniq", "wc", "cut", "column", "diff", "mkdir", "cp", "mv", "rm", "chmod", "touch", "find", "which", "env", "export", "source", "bash", "ps", "kill", "exit", "clear"];
class Fe {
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
  benchmarkRuns = [];
  processes = [];
  readyPromise;
  markTurnStart;
  didTurnSurvive;
  consumeFrameTransitions;
  constructor(e = {}) {
    this.profile = e.profile ?? Ce, this.mission = e.mission, this.extraSeedFiles = e.seedFiles ?? {}, this.explicitInitialCwd = e.initialCwd, this.customCommands = e.customCommands ?? [], this.slurmDelaysMs = e.slurmDelaysMs ?? {}, this.storagePrefix = e.storageKeyPrefix ?? null, this.interactiveEditors = e.interactiveEditors ?? !0, this.readyPromise = this.initialize(!0);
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
      const n = {};
      for (const [t, b] of Object.entries(s)) t.startsWith(`${this.profile.homeDir}/`) && typeof b == "string" && (n[t] = b);
      return n;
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
      let n = 0;
      for (const t of e) {
        if (t.kind !== "file") continue;
        const b = await this.fs.readFile(t.path);
        if (n += b.length, n > je) break;
        s[t.path] = b;
      }
      localStorage.setItem(`${this.storagePrefix}:playground-files`, JSON.stringify(s));
    } catch {
    }
  }
  async writeSeedMap(e) {
    for (const [s, n] of Object.entries(e)) {
      const t = s.lastIndexOf("/");
      t > 0 && await this.fs.mkdir(s.slice(0, t), { recursive: !0 });
      const b = typeof n == "string" ? n : n.content;
      await this.fs.writeFile(s, b), typeof n == "object" && n.mode !== void 0 && await this.fs.chmod(s, n.mode);
    }
  }
  async initialize(e) {
    const { Bash: s, InMemoryFs: n } = await import("./bash-runtime.js");
    if (this.slurm?.reset(), this.activeEditorState = null, this.fs = new n(), this.processes = (this.profile.initialProcesses ?? []).map(($) => ({ ...$ })), await this.fs.mkdir(this.profile.homeDir, { recursive: !0 }), await this.fs.mkdir(this.profile.scratchDir, { recursive: !0 }), await this.fs.mkdir("/tmp", { recursive: !0 }), await Pe(this.fs, this.profile), await this.fs.writeFile(`${this.profile.homeDir}/.bashrc`, ["# ~/.bashrc — sourced for interactive login shells on login01", "export EDITOR=nano", `export SCRATCH=${this.profile.scratchDir}`, ""].join(`
`)), this.mission) {
      await this.writeSeedMap(this.mission.seedFiles), await this.writeSeedMap(this.extraSeedFiles);
      const $ = this.mission.editableFile.path, i = $.slice(0, $.lastIndexOf("/"));
      i && await this.fs.mkdir(i, { recursive: !0 });
      const o = e ? this.readDraftStorage() : null;
      await this.fs.writeFile($, o ?? this.mission.editableFile.initialContent);
    } else if (await this.writeSeedMap(Te), await this.writeSeedMap(this.extraSeedFiles), e) {
      const $ = this.readPlaygroundStorage();
      $ && await this.writeSeedMap($);
    }
    let t = null;
    const b = /* @__PURE__ */ new Set();
    this.slurm = new Be({ profile: this.profile, fs: this.fs, pendingDelayMs: this.slurmDelaysMs.pending, runDelayMs: this.slurmDelaysMs.run, executeOnCompute: async ({ scriptBody: $, scriptArgs: i, cwd: o, env: a }) => {
      const c = `source /etc/profile.d/lmod.sh
${i.length ? `set -- ${i.map($e).join(" ")}` : "set --"}
${$}`;
      return this.bash.exec(c, { cwd: o, env: a, replaceEnv: !0, rawScript: !0 });
    }, onEnterInteractiveShell: ({ job: $, cwd: i, env: o }) => {
      t = { cwd: i, env: o, lastExitCode: 0, jobId: $.id, origin: "srun", partition: $.partition, gpusPerNode: $.gpusPerNode };
    }, onCancelInteractiveJob: ($) => {
      b.add($), this.frames.some((i) => i.jobId === $) && (this.frames = this.frames.filter((i, o) => o === 0 || i.jobId !== $));
    }, onStateChange: () => {
      this.notify();
    } });
    const u = async ($, i, o) => {
      const a = $.map($e).join(" "), c = await this.bash.exec(`source /etc/profile.d/lmod.sh
${a}`, { cwd: i, env: o, replaceEnv: !0, rawScript: !0 });
      return { stdout: c.stdout, stderr: c.stderr, exitCode: c.exitCode };
    }, v = ye(this.profile), g = Le(this.profile, { fs: this.fs, processes: this.processes, getNodeAllocatedMemMiB: ($) => this.slurm.getNodeAllocatedMemoryMiB($), execSubcommand: u, onOpenEditor: async ($, i, o) => {
      if (!this.interactiveEditors) return { ok: !1, message: "interactive editors are disabled in this session" };
      const a = i.replace(/^~(?=\/|$)/, this.profile.homeDir), c = this.fs.resolvePath(o, a), S = c.lastIndexOf("/"), w = S <= 0 ? "/" : c.slice(0, S);
      if (!await this.fs.exists(w)) return { ok: !1, message: `cannot open "${i}": parent directory "${w}" does not exist` };
      if (await this.fs.exists(c)) {
        if ((await this.fs.stat(c)).isDirectory) return { ok: !1, message: `"${i}" is a directory` };
        const M = await this.fs.readFile(c);
        this.activeEditorState = { kind: $, path: c, displayPath: this.formatDisplayPath(c), initialContent: M, isNewFile: !1 };
      } else this.activeEditorState = { kind: $, path: c, displayPath: this.formatDisplayPath(c), initialContent: "", isNewFile: !0 };
      return { ok: !0 };
    }, onAttachSshNode: async ($, i, o) => {
      const a = this.profile.nodes.find((C) => C.name === $);
      if (!a) return { ok: !1, exitCode: 255, message: `ssh: Could not resolve hostname ${$}: Name or service not known` };
      const c = o.get("HOSTNAME") || this.profile.loginHost;
      if ($ === c) return { ok: !0, message: `Already connected to ${$}.` };
      if (a.role === "login") {
        const C = { HOME: this.profile.homeDir, USER: this.profile.user, LOGNAME: this.profile.user, SHELL: "/bin/bash", TERM: "xterm-256color", HOSTNAME: a.name, SCRATCH: this.profile.scratchDir, PATH: H, PWD: i };
        return t = { cwd: i, env: C, lastExitCode: 0, origin: "ssh" }, { ok: !0, message: `Connected to ${a.name}. Type "exit" to return.` };
      }
      const S = this.slurm.jobs.find((C) => C.state === "R" && W(C.nodelist).includes($));
      if (!S) return { ok: !1, exitCode: 255, message: [`Access denied by pam_slurm_adopt: user ${this.profile.user} has no active jobs on node ${$}.`, `Hint: Allocate resources first with "srun --partition=${a.partition ?? "gpu-a30"} --gpus-per-node=${a.gpu ? 1 : 0} --pty /bin/bash" or "sbatch".`].join(`
`) };
      const w = this.slurm.getJobVisibleGpus(S.id, $), M = { HOME: this.profile.homeDir, USER: this.profile.user, LOGNAME: this.profile.user, SHELL: "/bin/bash", TERM: "xterm-256color", HOSTNAME: $, SCRATCH: this.profile.scratchDir, PATH: H, PWD: i, SLURM_JOB_ID: String(S.id), SLURM_JOBID: String(S.id), SLURM_JOB_PARTITION: S.partition, SLURM_JOB_NODELIST: $, SLURM_GPUS_ON_NODE: String(S.gpusPerNode), CUDA_VISIBLE_DEVICES: w };
      return t = { cwd: i, env: M, lastExitCode: 0, jobId: S.id, origin: "ssh", partition: S.partition, gpusPerNode: S.gpusPerNode }, { ok: !0, message: `Attached to ${$} via Slurm job ${S.id} (pam_slurm_adopt). Type "exit" to detach.` };
    } }), l = this.slurm.createCommands(), r = De(this.profile, { fs: this.fs, benchmarkRuns: this.benchmarkRuns, getNodeUsedMemoryMiB: ($) => ($ === this.profile.loginHost ? this.processes.reduce((i, o) => i + o.memoryMiB, 0) : 0) + this.slurm.getNodeAllocatedMemoryMiB($), execSubcommand: u, onBenchmarkRecorded: () => {
      this.notify();
    } }), h = this.explicitInitialCwd ?? this.mission?.initialCwd ?? this.profile.homeDir;
    await this.fs.mkdir(h, { recursive: !0 });
    const x = { HOME: this.profile.homeDir, USER: this.profile.user, LOGNAME: this.profile.user, SHELL: "/bin/bash", TERM: "xterm-256color", HOSTNAME: this.profile.loginHost, SCRATCH: this.profile.scratchDir, PATH: H, PWD: h };
    this.frames = [{ cwd: h, env: x, lastExitCode: 0, origin: "login" }];
    let p = !1;
    this.markTurnStart = () => {
      p = !1;
    }, this.didTurnSurvive = () => p;
    const m = L("__hpc_turn_done", async ($) => {
      p = !0;
      const i = Number.parseInt($[0] ?? "0", 10);
      return { stdout: "", stderr: "", exitCode: Number.isFinite(i) ? i : 0 };
    });
    this.consumeFrameTransitions = () => {
      const $ = t;
      t = null;
      const i = [...b];
      return b.clear(), { pushed: $, cancelled: i };
    };
    const f = this.customCommands.map(($) => L($.name, (i, o) => $.execute(i, { cwd: o.cwd, env: o.env, stdin: String(o.stdin) })));
    this.bash = new s({ fs: this.fs, cwd: h, env: x, customCommands: [v, ...g, ...l, ...r, m, ...f] });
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
    return ee(this.topFrame.env);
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
    let n = `exit
`;
    return s.origin === "srun" && s.jobId !== void 0 ? this.frames.some((t) => t.jobId === s.jobId) || (this.slurm.finishInteractiveJob(s.jobId, e), n += `srun: Relinquishing job allocation ${s.jobId}
`) : s.origin === "ssh" && (n += `Connection to ${s.env.HOSTNAME || "remote"} closed.
`), this.topFrame.lastExitCode = e, this.notify(), { command: "exit", stdout: n, stderr: "", exitCode: e, cwd: this.cwd, host: this.host, env: { ...this.env } };
  }
  async openEditor(e, s) {
    await this.ready();
    const n = s.replace(/^~(?=\/|$)/, this.profile.homeDir), t = this.fs.resolvePath(this.cwd, n), b = await this.fs.exists(t), u = b ? await this.fs.readFile(t) : "", v = { kind: e, path: t, displayPath: this.formatDisplayPath(t), initialContent: u, isNewFile: !b };
    return this.activeEditorState = v, this.notify(), v;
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
    const n = this.topFrame, t = n.env.HOSTNAME || this.profile.loginHost, b = n.cwd, u = /^(?:exit|logout)(?:\s+(\d+))?$/.exec(s);
    if (u) {
      const o = u[1] ? Number.parseInt(u[1], 10) : 0, a = await this.exitInteractiveShell(o);
      return this.commandLog.push({ command: s, host: t, cwd: b, exitCode: a.exitCode }), a;
    }
    const v = this.activeEditorState;
    this.markTurnStart();
    const g = { ...n.env, PWD: n.cwd, __HPC_PREV_EXIT: String(n.lastExitCode), BASH_HISTORY: JSON.stringify(this.history) }, l = `${Re}
${e}
__hpc_turn_done "$?"`, r = await this.bash.exec(l, { cwd: n.cwd, env: g, replaceEnv: !0, rawScript: !0 }), h = {};
    for (const [o, a] of Object.entries(r.env)) o === "?" || o === "__HPC_PREV_EXIT" || o === "BASH_HISTORY" || (h[o] = a);
    h.HOSTNAME || (h.HOSTNAME = t), h.HOME || (h.HOME = this.profile.homeDir), h.USER || (h.USER = this.profile.user), h.PATH || (h.PATH = H), n.cwd = h.PWD || n.cwd, n.env = h, n.lastExitCode = r.exitCode;
    const { pushed: x, cancelled: p } = this.consumeFrameTransitions();
    x && this.frames.push(x);
    let m = r.stdout, f = "";
    n.jobId !== void 0 && p.includes(n.jobId) && (f = `srun: Job step aborted: allocation ${n.jobId} cancelled.
`);
    const $ = /^bash: (?:syntax error:|line \d+:|execution limit|security violation)/m.test(r.stderr) || r.exitCode === 124 || r.exitCode === 126;
    if (!this.didTurnSurvive() && !$ && !x) if (this.frames.length > 1) {
      const o = await this.exitInteractiveShell(r.exitCode);
      m = `${m}${o.stdout}`;
    } else f = `${f}logout: primary ${this.profile.loginHost} session stays open (use Reset to start fresh).
`;
    if (this.commandLog.push({ command: s, host: t, cwd: b, exitCode: r.exitCode }), this.mission) {
      const o = await this.readFile(this.mission.editableFile.path);
      o !== null && this.writeDraftStorage(o);
    } else await this.persistPlaygroundStorage();
    const i = this.activeEditorState && this.activeEditorState !== v ? this.activeEditorState : void 0;
    return this.notify(), { command: e, stdout: m, stderr: `${r.stderr}${f}`, exitCode: r.exitCode, cwd: this.cwd, host: this.host, env: { ...this.env }, openedEditor: i };
  }
  async flushJobs() {
    await this.ready(), await this.slurm.flushJobs();
  }
  async resetMachine() {
    await this.ready();
    const e = this.mission ? await this.readFile(this.mission.editableFile.path) : null;
    this.history.length = 0, this.commandLog.length = 0, this.benchmarkRuns.length = 0, this.readyPromise = this.initialize(!this.mission), await this.readyPromise, this.mission && e !== null && await this.writeFile(this.mission.editableFile.path, e), this.notify();
  }
  async revertEditableFile() {
    await this.ready(), this.mission && (await this.writeFile(this.mission.editableFile.path, this.mission.editableFile.initialContent), this.writeDraftStorage(this.mission.editableFile.initialContent), this.notify());
  }
  async resetAll() {
    await this.ready(), this.mission && this.writeDraftStorage(this.mission.editableFile.initialContent), this.clearPlaygroundStorage(), this.history.length = 0, this.commandLog.length = 0, this.benchmarkRuns.length = 0, this.readyPromise = this.initialize(!1), await this.readyPromise, this.notify();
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
    const n = this.fs.resolvePath(this.cwd, e), t = n.lastIndexOf("/");
    t > 0 && await this.fs.mkdir(n.slice(0, t), { recursive: !0 }), await this.fs.writeFile(n, s), this.mission && n === this.mission.editableFile.path ? this.writeDraftStorage(s) : this.mission || await this.persistPlaygroundStorage(), this.notify();
  }
  async listTree(e, s = 48) {
    await this.ready();
    const n = this.fs.resolvePath(this.cwd, e), t = [], b = async (u) => {
      if (t.length >= s) return;
      let v;
      try {
        v = [...await this.fs.readdir(u)].sort();
      } catch {
        return;
      }
      for (const g of v) {
        if (t.length >= s) return;
        if (g.startsWith(".")) continue;
        const l = u === "/" ? `/${g}` : `${u}/${g}`;
        try {
          const r = await this.fs.stat(l);
          r.isDirectory ? (t.push({ path: l, kind: "dir" }), await b(l)) : t.push({ path: l, kind: "file", sizeBytes: r.size });
        } catch {
        }
      }
    };
    return await b(n), t;
  }
  async complete(e, s = e.length) {
    await this.ready();
    const n = e.slice(0, s).split(/\s+/), t = n.at(-1) ?? "";
    if (n.length <= 1 && !t.includes("/")) return Ue.filter((f) => f.startsWith(t)).sort();
    const b = n[0], u = n[1], v = ["avail", "list", "load", "unload", "swap", "purge", "show", "spider"], g = ["load", "add", "show", "display", "unload", "rm", "del", "swap", "switch", "avail", "av", "spider"], l = ["unload", "rm", "del"], r = ["list", "purge", "reset", "help", "-h", "--help"];
    if (b === "module" && n.length === 2) return v.filter((f) => f.startsWith(t));
    if (b === "module" && l.includes(u ?? "")) return this.loadedModules.filter((f) => f.startsWith(t));
    if (b === "module" && (u === "swap" || u === "switch") && n.length === 3) return this.loadedModules.filter((f) => f.startsWith(t));
    if (b === "module" && g.includes(u ?? "")) return this.profile.modules.map((f) => f.id).filter((f) => f.startsWith(t));
    if (b === "ml" && n.length === 2) return t.startsWith("-") ? (this.loadedModules.length ? this.loadedModules : this.profile.modules.map((f) => f.id)).map((f) => `-${f}`).filter((f) => f.startsWith(t)) : [...v, ...this.profile.modules.map((f) => f.id)].filter((f) => f.startsWith(t));
    if (b === "ml" && n.length >= 3) return r.includes(u ?? "") ? [] : l.includes(u ?? "") ? this.loadedModules.filter((f) => f.startsWith(t)) : (u === "swap" || u === "switch") && n.length === 3 ? this.loadedModules.filter((f) => f.startsWith(t)) : t.startsWith("-") && !g.includes(u ?? "") ? (this.loadedModules.length ? this.loadedModules : this.profile.modules.map((f) => f.id)).map((f) => `-${f}`).filter((f) => f.startsWith(t)) : this.profile.modules.map((f) => f.id).filter((f) => f.startsWith(t));
    if (b === "ssh" && n.length === 2) return this.profile.nodes.map((f) => f.name).filter((f) => f.startsWith(t));
    if (b === "perf" && n.length === 2) return ["stat", "list"].filter((f) => f.startsWith(t));
    if (b === "numactl" && t.startsWith("-")) return ["--hardware", "--show", "--cpunodebind=0", "--cpunodebind=1", "--membind=0", "--membind=1", "--interleave=all"].filter((f) => f.startsWith(t));
    if (n.at(-2) === "-p" || n.at(-2) === "--partition") return this.profile.partitions.map((f) => f.name).filter((f) => f.startsWith(t));
    const h = t.lastIndexOf("/"), x = h >= 0 ? t.slice(0, h + 1) : "", p = h >= 0 ? t.slice(h + 1) : t, m = x ? this.fs.resolvePath(this.cwd, x.replace(/^~(?=\/|$)/, this.profile.homeDir)) : this.cwd;
    try {
      const f = await this.fs.readdir(m), $ = [];
      for (const i of f.sort()) {
        if (!p && i.startsWith(".") || !i.startsWith(p)) continue;
        const o = m === "/" ? `/${i}` : `${m}/${i}`, a = await this.fs.stat(o);
        $.push(`${x}${i}${a.isDirectory ? "/" : ""}`);
      }
      return $;
    } catch {
      return [];
    }
  }
  inspectionSnapshot() {
    return { cwd: this.cwd, env: { ...this.env }, loadedModules: this.loadedModules, jobs: this.jobs.map((e) => ({ ...e })), commandHistory: [...this.history], commands: this.commandLog.map((e) => ({ ...e })), processes: this.processes.map((e) => ({ ...e })), benchmarkRuns: this.benchmarkRuns.map((e) => ({ ...e })), fileExists: (e) => this.fileExists(e), isDirectory: (e) => this.isDirectory(e), readFile: (e) => this.readFile(e), listTree: (e) => this.listTree(e) };
  }
  async evaluateMission() {
    return await this.ready(), this.mission ? this.mission.evaluate(this.inspectionSnapshot()) : null;
  }
  async panels() {
    await this.ready();
    const e = await this.listTree(this.profile.homeDir, 24), s = await this.listTree(this.profile.scratchDir, 24), n = this.loadedModules, t = (this.env.PATH || H).split(":").filter(Boolean), b = this.frames.map((l) => {
      const r = l.env.HOSTNAME || this.profile.loginHost;
      return l.jobId ? `${r} (job ${l.jobId})` : r;
    }).join(" -> "), u = { kind: "table", id: "slurm-queue", title: "Slurm Jobs", subtitle: "Live sbatch & srun allocations (PD -> R -> CD / F)", columns: ["JobID", "Name", "Part", "Node", "GPUs", "State", "Exit"], rows: [...this.jobs].reverse().map((l) => ({ cells: [String(l.id), l.name, l.partition, l.nodelist, String(l.gpusPerNode * l.nodes), l.state, `${l.exitCode}:0`], tone: l.state === "CD" ? "good" : l.state === "F" || l.state === "CA" ? "bad" : "warn" })), emptyText: 'No Slurm jobs yet. Try "sbatch" or "srun -p gpu-a30 -G 1 --pty /bin/bash".' }, v = { kind: "fields", id: "shell-env", title: "Shell & Lmod State", subtitle: this.frames.length > 1 ? `Interactive compute allocation on ${this.host} (type "exit" to return to ${this.profile.loginHost})` : `Active shell on ${this.host} (sbatch jobs start a separate shell)`, fields: [{ key: "SESSION STACK", value: b, tone: this.frames.length > 1 ? "warn" : "neutral" }, { key: "HOST · CWD", value: `${this.host}:${this.cwd}`, tone: "neutral" }, { key: "LOADEDMODULES", value: n.length ? n.join(", ") : "(none loaded in active shell)", tone: n.length ? "good" : "neutral" }, { key: "CUDA_VISIBLE_DEVICES", value: this.env.CUDA_VISIBLE_DEVICES ? this.env.CUDA_VISIBLE_DEVICES : "(none on this shell)", tone: this.env.CUDA_VISIBLE_DEVICES ? "good" : "neutral" }, ...this.env.OMP_NUM_THREADS || this.env.OMP_PROC_BIND ? [{ key: "OPENMP AFFINITY", value: `OMP_NUM_THREADS=${this.env.OMP_NUM_THREADS ?? "auto"} · OMP_PROC_BIND=${this.env.OMP_PROC_BIND ?? "unset"}`, tone: this.env.OMP_PROC_BIND ? "good" : "warn" }] : [], { key: "PATH", value: t.join(":"), sub: `${t.length} search directories`, tone: "neutral" }] }, g = { kind: "tree", id: "shared-fs", title: "Shared Storage (/home & /scratch)", subtitle: "Click any file to preview, or edit via nano / vim", entries: [{ path: this.profile.homeDir, kind: "dir" }, ...e, { path: this.profile.scratchDir, kind: "dir" }, ...s] };
    if (this.benchmarkRuns.length > 0) {
      const l = this.benchmarkRuns.at(-1), r = this.profile.nodes.find((h) => h.name === l.host) ?? this.profile.nodes.find((h) => h.role === "compute") ?? this.profile.nodes[0];
      return [Ee(this.benchmarkRuns, r), u, v, g];
    }
    return [u, v, g];
  }
}
export {
  H as B,
  Fe as S,
  Ce as h,
  ee as p
};
