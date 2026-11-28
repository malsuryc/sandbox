function x(h, e) {
  return { name: h, trusted: !0, execute: e };
}
const W = { id: "hpc4-sandbox", name: "HPC4 Teaching Sandbox (Simulated)", loginHost: "login01", user: "cadet", homeDir: "/home/cadet", scratchDir: "/scratch/cadet", mounts: [{ path: "/home/cadet", label: "/home/cadet", quotaSummary: "200 GB quota · backed up (14d)", retentionSummary: "Keep source code, configs, and sbatch scripts here." }, { path: "/scratch/cadet", label: "/scratch/cadet", quotaSummary: "500 GB quota · high-speed parallel FS", retentionSummary: "60-day inactivity purge, not backed up. Write job outputs & datasets here." }, { path: "/opt/spack", label: "/opt/spack", quotaSummary: "Read-only shared software stack", retentionSummary: "Pre-built compilers, MPI, and CUDA toolkits activated via Lmod." }], nodes: [{ name: "login01", role: "login", cpuModel: "Intel(R) Xeon(R) Gold 6448Y", sockets: 1, coresPerSocket: 16, memoryMiB: 65536, caches: { l1d: "48 KiB (per core)", l1i: "32 KiB (per core)", l2: "2 MiB (per core)", l3: "60 MiB (per socket)" }, state: "idle" }, { name: "gpu01", role: "compute", partition: "gpu-a30", cpuModel: "Intel(R) Xeon(R) Gold 6448Y", sockets: 2, coresPerSocket: 32, memoryMiB: 524288, caches: { l1d: "48 KiB (per core)", l1i: "32 KiB (per core)", l2: "2 MiB (per core)", l3: "60 MiB (per socket)" }, gpu: { model: "NVIDIA A30", memoryMiB: 24576, count: 4 }, state: "idle" }, { name: "gpu02", role: "compute", partition: "gpu-a30", cpuModel: "Intel(R) Xeon(R) Gold 6448Y", sockets: 2, coresPerSocket: 32, memoryMiB: 524288, caches: { l1d: "48 KiB (per core)", l1i: "32 KiB (per core)", l2: "2 MiB (per core)", l3: "60 MiB (per socket)" }, gpu: { model: "NVIDIA A30", memoryMiB: 24576, count: 4 }, state: "mix" }, { name: "gpu03", role: "compute", partition: "gpu-4090d", cpuModel: "AMD EPYC 9354 32-Core Processor", sockets: 2, coresPerSocket: 32, memoryMiB: 524288, caches: { l1d: "32 KiB (per core)", l1i: "32 KiB (per core)", l2: "1 MiB (per core)", l3: "256 MiB (per socket)" }, gpu: { model: "NVIDIA GeForce RTX 4090 D", memoryMiB: 24576, count: 4 }, state: "idle" }, { name: "cpu01", role: "compute", partition: "cpu", cpuModel: "Intel(R) Xeon(R) Gold 6448Y", sockets: 2, coresPerSocket: 32, memoryMiB: 262144, caches: { l1d: "48 KiB (per core)", l1i: "32 KiB (per core)", l2: "2 MiB (per core)", l3: "60 MiB (per socket)" }, state: "idle" }], partitions: [{ name: "gpu-a30", default: !0, maxTimeMinutes: 1440, nodes: ["gpu01", "gpu02"], summary: "4× NVIDIA A30 (24 GB HBM2) · 64 cores · 512 GiB DDR5" }, { name: "gpu-4090d", maxTimeMinutes: 720, nodes: ["gpu03"], summary: "4× NVIDIA RTX 4090 D (24 GB GDDR6X) · 64 cores · 512 GiB DDR5" }, { name: "cpu", maxTimeMinutes: 2880, nodes: ["cpu01"], summary: "CPU-only compute · 64 cores · 256 GiB DDR5 (0 GPUs)" }], modules: [{ id: "gcc/13.2", family: "compiler", version: "13.2.0", default: !0, summary: "GNU Compiler Collection 13.2.0 (C, C++, gfortran)", prefix: "/opt/spack/gcc-13.2", prependPath: ["/opt/spack/gcc-13.2/bin"], prependLdLibraryPath: ["/opt/spack/gcc-13.2/lib64"], setenv: { CC: "/opt/spack/gcc-13.2/bin/gcc", CXX: "/opt/spack/gcc-13.2/bin/g++", FC: "/opt/spack/gcc-13.2/bin/gfortran" }, executables: [{ name: "gcc", script: `#!/bin/bash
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
function q(h) {
  return typeof h.get == "function";
}
function _(h) {
  const e = q(h) ? h.get("LOADEDMODULES") : h.LOADEDMODULES;
  return e ? e.split(":").map((s) => s.trim()).filter(Boolean) : [];
}
function N(h) {
  return `'${h.replace(/'/g, "'\\''")}'`;
}
const K = `# Lmod shell initialization (/etc/profile.d/lmod.sh)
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
  else
    module load "$@"
  fi
}

logout() {
  exit "\${1:-0}"
}
`;
function G(h) {
  const e = ["-- -*- lua -*-", `-- Modulefile for ${h.id}`, `help([[${h.summary}]])`, `whatis("Name: ${h.family}")`, `whatis("Version: ${h.version}")`, `family("${h.family}")`];
  for (const s of h.prependPath ?? []) e.push(`prepend_path("PATH", "${s}")`);
  for (const s of h.prependLdLibraryPath ?? []) e.push(`prepend_path("LD_LIBRARY_PATH", "${s}")`);
  for (const [s, o] of Object.entries(h.setenv ?? {})) e.push(`setenv("${s}", "${o}")`);
  return `${e.join(`
`)}
`;
}
async function X(h, e) {
  await h.mkdir("/etc/profile.d", { recursive: !0 }), await h.writeFile("/etc/profile.d/lmod.sh", K);
  for (const s of e.modules) {
    const o = `/etc/modulefiles/${s.id}.lua`, t = o.lastIndexOf("/");
    await h.mkdir(o.slice(0, t), { recursive: !0 }), await h.writeFile(o, G(s)), await h.mkdir(`${s.prefix}/bin`, { recursive: !0 });
    for (const m of s.executables ?? []) {
      const a = `${s.prefix}/bin/${m.name}`;
      await h.writeFile(a, m.script), await h.chmod(a, 493);
    }
  }
}
function T(h, e) {
  const s = h.modules.find((t) => t.id === e);
  if (s) return s;
  const o = h.modules.filter((t) => t.id.split("/")[0] === e || t.family === e);
  if (o.length) return o.find((t) => t.default) ?? o.at(-1);
}
function A(h, e, s) {
  const o = _(e).map((u) => h.modules.find((n) => n.id === u)).filter((u) => !!u), t = s.map((u) => h.modules.find((n) => n.id === u)).filter((u) => !!u), m = new Set(h.modules.flatMap((u) => u.prependPath ?? [])), a = new Set(h.modules.flatMap((u) => u.prependLdLibraryPath ?? [])), S = (e.get("PATH") || D).split(":").filter((u) => u && !m.has(u)), c = [...t.flatMap((u) => u.prependPath ?? []), ...S].join(":") || D, i = (e.get("LD_LIBRARY_PATH") || "").split(":").filter((u) => u && !a.has(u)), d = [...t.flatMap((u) => u.prependLdLibraryPath ?? []), ...i].filter(Boolean).join(":"), r = [`export PATH=${N(c)}`];
  d ? r.push(`export LD_LIBRARY_PATH=${N(d)}`) : r.push("unset LD_LIBRARY_PATH");
  const C = /* @__PURE__ */ new Set();
  for (const u of o) for (const n of Object.keys(u.setenv ?? {})) C.add(n);
  const b = /* @__PURE__ */ new Map();
  for (const u of t) for (const [n, g] of Object.entries(u.setenv ?? {})) C.delete(n), b.set(n, g);
  for (const u of C) r.push(`unset ${u}`);
  for (const [u, n] of b) r.push(`export ${u}=${N(n)}`);
  return t.length ? (r.push(`export LOADEDMODULES=${N(t.map((u) => u.id).join(":"))}`), r.push(`export _LMFILES_=${N(t.map((u) => `/etc/modulefiles/${u.id}.lua`).join(":"))}`)) : (r.push("unset LOADEDMODULES"), r.push("unset _LMFILES_")), `${r.join(`
`)}
`;
}
function Y(h, e) {
  return x("__lmod_eval", async (s, o) => {
    const t = s[0] ?? "avail", m = s.slice(1), a = _(o.env);
    if (t === "--help" || t === "-h" || t === "help") return { stdout: ["Modules based on Lua: Lmod (HPC4 Sandbox)", "Usage:", "  module avail [pattern]       List available software modules", "  module list                  List currently loaded modules", "  module load <name> [...]     Activate module(s) in current shell", "  module unload <name> [...]   Remove module(s) from current shell", "  module swap <old> <new>      Replace one module version with another", "  module purge                 Unload all modules", "  module show <name>           Display environment changes for a module", "  module spider [pattern]      Search module descriptions", ""].join(`
`), stderr: "", exitCode: 0 };
    if (t === "avail" || t === "av") {
      const S = m[0]?.toLowerCase(), c = h.modules.filter((i) => !S || i.id.toLowerCase().includes(S) || i.summary.toLowerCase().includes(S));
      return c.length ? { stdout: ["------------------------- /etc/modulefiles -------------------------", ...c.map((i) => {
        const d = [i.default ? "D" : "", a.includes(i.id) ? "L" : ""].filter(Boolean).join(","), r = d ? ` (${d})` : "";
        return `   ${(i.id + r).padEnd(22)} ${i.summary}`;
      }), "", "  Where: D = Default module, L = Currently loaded", ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: "", stderr: `No modules matching "${m[0]}" found in /etc/modulefiles.
`, exitCode: 1 };
    }
    if (t === "spider") {
      const S = m[0]?.toLowerCase();
      return { stdout: ["----------------------------------------------------------------------------", "  Spack / Lmod Software Stack:", "----------------------------------------------------------------------------", ...h.modules.filter((c) => !S || c.id.toLowerCase().includes(S) || c.summary.toLowerCase().includes(S)).map((c) => `  ${c.id.padEnd(16)} : ${c.summary} (${c.prefix})`), ""].join(`
`), stderr: "", exitCode: 0 };
    }
    if (t === "list") return a.length ? { stdout: ["Currently Loaded Modules:", ...a.map((S, c) => `  ${c + 1}) ${S}`), ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: `No modules loaded
`, stderr: "", exitCode: 0 };
    if (t === "show" || t === "display") {
      const S = m[0];
      if (!S) return { stdout: "", stderr: `Lmod error: module show requires a module name.
`, exitCode: 1 };
      const c = T(h, S);
      return c ? { stdout: ["-------------------------------------------------------------------", `   /etc/modulefiles/${c.id}.lua:`, "-------------------------------------------------------------------", G(c).trimEnd(), ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: "", stderr: `Lmod has detected the following error: Unable to find module "${S}".
`, exitCode: 1 };
    }
    if (t === "purge" || t === "reset") return { stdout: A(h, o.env, []), stderr: "", exitCode: 0 };
    if (t === "unload" || t === "rm" || t === "del") {
      if (!m.length) return { stdout: "", stderr: `Lmod error: specify at least one module to unload.
`, exitCode: 1 };
      const S = a.filter((c) => !m.some((i) => c === i || c.startsWith(`${i}/`)));
      return { stdout: A(h, o.env, S), stderr: "", exitCode: 0 };
    }
    if (t === "swap" || t === "switch") {
      if (m.length < 2) return { stdout: "", stderr: `Usage: module swap <old-module> <new-module>
`, exitCode: 1 };
      const [S, c] = m, i = T(h, c);
      if (!i) return { stdout: "", stderr: `Lmod has detected the following error: The following module(s) are unknown: "${c}"
`, exitCode: 1 };
      const d = a.filter((r) => r !== S && !r.startsWith(`${S}/`) && r !== i.id);
      return d.push(i.id), { stdout: A(h, o.env, d), stderr: "", exitCode: 0 };
    }
    if (t === "load" || t === "add") {
      if (!m.length) return { stdout: "", stderr: `Lmod error: module load requires at least one module name.
`, exitCode: 1 };
      const S = [...a], c = [];
      for (const i of m) {
        const d = T(h, i);
        if (!d) return { stdout: "", stderr: `Lmod has detected the following error: The following module(s) are unknown: "${i}"
Try "module avail" to view available modules.
`, exitCode: 1 };
        const r = S.findIndex((C) => {
          const b = h.modules.find((u) => u.id === C);
          return b && b.family === d.family && b.id !== d.id;
        });
        if (r >= 0) {
          const C = S[r];
          S[r] = d.id, c.push(`Lmod is automatically replacing "${C}" with "${d.id}".`);
        } else S.includes(d.id) || S.push(d.id);
      }
      return { stdout: A(h, o.env, S), stderr: c.length ? `${c.join(`
`)}
` : "", exitCode: 0 };
    }
    return { stdout: "", stderr: `Lmod error: unknown subcommand "${t}". Try "module --help".
`, exitCode: 1 };
  });
}
function H(h) {
  const e = /^(\d+)\s*([kmgKMG]?)[bB]?$/.exec(h.trim());
  if (!e) return null;
  const s = Number.parseInt(e[1], 10), o = (e[2] || "M").toUpperCase();
  return o === "K" ? Math.max(1, Math.round(s / 1024)) : o === "G" ? s * 1024 : s;
}
function F(h) {
  const e = h.split(":");
  if (e[0] !== "gpu") return null;
  const s = e.at(-1);
  if (s === "gpu") return 1;
  const o = Number.parseInt(s, 10);
  return Number.isFinite(o) && o >= 0 ? o : null;
}
function k(h, e) {
  const s = [];
  for (let o = 0; o < h.length; o++) {
    const t = h[o], m = () => h[++o];
    if (t === "--") {
      s.push(...h.slice(o + 1));
      break;
    }
    if (t === "-p" || t === "--partition") {
      const a = m();
      if (!a) return { rest: s, error: `${t} requires a partition name` };
      e.partition = a;
    } else if (t.startsWith("--partition=")) e.partition = t.slice(12);
    else if (t === "-N" || t === "--nodes") {
      const a = Number.parseInt(m() ?? "", 10);
      if (!Number.isFinite(a) || a < 1) return { rest: s, error: "invalid --nodes count" };
      e.nodes = a;
    } else if (t.startsWith("--nodes=")) {
      const a = Number.parseInt(t.slice(8), 10);
      if (!Number.isFinite(a) || a < 1) return { rest: s, error: "invalid --nodes count" };
      e.nodes = a;
    } else if (t === "-c" || t === "--cpus-per-task") {
      const a = Number.parseInt(m() ?? "", 10);
      if (!Number.isFinite(a) || a < 1) return { rest: s, error: "invalid --cpus-per-task count" };
      e.cpusPerTask = a;
    } else if (t.startsWith("--cpus-per-task=")) {
      const a = Number.parseInt(t.slice(16), 10);
      if (!Number.isFinite(a) || a < 1) return { rest: s, error: "invalid --cpus-per-task count" };
      e.cpusPerTask = a;
    } else if (t === "-G" || t === "--gpus" || t === "--gpus-per-node") {
      const a = Number.parseInt(m() ?? "", 10);
      if (!Number.isFinite(a) || a < 0) return { rest: s, error: `invalid ${t} count` };
      e.gpusPerNode = a;
    } else if (t.startsWith("--gpus-per-node=")) {
      const a = Number.parseInt(t.slice(16), 10);
      if (!Number.isFinite(a) || a < 0) return { rest: s, error: "invalid --gpus-per-node count" };
      e.gpusPerNode = a;
    } else if (t.startsWith("--gpus=")) {
      const a = Number.parseInt(t.slice(7), 10);
      if (!Number.isFinite(a) || a < 0) return { rest: s, error: "invalid --gpus count" };
      e.gpusPerNode = a;
    } else if (t.startsWith("--gres=")) {
      const a = F(t.slice(7));
      if (a === null) return { rest: s, error: `unsupported --gres specification "${t}"` };
      e.gpusPerNode = a;
    } else if (t === "--gres") {
      const a = F(m() ?? "");
      if (a === null) return { rest: s, error: "unsupported --gres specification" };
      e.gpusPerNode = a;
    } else if (t === "--mem") {
      const a = H(m() ?? "");
      if (a === null) return { rest: s, error: "invalid --mem specification" };
      e.memoryMiB = a;
    } else if (t.startsWith("--mem=")) {
      const a = H(t.slice(6));
      if (a === null) return { rest: s, error: "invalid --mem specification" };
      e.memoryMiB = a;
    } else if (t === "-t" || t === "--time") {
      const a = m();
      if (!a) return { rest: s, error: "--time requires a value" };
      e.timeLimit = a;
    } else if (t.startsWith("--time=")) e.timeLimit = t.slice(7);
    else if (t === "-J" || t === "--job-name") {
      const a = m();
      if (!a) return { rest: s, error: "--job-name requires a value" };
      e.jobName = a;
    } else if (t.startsWith("--job-name=")) e.jobName = t.slice(11);
    else if (t === "-o" || t === "--output") {
      const a = m();
      if (!a) return { rest: s, error: "--output requires a path" };
      e.outputPattern = a;
    } else if (t.startsWith("--output=")) e.outputPattern = t.slice(9);
    else if (t === "-e" || t === "--error") {
      const a = m();
      if (!a) return { rest: s, error: "--error requires a path" };
      e.errorPattern = a;
    } else if (t.startsWith("--error=")) e.errorPattern = t.slice(8);
    else if (t === "-D" || t === "--chdir") {
      const a = m();
      if (!a) return { rest: s, error: "--chdir requires a directory" };
      e.chdir = a;
    } else if (t.startsWith("--chdir=")) e.chdir = t.slice(8);
    else if (t.startsWith("--export=")) e.exportAll = t.slice(9).toUpperCase() === "ALL";
    else {
      if (t.startsWith("-") && s.length === 0) return { rest: s, error: `unrecognized option "${t}"` };
      s.push(...h.slice(o));
      break;
    }
  }
  return { rest: s };
}
function z(h) {
  return (h.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) ?? []).map((e) => e.replace(/^['"]|['"]$/g, ""));
}
function Z(h) {
  const e = h.split(/\r?\n/), s = !!e[0]?.startsWith("#!"), o = [];
  for (let t = 0; t < e.length; t++) {
    const m = e[t].trim();
    if (!(t === 0 && m.startsWith("#!")) && m) {
      if (m.startsWith("#SBATCH")) {
        const a = m.slice(7).trim();
        a && o.push(z(a));
        continue;
      }
      if (!m.startsWith("#")) break;
    }
  }
  return { directives: o, hasShebang: s };
}
function U(h, e, s, o) {
  const t = h.replace(/%j/g, String(o.jobId)).replace(/%x/g, o.jobName).replace(/%N/g, o.node).replace(/%u/g, o.user);
  return s.resolvePath(e, t);
}
function O(h) {
  const e = h.lastIndexOf("/");
  return e >= 0 ? h.slice(e + 1) : h;
}
function B(h) {
  const e = h.lastIndexOf("/");
  return e <= 0 ? "/" : h.slice(0, e);
}
class Q {
  jobs = [];
  nextJobId;
  inFlight = /* @__PURE__ */ new Set();
  timers = /* @__PURE__ */ new Set();
  cancelledIds = /* @__PURE__ */ new Set();
  opts;
  constructor(e) {
    this.opts = e, this.nextJobId = e.firstJobId ?? 1405015;
  }
  defaultPartition() {
    return this.opts.profile.partitions.find((e) => e.default) ?? this.opts.profile.partitions[0];
  }
  resolveAllocation(e, s, o, t, m) {
    const a = this.opts.profile.partitions.find((C) => C.name === e);
    if (!a) return { error: `invalid partition specified: ${e} (available: ${this.opts.profile.partitions.map((C) => C.name).join(", ")})` };
    if (s > a.nodes.length) return { error: `Requested node count (${s}) exceeds partition "${a.name}" capacity (${a.nodes.length})` };
    const S = a.nodes.map((C) => this.opts.profile.nodes.find((b) => b.name === C)).filter((C) => !!C), c = S.find((C) => C.state !== "down") ?? S[0];
    if (!c) return { error: `No nodes available in partition "${a.name}"` };
    const i = c.sockets * c.coresPerSocket;
    if (o > i) return { error: `Requested --cpus-per-task=${o} exceeds ${c.name} capacity (${i} CPUs)` };
    const d = c.gpu?.count ?? 0;
    if (t > d) return { error: `Requested --gpus-per-node=${t} unavailable in partition "${a.name}" (${c.name} has ${d} GPUs)` };
    const r = m ?? Math.min(16384, c.memoryMiB);
    return r > c.memoryMiB ? { error: `Requested --mem=${r}M exceeds ${c.name} memory (${c.memoryMiB}M)` } : { partition: a, node: c, memMiB: r };
  }
  waitDelay(e) {
    return e <= 0 ? Promise.resolve() : new Promise((s) => {
      const o = setTimeout(() => {
        this.timers.delete(o), s();
      }, e);
      this.timers.add(o);
    });
  }
  async flushJobs() {
    for (; this.inFlight.size > 0; ) await Promise.all([...this.inFlight]);
  }
  reset() {
    for (const e of this.timers) clearTimeout(e);
    this.timers.clear(), this.cancelledIds.clear(), this.jobs.length = 0;
  }
  finishInteractiveJob(e, s = 0) {
    const o = this.jobs.find((t) => t.id === e);
    !o || o.state !== "R" && o.state !== "PD" || (o.exitCode = s, o.elapsedSeconds = Math.max(1, Math.round((Date.now() - o.submittedAtMs) / 1e3)), o.state = s === 0 ? "CD" : "F", o.reason = s === 0 ? "None" : "NonZeroExitCode", this.opts.onStateChange?.());
  }
  scheduleJobExecution(e, s, o, t, m) {
    const a = (async () => {
      const S = this.opts.pendingDelayMs ?? 350, c = this.opts.runDelayMs ?? 550;
      if (await this.waitDelay(S), this.cancelledIds.has(e.id)) return;
      e.state = "R", e.reason = "None", this.opts.onStateChange?.();
      const i = Array.from({ length: e.gpusPerNode }, (g, p) => String(p)).join(","), d = { HOME: this.opts.profile.homeDir, USER: this.opts.profile.user, LOGNAME: this.opts.profile.user, SHELL: "/bin/bash", PATH: D, HOSTNAME: e.nodelist, PWD: e.workDir, SCRATCH: this.opts.profile.scratchDir, SLURM_CLUSTER_NAME: this.opts.profile.id, SLURM_JOB_ID: String(e.id), SLURM_JOBID: String(e.id), SLURM_JOB_NAME: e.name, SLURM_JOB_PARTITION: e.partition, SLURM_JOB_NODELIST: e.nodelist, SLURM_NODELIST: e.nodelist, SLURM_NNODES: String(e.nodes), SLURM_CPUS_PER_TASK: String(e.cpusPerTask), SLURM_MEM_PER_NODE: String(e.memoryMiB), SLURM_SUBMIT_DIR: e.workDir, SLURM_GPUS_ON_NODE: String(e.gpusPerNode), CUDA_VISIBLE_DEVICES: i };
      if (m) {
        for (const [g, p] of t.entries()) g !== "?" && !(g in d) && (d[g] = p);
        t.has("PATH") && (d.PATH = t.get("PATH"));
      }
      const r = B(e.stdoutPath), C = B(e.stderrPath), b = await this.opts.fs.exists(r), u = await this.opts.fs.exists(C);
      if (!b || !u) {
        const g = b ? C : r;
        e.state = "F", e.exitCode = 1, e.elapsedSeconds = 1, e.reason = `MissingOutputDir(${g})`, this.opts.onStateChange?.();
        return;
      }
      if (await this.waitDelay(c), this.cancelledIds.has(e.id)) return;
      const n = await this.opts.executeOnCompute({ scriptBody: s, scriptArgs: o, cwd: e.workDir, env: d });
      this.cancelledIds.has(e.id) || (e.stdoutPath === e.stderrPath ? await this.opts.fs.writeFile(e.stdoutPath, `${n.stdout}${n.stderr}`) : (await this.opts.fs.writeFile(e.stdoutPath, n.stdout), await this.opts.fs.writeFile(e.stderrPath, n.stderr)), e.exitCode = n.exitCode, e.elapsedSeconds = Math.max(1, Math.round((S + c) / 1e3) || 2), e.loadedModulesAtFinish = _(n.env), e.state = n.exitCode === 0 ? "CD" : "F", e.reason = n.exitCode === 0 ? "None" : "NonZeroExitCode", this.opts.onStateChange?.());
    })();
    this.inFlight.add(a), a.finally(() => {
      this.inFlight.delete(a);
    });
  }
  createCommands() {
    const e = x("sinfo", async (c) => (this.opts.onCommandInspect?.("sinfo"), c.includes("-N") || c.includes("-l") ? { stdout: ["NODELIST   NODES PARTITION       STATE CPUS    MEMORY GRES", ...this.opts.profile.nodes.filter((i) => i.role === "compute").map((i) => {
      const d = i.sockets * i.coresPerSocket, r = i.gpu ? `gpu:${i.gpu.model.includes("4090") ? "4090d" : "a30"}:${i.gpu.count}` : "(null)";
      return `${i.name.padEnd(10)} ${"1".padStart(5)} ${(i.partition ?? "-").padEnd(15)} ${(i.state ?? "idle").padEnd(5)} ${String(d).padStart(4)} ${String(i.memoryMiB).padStart(9)} ${r}`;
    }), ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: ["PARTITION  AVAIL  TIMELIMIT  NODES  STATE NODELIST", ...this.opts.profile.partitions.map((i) => {
      const d = i.default ? `${i.name}*` : i.name, r = Math.floor(i.maxTimeMinutes / 60), C = r >= 24 ? `${Math.floor(r / 24)}-${String(r % 24).padStart(2, "0")}:00:00` : `${String(r).padStart(2, "0")}:00:00`, b = i.nodes.length > 1 ? `${i.nodes[0].replace(/\d+$/, "")}[${i.nodes.map((u) => /\d+$/.exec(u)?.[0] ?? u).join(",")}]` : i.nodes[0];
      return `${d.padEnd(10)} ${"up".padEnd(6)} ${C.padStart(9)}  ${String(i.nodes.length).padStart(5)}   idle ${b}`;
    }), ""].join(`
`), stderr: "", exitCode: 0 })), s = x("squeue", async (c) => (this.opts.onCommandInspect?.("squeue"), c.includes("--help") || c.includes("-h") ? { stdout: `Usage: squeue [-u user] [-j jobid]
Shows queued (PD) and running (R) jobs. Use "sacct" for completed jobs.
`, stderr: "", exitCode: 0 } : { stdout: ["             JOBID PARTITION     NAME     USER ST       TIME  NODES NODELIST(REASON)", ...this.jobs.filter((i) => i.state === "PD" || i.state === "R").map((i) => {
      const d = i.state === "PD" ? "0:00" : `0:${String(Math.max(1, i.elapsedSeconds)).padStart(2, "0")}`, r = i.state === "PD" ? `(${i.reason})` : i.nodelist;
      return `${String(i.id).padStart(18)} ${i.partition.padStart(9)} ${i.name.slice(0, 8).padStart(8)} ${i.user.padStart(8)} ${i.state.padStart(2)} ${d.padStart(10)} ${String(i.nodes).padStart(6)} ${r}`;
    }), ""].join(`
`), stderr: "", exitCode: 0 })), o = x("sacct", async () => {
      this.opts.onCommandInspect?.("sacct");
      const c = { PD: "PENDING", R: "RUNNING", CD: "COMPLETED", F: "FAILED", CA: "CANCELLED" };
      return { stdout: ["JobID           JobName  Partition  AllocGPUS      State ExitCode", "------------ ---------- ---------- ---------- ---------- --------", ...this.jobs.map((i) => `${String(i.id).padEnd(12)} ${i.name.slice(0, 10).padEnd(10)} ${i.partition.padEnd(10)} ${String(i.gpusPerNode * i.nodes).padStart(10)} ${c[i.state].padEnd(10)} ${`${i.exitCode}:0`.padStart(8)}`), ""].join(`
`), stderr: "", exitCode: 0 };
    }), t = x("scancel", async (c) => {
      if (!c.length) return { stdout: "", stderr: `scancel: error: Specify a job ID or -u <user>
`, exitCode: 1 };
      if (c.includes("-u") || c.includes("--me")) {
        for (const i of this.jobs) (i.state === "PD" || i.state === "R") && (this.cancelledIds.add(i.id), i.state = "CA", i.reason = "CancelledByUser", this.opts.onCancelInteractiveJob?.(i.id));
        return this.opts.onStateChange?.(), { stdout: "", stderr: "", exitCode: 0 };
      }
      for (const i of c) {
        const d = Number.parseInt(i, 10), r = this.jobs.find((C) => C.id === d);
        if (!r) return { stdout: "", stderr: `scancel: error: Kill job error on job id ${i}: Invalid job id specified
`, exitCode: 1 };
        (r.state === "PD" || r.state === "R") && (this.cancelledIds.add(r.id), r.state = "CA", r.reason = "CancelledByUser", this.opts.onCancelInteractiveJob?.(r.id));
      }
      return this.opts.onStateChange?.(), { stdout: "", stderr: "", exitCode: 0 };
    }), m = x("scontrol", async (c) => {
      if (this.opts.onCommandInspect?.("scontrol"), c[0] === "show" && c[1] === "job") {
        const i = c[2] ? Number.parseInt(c[2], 10) : void 0, d = i !== void 0 ? this.jobs.filter((r) => r.id === i) : this.jobs;
        return d.length ? { stdout: `${d.map((r) => [`JobId=${r.id} JobName=${r.name}`, `   UserId=${r.user}(1000) JobState=${r.state} Reason=${r.reason}`, `   Partition=${r.partition} NodeList=${r.nodelist}`, `   NumNodes=${r.nodes} NumCPUs=${r.cpusPerTask} TresPerNode=${r.gpusPerNode > 0 ? `gres:gpu:${r.gpusPerNode}` : "cpu"}`, `   WorkDir=${r.workDir}`, `   Command=${r.scriptPath}`, `   StdOut=${r.stdoutPath}`, `   StdErr=${r.stderrPath}`, `   ExitCode=${r.exitCode}:0`].join(`
`)).join(`

`)}
`, stderr: "", exitCode: 0 } : { stdout: "", stderr: `slurm_load_jobs error: Invalid job id specified
`, exitCode: 1 };
      }
      if (c[0] === "show" && c[1] === "node") {
        const i = c[2], d = i ? this.opts.profile.nodes.filter((r) => r.name === i) : this.opts.profile.nodes;
        return d.length ? { stdout: `${d.map((r) => [`NodeName=${r.name} Arch=x86_64 CoresPerSocket=${r.coresPerSocket} Sockets=${r.sockets}`, `   RealMemory=${r.memoryMiB} State=${(r.state ?? "idle").toUpperCase()}`, `   Partitions=${r.partition ?? "(login-only)"} Gres=${r.gpu ? `gpu:${r.gpu.count}(${r.gpu.model})` : "(null)"}`].join(`
`)).join(`

`)}
`, stderr: "", exitCode: 0 } : { stdout: "", stderr: `Node ${i} not found
`, exitCode: 1 };
      }
      return { stdout: `Usage: scontrol show job [jobid] | scontrol show node [nodename]
`, stderr: "", exitCode: 0 };
    }), a = x("sbatch", async (c, i) => {
      if (!c.length || c.includes("--help") || c.includes("-h")) return { stdout: ["Usage: sbatch [options] <script.sh> [script-args...]", "Common options:", "  -p, --partition=<name>       Target partition (default: gpu-a30)", "  --gpus-per-node=<count>      GPUs requested per node", "  -c, --cpus-per-task=<count>  CPUs per task (default: 1)", "  --mem=<MB|GB>                Memory limit (e.g. 16G)", "  -t, --time=<HH:MM:SS>        Walltime limit", "  -J, --job-name=<name>        Job label in queue", "  -o, --output=<path>          Stdout file (%j = jobid, %x = name)", "  -e, --error=<path>           Stderr file (defaults to --output)", ""].join(`
`), stderr: "", exitCode: c.length ? 0 : 1 };
      const d = k(c, { nodes: 1, cpusPerTask: 1, gpusPerNode: 0, timeLimit: "00:15:00", exportAll: !1 });
      if (d.error) return { stdout: "", stderr: `sbatch: error: ${d.error}
`, exitCode: 1 };
      const r = d.rest[0], C = d.rest.slice(1);
      if (!r) return { stdout: "", stderr: `sbatch: error: No batch script specified
`, exitCode: 1 };
      const b = this.opts.fs.resolvePath(i.cwd, r);
      if (!await this.opts.fs.exists(b)) return { stdout: "", stderr: `sbatch: error: Unable to open file ${r}: No such file or directory
`, exitCode: 1 };
      const u = await this.opts.fs.readFile(b), { directives: n, hasShebang: g } = Z(u);
      if (!g) return { stdout: "", stderr: `sbatch: error: This does not look like a batch script. The first line must start with #! followed by the path to an interpreter (e.g. #!/bin/bash).
`, exitCode: 1 };
      const p = { nodes: 1, cpusPerTask: 1, gpusPerNode: 0, timeLimit: "00:15:00", exportAll: !1 };
      for (const J of n) {
        const R = k(J, p);
        if (R.error) return { stdout: "", stderr: `sbatch: error: in #SBATCH directive: ${R.error}
`, exitCode: 1 };
      }
      k(c, p);
      const l = p.partition ?? this.defaultPartition().name, f = this.resolveAllocation(l, p.nodes, p.cpusPerTask, p.gpusPerNode, p.memoryMiB);
      if ("error" in f) return { stdout: "", stderr: `sbatch: error: Batch job submission failed: ${f.error}
`, exitCode: 1 };
      const y = p.chdir ? this.opts.fs.resolvePath(i.cwd, p.chdir) : i.cwd, w = p.outputPattern ? B(U(p.outputPattern, y, this.opts.fs, { jobId: this.nextJobId, jobName: p.jobName ?? O(b), node: f.node.name, user: this.opts.profile.user })) : y, v = this.nextJobId++, P = p.jobName ?? O(b), M = { jobId: v, jobName: P, node: f.node.name, user: this.opts.profile.user }, I = U(p.outputPattern ?? "slurm-%j.out", y, this.opts.fs, M), $ = p.errorPattern ? U(p.errorPattern, y, this.opts.fs, M) : I, E = { id: v, name: P, user: this.opts.profile.user, partition: f.partition.name, nodes: p.nodes, cpusPerTask: p.cpusPerTask, gpusPerNode: p.gpusPerNode, memoryMiB: f.memMiB, timeLimit: p.timeLimit, scriptPath: b, workDir: y, stdoutPath: I, stderrPath: $, submittedAtMs: Date.now(), state: "PD", reason: "Priority", nodelist: f.node.name, exitCode: 0, elapsedSeconds: 0 };
      this.jobs.push(E), this.opts.onStateChange?.(), this.scheduleJobExecution(E, u, C, i.env, p.exportAll);
      const V = await this.opts.fs.exists(w) ? "" : `sbatch: warning: Output directory "${w}" does not exist yet — create it with "mkdir -p ${w}" or the job will fail to write logs.
`;
      return { stdout: `Submitted batch job ${v}
`, stderr: V, exitCode: 0 };
    }), S = x("srun", async (c, i) => {
      if (this.opts.onCommandInspect?.("srun"), !c.length || c.includes("--help") || c.includes("-h")) return { stdout: ["Usage: srun [options] <command> [args...]", "Examples:", "  srun --partition=gpu-a30 --gpus-per-node=1 nvidia-smi", "  srun --partition=gpu-a30 --gpus-per-node=1 --pty /bin/bash", ""].join(`
`), stderr: "", exitCode: c.length ? 0 : 1 };
      const d = { nodes: 1, cpusPerTask: 1, gpusPerNode: 0, timeLimit: "00:30:00", exportAll: !0 }, r = c.includes("--pty"), C = c.filter(($) => $ !== "--pty"), b = k(C, d);
      if (b.error) return { stdout: "", stderr: `srun: error: ${b.error}
`, exitCode: 1 };
      if (!b.rest.length) return { stdout: "", stderr: `srun: error: Missing command to execute on compute node
`, exitCode: 1 };
      const u = d.partition ?? this.defaultPartition().name, n = this.resolveAllocation(u, d.nodes, d.cpusPerTask, d.gpusPerNode, d.memoryMiB);
      if ("error" in n) return { stdout: "", stderr: `srun: error: Unable to allocate resources: ${n.error}
`, exitCode: 1 };
      const g = Array.from({ length: d.gpusPerNode }, ($, E) => String(E)).join(","), p = d.chdir ? this.opts.fs.resolvePath(i.cwd, d.chdir) : i.cwd, l = {};
      if (d.exportAll) for (const [$, E] of i.env.entries()) $ !== "?" && (l[$] = E);
      else l.HOME = this.opts.profile.homeDir, l.USER = this.opts.profile.user, l.LOGNAME = this.opts.profile.user, l.SHELL = "/bin/bash", l.PATH = D, l.SCRATCH = this.opts.profile.scratchDir;
      l.HOSTNAME = n.node.name, l.PWD = p, l.SLURM_CLUSTER_NAME = this.opts.profile.id, l.SLURM_JOB_PARTITION = n.partition.name, l.SLURM_JOB_NODELIST = n.node.name, l.SLURM_NODELIST = n.node.name, l.SLURM_NNODES = String(d.nodes), l.SLURM_CPUS_PER_TASK = String(d.cpusPerTask), l.SLURM_GPUS_ON_NODE = String(d.gpusPerNode), l.CUDA_VISIBLE_DEVICES = g;
      const f = O(b.rest[0]), y = /* @__PURE__ */ new Set(["bash", "sh", "zsh"]), w = b.rest.slice(1).every(($) => $ === "-i" || $ === "-l" || $ === "--login");
      if (r && y.has(f) && w && this.opts.onEnterInteractiveShell) {
        const $ = this.nextJobId++;
        l.SLURM_JOB_ID = String($), l.SLURM_JOBID = String($);
        const E = { id: $, name: d.jobName ?? "interactive", user: this.opts.profile.user, partition: n.partition.name, nodes: d.nodes, cpusPerTask: d.cpusPerTask, gpusPerNode: d.gpusPerNode, memoryMiB: n.memMiB, timeLimit: d.timeLimit, scriptPath: b.rest.join(" "), workDir: p, stdoutPath: "(interactive pty)", stderrPath: "(interactive pty)", submittedAtMs: Date.now(), state: "R", reason: "None", nodelist: n.node.name, exitCode: 0, elapsedSeconds: 1 };
        return this.jobs.push(E), this.opts.onEnterInteractiveShell({ job: E, cwd: p, env: l }), this.opts.onStateChange?.(), { stdout: [`srun: job ${$} queued and waiting for resources`, `srun: job ${$} has been allocated resources (${n.node.name}, ${d.gpusPerNode} GPU${d.gpusPerNode === 1 ? "" : "s"})`, ""].join(`
`), stderr: "", exitCode: 0 };
      }
      const v = this.nextJobId++;
      l.SLURM_JOB_ID = String(v), l.SLURM_JOBID = String(v);
      const P = { id: v, name: d.jobName ?? f, user: this.opts.profile.user, partition: n.partition.name, nodes: d.nodes, cpusPerTask: d.cpusPerTask, gpusPerNode: d.gpusPerNode, memoryMiB: n.memMiB, timeLimit: d.timeLimit, scriptPath: b.rest.join(" "), workDir: p, stdoutPath: "(srun)", stderrPath: "(srun)", submittedAtMs: Date.now(), state: "R", reason: "None", nodelist: n.node.name, exitCode: 0, elapsedSeconds: 1 };
      this.jobs.push(P), this.opts.onStateChange?.();
      const M = b.rest.map(($) => `'${$.replace(/'/g, "'\\''")}'`).join(" "), I = await this.opts.executeOnCompute({ scriptBody: M, scriptArgs: [], cwd: p, env: l });
      return P.exitCode = I.exitCode, P.loadedModulesAtFinish = _(I.env), P.state = I.exitCode === 0 ? "CD" : "F", P.reason = I.exitCode === 0 ? "None" : "NonZeroExitCode", this.opts.onStateChange?.(), { stdout: I.stdout, stderr: I.stderr, exitCode: I.exitCode };
    });
    return [e, s, o, t, m, a, S];
  }
}
function j(h, e) {
  return h.nodes.find((s) => s.name === e) ?? h.nodes.find((s) => s.name === h.loginHost) ?? h.nodes[0];
}
const L = { sinfo: ["sinfo — View Slurm partitions and compute-node availability.", "  sinfo                  Show partitions, state, time limits, and nodelist", "  sinfo -N -l            List individual nodes with CPU, memory, and GPU GRES"].join(`
`), sbatch: ["sbatch — Submit a batch script to Slurm for compute-node execution.", "  sbatch job.sh                              Submit script using its #SBATCH headers", "  sbatch --partition=gpu-a30 --gpus-per-node=1 job.sh   Override resources on CLI"].join(`
`), squeue: ["squeue — Inspect queued (PD) and running (R) Slurm jobs.", "  squeue                 List active jobs in queue", "  squeue -u $USER        Show only your submitted jobs"].join(`
`), scancel: ["scancel — Cancel a queued or running Slurm job.", "  scancel 1405015        Cancel job by JobID", "  scancel -u $USER       Cancel all of your active jobs"].join(`
`), sacct: ["sacct — View accounting history and exit codes of submitted jobs.", "  sacct                  Show JobID, JobName, Partition, State, and ExitCode"].join(`
`), srun: ["srun — Launch a command or interactive shell inside a Slurm compute allocation.", "  srun --partition=gpu-a30 --gpus-per-node=1 nvidia-smi", '  srun --partition=gpu-a30 --gpus-per-node=1 --pty /bin/bash   (interactive node shell; type "exit" to leave)'].join(`
`), module: ["module (Lmod) — Modify current shell environment to activate Spack software.", "  module avail           List available toolkits in /etc/modulefiles", "  module load cuda/12.8  Prepend CUDA 12.8 bin/lib paths to current shell", "  module list            Show currently loaded modules", "  module purge           Unload all active modules"].join(`
`), "nvidia-smi": ["nvidia-smi — Display NVIDIA GPU device status and memory usage.", "  Note: login01 has no GPUs attached. Run via sbatch or srun on gpu-a30 / gpu-4090d."].join(`
`), nano: ["nano — Beginner-friendly terminal file editor.", "  nano job.sh            Open job.sh in the terminal buffer (Ctrl+O / Ctrl+S save, Ctrl+X exit)"].join(`
`), vim: ["vim — Modal terminal file editor (Normal, Insert, and :command modes).", '  vim job.sh             Press "i" to insert, "Esc" for Normal mode, ":wq" to save & quit, ":q!" to discard'].join(`
`), ssh: ["ssh — Connect to a node (compute nodes require an active Slurm job via pam_slurm_adopt).", "  ssh gpu01              Attach to gpu01 if you hold a running (R) Slurm allocation there"].join(`
`) };
function ee(h, e) {
  const s = x("hostname", async (n, g) => ({ stdout: `${g.env.get("HOSTNAME") || h.loginHost}
`, stderr: "", exitCode: 0 })), o = x("lscpu", async (n, g) => {
    e.onHardwareInspect?.("lscpu");
    const p = g.env.get("HOSTNAME") || h.loginHost, l = j(h, p), f = l.sockets * l.coresPerSocket, y = [];
    for (let v = 0; v < l.sockets; v++) {
      const P = v * l.coresPerSocket, M = P + l.coresPerSocket - 1;
      y.push(`NUMA node${v} CPU(s):       ${P}-${M}`);
    }
    const w = l.caches ? [`L1d cache:               ${l.caches.l1d}`, `L1i cache:               ${l.caches.l1i}`, `L2 cache:                ${l.caches.l2}`, `L3 cache:                ${l.caches.l3}`] : [];
    return { stdout: ["Architecture:            x86_64", "CPU op-mode(s):          32-bit, 64-bit", `CPU(s):                  ${f}`, "Thread(s) per core:      1", `Core(s) per socket:      ${l.coresPerSocket}`, `Socket(s):               ${l.sockets}`, `NUMA node(s):            ${l.sockets}`, `Model name:              ${l.cpuModel}`, ...w, ...y, `Host role:               ${l.role === "login" ? "shared login node (no heavy compute)" : `compute node (${l.partition})`}`, ""].join(`
`), stderr: "", exitCode: 0 };
  }), t = x("free", async (n, g) => {
    e.onHardwareInspect?.("free");
    const p = n.includes("-h") || n.includes("--human"), l = g.env.get("HOSTNAME") || h.loginHost, f = j(h, l).memoryMiB, y = Math.round(f * 0.08), w = f - y, v = (P) => p ? `${Math.round(P / 1024)}Gi` : String(P);
    return { stdout: ["               total        used        free      shared  buff/cache   available", `Mem:       ${v(f).padStart(9)}   ${v(y).padStart(9)}   ${v(w).padStart(9)}   ${v(64).padStart(9)}   ${v(1024).padStart(9)}   ${v(w).padStart(9)}`, ""].join(`
`), stderr: "", exitCode: 0 };
  }), m = x("nvidia-smi", async (n, g) => {
    e.onHardwareInspect?.("nvidia-smi");
    const p = g.env.get("HOSTNAME") || h.loginHost, l = j(h, p);
    if (!l.gpu) return { stdout: "", stderr: ["NVIDIA-SMI has failed because it couldn't communicate with the NVIDIA driver.", `Hint: ${p} is a ${l.role} node with 0 GPUs. Submit GPU work to gpu-a30 or gpu-4090d via sbatch or srun.`, ""].join(`
`), exitCode: 9 };
    const f = g.env.get("CUDA_VISIBLE_DEVICES"), y = f !== void 0 && f !== "" ? f.split(",").map((w) => Number.parseInt(w.trim(), 10)).filter(Number.isFinite) : [];
    return y.length ? n.includes("-L") || n.includes("--list-gpus") ? { stdout: `${y.map((w, v) => `GPU ${v}: ${l.gpu.model} (UUID: GPU-${p}-0${w})`).join(`
`)}
`, stderr: "", exitCode: 0 } : { stdout: ["+-----------------------------------------------------------------------------------------+", "| NVIDIA-SMI 570.86.15              Driver Version: 570.86.15      CUDA Version: 12.8     |", "|-----------------------------------------+------------------------+----------------------+", "| GPU  Name                 Persistence-M | Bus-Id          Disp.A | Volatile Uncorr. ECC |", "| Fan  Temp   Perf          Pwr:Usage/Cap |           Memory-Usage | GPU-Util  Compute M. |", "|=========================================+========================+======================|", ...y.map((w, v) => [`|   ${String(v).padStart(1)}  ${l.gpu.model.padEnd(26)} On  |   00000000:${String(17 + v).padStart(2, "0")}:00.0 Off |                    0 |`, `| N/A   38C    P0              34W / 165W |       0MiB / ${String(l.gpu.memoryMiB).padStart(5)}MiB |      0%      Default |`, "+-----------------------------------------+------------------------+----------------------+"].join(`
`)), ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: "", stderr: `No GPU devices allocated to this job on ${p} (CUDA_VISIBLE_DEVICES is empty). Request --gpus-per-node=1 or more.
`, exitCode: 6 };
  }), a = x("ps", async () => (e.onProcessSeen?.(e.processes.map((n) => n.pid)), { stdout: ["USER         PID  %CPU   MEM COMMAND", ...e.processes.map((n) => `${n.user.padEnd(10)} ${String(n.pid).padStart(5)} ${n.cpu.toFixed(1).padStart(5)} ${String(n.memoryMiB).padStart(5)}M ${n.command}`), ""].join(`
`), stderr: "", exitCode: 0 })), S = x("kill", async (n) => {
    const g = n.filter((p) => !p.startsWith("-"));
    if (!g.length) return { stdout: "", stderr: `kill: usage: kill [-9] <pid>
`, exitCode: 1 };
    for (const p of g) {
      const l = Number.parseInt(p, 10), f = e.processes.findIndex((y) => y.pid === l);
      if (f < 0) return { stdout: "", stderr: `bash: kill: (${p}) - No such process
`, exitCode: 1 };
      if (e.processes[f].user === "root") return { stdout: "", stderr: `bash: kill: (${l}) - Operation not permitted
`, exitCode: 1 };
      e.processes.splice(f, 1), e.onProcessKilled?.(l);
    }
    return { stdout: "", stderr: "", exitCode: 0 };
  }), c = x("tldr", async (n) => {
    const g = n[0];
    if (!g) return { stdout: `Available quick references: ${Object.keys(L).join(", ")}
Usage: tldr <command>
`, stderr: "", exitCode: 0 };
    const p = L[g];
    return p ? { stdout: `${p}
`, stderr: "", exitCode: 0 } : { stdout: "", stderr: `No tldr entry for "${g}". Try "${g} --help" or one of: ${Object.keys(L).join(", ")}
`, exitCode: 1 };
  }), i = x("__hpc_vec_bench", async (n, g) => {
    let p = "12.8", l = 1024;
    for (let I = 0; I < n.length; I++) {
      const $ = n[I];
      if ($ === "--cuda-release" && n[I + 1]) p = n[++I];
      else if (($ === "--n" || $ === "-n") && n[I + 1]) l = Number.parseInt(n[++I], 10);
      else if ($.startsWith("--n=")) l = Number.parseInt($.slice(4), 10);
      else if ($ === "--help" || $ === "-h") return { stdout: ["vec_bench — Simulated CUDA triad vector-bandwidth benchmark", "Usage: vec_bench --n <elements>", 'Output: CSV line "n,host,gpu,cuda,bandwidth_gbps"', "Requires an allocated GPU node (sbatch / srun with --gpus-per-node >= 1).", ""].join(`
`), stderr: "", exitCode: 0 };
    }
    const f = g.env.get("HOSTNAME") || h.loginHost, y = j(h, f);
    if (y.role === "login" || !y.gpu) return { stdout: "", stderr: `vec_bench: FATAL: cannot initialize CUDA device on ${f} (${y.role} node has no GPUs). Submit via sbatch to gpu-a30!
`, exitCode: 2 };
    if (!(g.env.get("CUDA_VISIBLE_DEVICES") ?? "").trim()) return { stdout: "", stderr: `vec_bench: FATAL: CUDA_VISIBLE_DEVICES is unset on ${f}. Did you request --gpus-per-node=1 in #SBATCH?
`, exitCode: 3 };
    if (!Number.isFinite(l) || l <= 0) return { stdout: "", stderr: `vec_bench: invalid --n value (expected positive integer).
`, exitCode: 1 };
    const w = y.gpu.model.includes("4090") ? 915 : 842, v = l / (l + 2048), P = (w * (0.22 + 0.78 * v)).toFixed(1), M = y.gpu.model.replace(/\s+/g, "_");
    return { stdout: `${l},${f},${M},cuda-${p},${P}
`, stderr: "", exitCode: 0 };
  }), d = (n, g) => x(n, async (p, l) => {
    if (p.includes("--help") || p.includes("-h")) return { stdout: `${L[g]}
`, stderr: "", exitCode: 0 };
    const f = p.find((w) => !w.startsWith("-") && !w.startsWith("+"));
    if (!f) return { stdout: "", stderr: `${n}: missing file operand (example: ${n} job.sh)
`, exitCode: 1 };
    if (!e.onOpenEditor) return { stdout: "", stderr: `${n}: interactive terminal editor requires an attached UI session.
`, exitCode: 1 };
    const y = await e.onOpenEditor(g, f, l.cwd);
    return y.ok ? { stdout: "", stderr: "", exitCode: 0 } : { stdout: "", stderr: `${n}: ${y.message}
`, exitCode: 1 };
  }), r = d("nano", "nano"), C = d("vim", "vim"), b = d("vi", "vim"), u = x("ssh", async (n, g) => {
    const p = n.filter((y) => !y.startsWith("-"))[0];
    if (!p || n.includes("--help")) return { stdout: `Usage: ssh [user@]<hostname>
Compute nodes only accept SSH when you hold an active Slurm allocation (pam_slurm_adopt).
`, stderr: "", exitCode: p ? 0 : 255 };
    const l = p.includes("@") ? p.split("@").at(-1) : p;
    if (!e.onAttachSshNode) return { stdout: "", stderr: `ssh: Could not resolve hostname ${l}
`, exitCode: 255 };
    const f = await e.onAttachSshNode(l, g.cwd, g.env);
    return f.ok ? { stdout: f.message ? `${f.message}
` : "", stderr: "", exitCode: 0 } : { stdout: "", stderr: `${f.message}
`, exitCode: f.exitCode ?? 255 };
  });
  return [s, o, t, m, a, S, c, i, r, C, b, u];
}
const te = "source /etc/profile.d/lmod.sh; (exit ${__HPC_PREV_EXIT:-0})", se = 18e4;
function ie(h) {
  return `'${h.replace(/'/g, "'\\''")}'`;
}
const oe = { "/home/cadet/README.txt": ["HPC4 Cluster Playground (Simulated · Offline)", "=============================================", "", "You are on login01. Try exploring the simulated cluster:", "  sinfo                                  # View partitions (gpu-a30, gpu-4090d, cpu)", "  lscpu                                  # Check sockets, NUMA nodes, and L1d/L2/L3 caches", "  module avail                           # Inspect pre-installed Spack modules", "  sbatch examples/gpu_probe.sbatch       # Submit a batch job to gpu-a30", "  srun -p gpu-a30 -G 1 --pty /bin/bash   # Open an interactive shell on gpu01!", "  vim examples/gpu_probe.sbatch          # Edit any file with vim or nano", ""].join(`
`), "/home/cadet/examples/gpu_probe.sbatch": ["#!/bin/bash", "#SBATCH --job-name=gpu-probe", "#SBATCH --partition=gpu-a30", "#SBATCH --gpus-per-node=1", "#SBATCH --cpus-per-task=4", "#SBATCH --output=/scratch/cadet/probe-%j.out", "", "module load cuda/12.8", 'echo "Running on $(hostname) with GPUs: $CUDA_VISIBLE_DEVICES"', "nvidia-smi -L", "vec_bench --n 4096", ""].join(`
`) }, re = ["module", "ml", "sinfo", "sbatch", "squeue", "sacct", "scancel", "scontrol", "srun", "ssh", "nano", "vim", "vi", "nvidia-smi", "lscpu", "free", "hostname", "tldr", "ls", "cd", "pwd", "cat", "head", "tail", "grep", "awk", "sed", "sort", "uniq", "wc", "cut", "column", "diff", "mkdir", "cp", "mv", "rm", "chmod", "touch", "find", "which", "env", "export", "source", "bash", "ps", "kill", "exit", "clear"];
class ne {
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
    this.profile = e.profile ?? W, this.mission = e.mission, this.extraSeedFiles = e.seedFiles ?? {}, this.explicitInitialCwd = e.initialCwd, this.customCommands = e.customCommands ?? [], this.slurmDelaysMs = e.slurmDelaysMs ?? {}, this.storagePrefix = e.storageKeyPrefix ?? null, this.interactiveEditors = e.interactiveEditors ?? !0, this.readyPromise = this.initialize(!0);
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
      const o = {};
      for (const [t, m] of Object.entries(s)) t.startsWith(`${this.profile.homeDir}/`) && typeof m == "string" && (o[t] = m);
      return o;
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
      let o = 0;
      for (const t of e) {
        if (t.kind !== "file") continue;
        const m = await this.fs.readFile(t.path);
        if (o += m.length, o > se) break;
        s[t.path] = m;
      }
      localStorage.setItem(`${this.storagePrefix}:playground-files`, JSON.stringify(s));
    } catch {
    }
  }
  async writeSeedMap(e) {
    for (const [s, o] of Object.entries(e)) {
      const t = s.lastIndexOf("/");
      t > 0 && await this.fs.mkdir(s.slice(0, t), { recursive: !0 });
      const m = typeof o == "string" ? o : o.content;
      await this.fs.writeFile(s, m), typeof o == "object" && o.mode !== void 0 && await this.fs.chmod(s, o.mode);
    }
  }
  async initialize(e) {
    const { Bash: s, InMemoryFs: o } = await import("./bash-runtime.js");
    if (this.slurm?.reset(), this.activeEditorState = null, this.fs = new o(), this.processes = (this.profile.initialProcesses ?? []).map((u) => ({ ...u })), await this.fs.mkdir(this.profile.homeDir, { recursive: !0 }), await this.fs.mkdir(this.profile.scratchDir, { recursive: !0 }), await this.fs.mkdir("/tmp", { recursive: !0 }), await X(this.fs, this.profile), await this.fs.writeFile(`${this.profile.homeDir}/.bashrc`, ["# ~/.bashrc — sourced for interactive login shells on login01", "export EDITOR=nano", `export SCRATCH=${this.profile.scratchDir}`, ""].join(`
`)), this.mission) {
      await this.writeSeedMap(this.mission.seedFiles), await this.writeSeedMap(this.extraSeedFiles);
      const u = this.mission.editableFile.path, n = u.slice(0, u.lastIndexOf("/"));
      n && await this.fs.mkdir(n, { recursive: !0 });
      const g = e ? this.readDraftStorage() : null;
      await this.fs.writeFile(u, g ?? this.mission.editableFile.initialContent);
    } else if (await this.writeSeedMap(oe), await this.writeSeedMap(this.extraSeedFiles), e) {
      const u = this.readPlaygroundStorage();
      u && await this.writeSeedMap(u);
    }
    let t = null;
    const m = /* @__PURE__ */ new Set();
    this.slurm = new Q({ profile: this.profile, fs: this.fs, pendingDelayMs: this.slurmDelaysMs.pending, runDelayMs: this.slurmDelaysMs.run, executeOnCompute: async ({ scriptBody: u, scriptArgs: n, cwd: g, env: p }) => {
      const l = `source /etc/profile.d/lmod.sh
${n.length ? `set -- ${n.map(ie).join(" ")}` : "set --"}
${u}`;
      return this.bash.exec(l, { cwd: g, env: p, replaceEnv: !0, rawScript: !0 });
    }, onEnterInteractiveShell: ({ job: u, cwd: n, env: g }) => {
      t = { cwd: n, env: g, lastExitCode: 0, jobId: u.id, origin: "srun", partition: u.partition, gpusPerNode: u.gpusPerNode };
    }, onCancelInteractiveJob: (u) => {
      m.add(u), this.frames.some((n) => n.jobId === u) && (this.frames = this.frames.filter((n, g) => g === 0 || n.jobId !== u));
    }, onStateChange: () => {
      this.notify();
    } });
    const a = Y(this.profile), S = ee(this.profile, { processes: this.processes, onOpenEditor: async (u, n, g) => {
      if (!this.interactiveEditors) return { ok: !1, message: "interactive editors are disabled in this session" };
      const p = n.replace(/^~(?=\/|$)/, this.profile.homeDir), l = this.fs.resolvePath(g, p), f = l.lastIndexOf("/"), y = f <= 0 ? "/" : l.slice(0, f);
      if (!await this.fs.exists(y)) return { ok: !1, message: `cannot open "${n}": parent directory "${y}" does not exist` };
      if (await this.fs.exists(l)) {
        if ((await this.fs.stat(l)).isDirectory) return { ok: !1, message: `"${n}" is a directory` };
        const w = await this.fs.readFile(l);
        this.activeEditorState = { kind: u, path: l, displayPath: this.formatDisplayPath(l), initialContent: w, isNewFile: !1 };
      } else this.activeEditorState = { kind: u, path: l, displayPath: this.formatDisplayPath(l), initialContent: "", isNewFile: !0 };
      return { ok: !0 };
    }, onAttachSshNode: async (u, n, g) => {
      const p = this.profile.nodes.find((v) => v.name === u);
      if (!p) return { ok: !1, exitCode: 255, message: `ssh: Could not resolve hostname ${u}: Name or service not known` };
      const l = g.get("HOSTNAME") || this.profile.loginHost;
      if (u === l) return { ok: !0, message: `Already connected to ${u}.` };
      if (p.role === "login") {
        const v = { HOME: this.profile.homeDir, USER: this.profile.user, LOGNAME: this.profile.user, SHELL: "/bin/bash", TERM: "xterm-256color", HOSTNAME: p.name, SCRATCH: this.profile.scratchDir, PATH: D, PWD: n };
        return t = { cwd: n, env: v, lastExitCode: 0, origin: "ssh" }, { ok: !0, message: `Connected to ${p.name}. Type "exit" to return.` };
      }
      const f = this.slurm.jobs.find((v) => v.state === "R" && v.nodelist === u);
      if (!f) return { ok: !1, exitCode: 255, message: [`Access denied by pam_slurm_adopt: user ${this.profile.user} has no active jobs on node ${u}.`, `Hint: Allocate resources first with "srun --partition=${p.partition ?? "gpu-a30"} --gpus-per-node=${p.gpu ? 1 : 0} --pty /bin/bash" or "sbatch".`].join(`
`) };
      const y = Array.from({ length: f.gpusPerNode }, (v, P) => String(P)).join(","), w = { HOME: this.profile.homeDir, USER: this.profile.user, LOGNAME: this.profile.user, SHELL: "/bin/bash", TERM: "xterm-256color", HOSTNAME: u, SCRATCH: this.profile.scratchDir, PATH: D, PWD: n, SLURM_JOB_ID: String(f.id), SLURM_JOBID: String(f.id), SLURM_JOB_PARTITION: f.partition, SLURM_JOB_NODELIST: u, SLURM_GPUS_ON_NODE: String(f.gpusPerNode), CUDA_VISIBLE_DEVICES: y };
      return t = { cwd: n, env: w, lastExitCode: 0, jobId: f.id, origin: "ssh", partition: f.partition, gpusPerNode: f.gpusPerNode }, { ok: !0, message: `Attached to ${u} via Slurm job ${f.id} (pam_slurm_adopt). Type "exit" to detach.` };
    } }), c = this.slurm.createCommands(), i = this.explicitInitialCwd ?? this.mission?.initialCwd ?? this.profile.homeDir;
    await this.fs.mkdir(i, { recursive: !0 });
    const d = { HOME: this.profile.homeDir, USER: this.profile.user, LOGNAME: this.profile.user, SHELL: "/bin/bash", TERM: "xterm-256color", HOSTNAME: this.profile.loginHost, SCRATCH: this.profile.scratchDir, PATH: D, PWD: i };
    this.frames = [{ cwd: i, env: d, lastExitCode: 0, origin: "login" }];
    let r = !1;
    this.markTurnStart = () => {
      r = !1;
    }, this.didTurnSurvive = () => r;
    const C = x("__hpc_turn_done", async (u) => {
      r = !0;
      const n = Number.parseInt(u[0] ?? "0", 10);
      return { stdout: "", stderr: "", exitCode: Number.isFinite(n) ? n : 0 };
    });
    this.consumeFrameTransitions = () => {
      const u = t;
      t = null;
      const n = [...m];
      return m.clear(), { pushed: u, cancelled: n };
    };
    const b = this.customCommands.map((u) => x(u.name, (n, g) => u.execute(n, { cwd: g.cwd, env: g.env, stdin: String(g.stdin) })));
    this.bash = new s({ fs: this.fs, cwd: i, env: d, customCommands: [a, ...S, ...c, C, ...b] });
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
    return _(this.topFrame.env);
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
    let o = `exit
`;
    return s.origin === "srun" && s.jobId !== void 0 ? this.frames.some((t) => t.jobId === s.jobId) || (this.slurm.finishInteractiveJob(s.jobId, e), o += `srun: Relinquishing job allocation ${s.jobId}
`) : s.origin === "ssh" && (o += `Connection to ${s.env.HOSTNAME || "remote"} closed.
`), this.topFrame.lastExitCode = e, this.notify(), { command: "exit", stdout: o, stderr: "", exitCode: e, cwd: this.cwd, host: this.host, env: { ...this.env } };
  }
  async openEditor(e, s) {
    await this.ready();
    const o = s.replace(/^~(?=\/|$)/, this.profile.homeDir), t = this.fs.resolvePath(this.cwd, o), m = await this.fs.exists(t), a = m ? await this.fs.readFile(t) : "", S = { kind: e, path: t, displayPath: this.formatDisplayPath(t), initialContent: a, isNewFile: !m };
    return this.activeEditorState = S, this.notify(), S;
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
    const o = this.topFrame, t = o.env.HOSTNAME || this.profile.loginHost, m = o.cwd, a = /^(?:exit|logout)(?:\s+(\d+))?$/.exec(s);
    if (a) {
      const l = a[1] ? Number.parseInt(a[1], 10) : 0, f = await this.exitInteractiveShell(l);
      return this.commandLog.push({ command: s, host: t, cwd: m, exitCode: f.exitCode }), f;
    }
    const S = this.activeEditorState;
    this.markTurnStart();
    const c = { ...o.env, PWD: o.cwd, __HPC_PREV_EXIT: String(o.lastExitCode), BASH_HISTORY: JSON.stringify(this.history) }, i = `${te}
${e}
__hpc_turn_done "$?"`, d = await this.bash.exec(i, { cwd: o.cwd, env: c, replaceEnv: !0, rawScript: !0 }), r = {};
    for (const [l, f] of Object.entries(d.env)) l === "?" || l === "__HPC_PREV_EXIT" || l === "BASH_HISTORY" || (r[l] = f);
    r.HOSTNAME || (r.HOSTNAME = t), r.HOME || (r.HOME = this.profile.homeDir), r.USER || (r.USER = this.profile.user), r.PATH || (r.PATH = D), o.cwd = r.PWD || o.cwd, o.env = r, o.lastExitCode = d.exitCode;
    const { pushed: C, cancelled: b } = this.consumeFrameTransitions();
    C && this.frames.push(C);
    let u = d.stdout, n = "";
    o.jobId !== void 0 && b.includes(o.jobId) && (n = `srun: Job step aborted: allocation ${o.jobId} cancelled.
`);
    const g = /^bash: (?:syntax error:|line \d+:|execution limit|security violation)/m.test(d.stderr) || d.exitCode === 124 || d.exitCode === 126;
    if (!this.didTurnSurvive() && !g && !C) if (this.frames.length > 1) {
      const l = await this.exitInteractiveShell(d.exitCode);
      u = `${u}${l.stdout}`;
    } else n = `${n}logout: primary ${this.profile.loginHost} session stays open (use Reset to start fresh).
`;
    if (this.commandLog.push({ command: s, host: t, cwd: m, exitCode: d.exitCode }), this.mission) {
      const l = await this.readFile(this.mission.editableFile.path);
      l !== null && this.writeDraftStorage(l);
    } else await this.persistPlaygroundStorage();
    const p = this.activeEditorState && this.activeEditorState !== S ? this.activeEditorState : void 0;
    return this.notify(), { command: e, stdout: u, stderr: `${d.stderr}${n}`, exitCode: d.exitCode, cwd: this.cwd, host: this.host, env: { ...this.env }, openedEditor: p };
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
    const o = this.fs.resolvePath(this.cwd, e), t = o.lastIndexOf("/");
    t > 0 && await this.fs.mkdir(o.slice(0, t), { recursive: !0 }), await this.fs.writeFile(o, s), this.mission && o === this.mission.editableFile.path ? this.writeDraftStorage(s) : this.mission || await this.persistPlaygroundStorage(), this.notify();
  }
  async listTree(e, s = 48) {
    await this.ready();
    const o = this.fs.resolvePath(this.cwd, e), t = [], m = async (a) => {
      if (t.length >= s) return;
      let S;
      try {
        S = [...await this.fs.readdir(a)].sort();
      } catch {
        return;
      }
      for (const c of S) {
        if (t.length >= s) return;
        if (c.startsWith(".")) continue;
        const i = a === "/" ? `/${c}` : `${a}/${c}`;
        try {
          const d = await this.fs.stat(i);
          d.isDirectory ? (t.push({ path: i, kind: "dir" }), await m(i)) : t.push({ path: i, kind: "file", sizeBytes: d.size });
        } catch {
        }
      }
    };
    return await m(o), t;
  }
  async complete(e, s = e.length) {
    await this.ready();
    const o = e.slice(0, s).split(/\s+/), t = o.at(-1) ?? "";
    if (o.length <= 1 && !t.includes("/")) return re.filter((r) => r.startsWith(t)).sort();
    const m = o[0], a = o[1];
    if ((m === "module" || m === "ml") && o.length === 2) return ["avail", "list", "load", "unload", "swap", "purge", "show", "spider"].filter((r) => r.startsWith(t));
    if (m === "module" && ["load", "add", "show", "unload", "swap"].includes(a ?? "") || m === "ml" && o.length >= 2) return this.profile.modules.map((r) => r.id).filter((r) => r.startsWith(t));
    if (m === "ssh" && o.length === 2) return this.profile.nodes.map((r) => r.name).filter((r) => r.startsWith(t));
    if (o.at(-2) === "-p" || o.at(-2) === "--partition") return this.profile.partitions.map((r) => r.name).filter((r) => r.startsWith(t));
    const S = t.lastIndexOf("/"), c = S >= 0 ? t.slice(0, S + 1) : "", i = S >= 0 ? t.slice(S + 1) : t, d = c ? this.fs.resolvePath(this.cwd, c.replace(/^~(?=\/|$)/, this.profile.homeDir)) : this.cwd;
    try {
      const r = await this.fs.readdir(d), C = [];
      for (const b of r.sort()) {
        if (!i && b.startsWith(".") || !b.startsWith(i)) continue;
        const u = d === "/" ? `/${b}` : `${d}/${b}`, n = await this.fs.stat(u);
        C.push(`${c}${b}${n.isDirectory ? "/" : ""}`);
      }
      return C;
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
    const e = await this.listTree(this.profile.homeDir, 24), s = await this.listTree(this.profile.scratchDir, 24), o = this.loadedModules, t = (this.env.PATH || D).split(":").filter(Boolean), m = this.frames.map((i) => {
      const d = i.env.HOSTNAME || this.profile.loginHost;
      return i.jobId ? `${d} (job ${i.jobId})` : d;
    }).join(" -> "), a = { kind: "table", id: "slurm-queue", title: "Slurm Jobs", subtitle: "Live sbatch & srun allocations (PD -> R -> CD / F)", columns: ["JobID", "Name", "Part", "Node", "GPUs", "State", "Exit"], rows: [...this.jobs].reverse().map((i) => ({ cells: [String(i.id), i.name, i.partition, i.nodelist, String(i.gpusPerNode * i.nodes), i.state, `${i.exitCode}:0`], tone: i.state === "CD" ? "good" : i.state === "F" || i.state === "CA" ? "bad" : "warn" })), emptyText: 'No Slurm jobs yet. Try "sbatch" or "srun -p gpu-a30 -G 1 --pty /bin/bash".' }, S = { kind: "fields", id: "shell-env", title: "Shell & Lmod State", subtitle: this.frames.length > 1 ? `Interactive compute allocation on ${this.host} (type "exit" to return to ${this.profile.loginHost})` : `Active shell on ${this.host} (sbatch jobs start a separate shell)`, fields: [{ key: "SESSION STACK", value: m, tone: this.frames.length > 1 ? "warn" : "neutral" }, { key: "HOST · CWD", value: `${this.host}:${this.cwd}`, tone: "neutral" }, { key: "LOADEDMODULES", value: o.length ? o.join(", ") : "(none loaded in active shell)", tone: o.length ? "good" : "neutral" }, { key: "CUDA_VISIBLE_DEVICES", value: this.env.CUDA_VISIBLE_DEVICES ? this.env.CUDA_VISIBLE_DEVICES : "(none on this shell)", tone: this.env.CUDA_VISIBLE_DEVICES ? "good" : "neutral" }, { key: "PATH", value: t.join(":"), sub: `${t.length} search directories`, tone: "neutral" }] }, c = { kind: "tree", id: "shared-fs", title: "Shared Storage (/home & /scratch)", subtitle: "Click any file to preview, or edit via nano / vim", entries: [{ path: this.profile.homeDir, kind: "dir" }, ...e, { path: this.profile.scratchDir, kind: "dir" }, ...s] };
    return [a, S, c];
  }
}
export {
  D as B,
  ne as S,
  W as h,
  _ as p
};
