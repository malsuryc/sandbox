function E(a, e) {
  return { name: a, trusted: !0, execute: e };
}
const Ce = { id: "hpc4-sandbox", name: "HPC4 Teaching Sandbox (Simulated)", loginHost: "login01", user: "cadet", homeDir: "/home/cadet", scratchDir: "/scratch/cadet", mounts: [{ path: "/home/cadet", label: "/home/cadet", quotaSummary: "200 GB quota · backed up (14d)", retentionSummary: "Keep source code, configs, and sbatch scripts here." }, { path: "/scratch/cadet", label: "/scratch/cadet", quotaSummary: "500 GB quota · high-speed parallel FS", retentionSummary: "60-day inactivity purge, not backed up. Write job outputs & datasets here." }, { path: "/opt/spack", label: "/opt/spack", quotaSummary: "Read-only shared software stack", retentionSummary: "Pre-built compilers, MPI, and CUDA toolkits activated via Lmod." }], nodes: [{ name: "login01", role: "login", cpuModel: "Intel(R) Xeon(R) Gold 6448Y", sockets: 1, coresPerSocket: 16, memoryMiB: 65536, caches: { l1d: "48 KiB (per core)", l1i: "32 KiB (per core)", l2: "2 MiB (per core)", l3: "60 MiB (per socket)" }, state: "idle" }, { name: "gpu01", role: "compute", partition: "gpu-a30", cpuModel: "Intel(R) Xeon(R) Gold 6448Y", sockets: 2, coresPerSocket: 32, memoryMiB: 524288, caches: { l1d: "48 KiB (per core)", l1i: "32 KiB (per core)", l2: "2 MiB (per core)", l3: "60 MiB (per socket)" }, gpu: { model: "NVIDIA A30", memoryMiB: 24576, count: 4 }, state: "idle" }, { name: "gpu02", role: "compute", partition: "gpu-a30", cpuModel: "Intel(R) Xeon(R) Gold 6448Y", sockets: 2, coresPerSocket: 32, memoryMiB: 524288, caches: { l1d: "48 KiB (per core)", l1i: "32 KiB (per core)", l2: "2 MiB (per core)", l3: "60 MiB (per socket)" }, gpu: { model: "NVIDIA A30", memoryMiB: 24576, count: 4 }, state: "idle" }, { name: "gpu03", role: "compute", partition: "gpu-4090d", cpuModel: "AMD EPYC 9354 32-Core Processor", sockets: 2, coresPerSocket: 32, memoryMiB: 524288, caches: { l1d: "32 KiB (per core)", l1i: "32 KiB (per core)", l2: "1 MiB (per core)", l3: "256 MiB (per socket)" }, gpu: { model: "NVIDIA GeForce RTX 4090 D", memoryMiB: 24576, count: 4 }, state: "idle" }, { name: "cpu01", role: "compute", partition: "cpu", cpuModel: "Intel(R) Xeon(R) Gold 6448Y", sockets: 2, coresPerSocket: 32, memoryMiB: 262144, caches: { l1d: "48 KiB (per core)", l1i: "32 KiB (per core)", l2: "2 MiB (per core)", l3: "60 MiB (per socket)" }, state: "idle" }], partitions: [{ name: "gpu-a30", default: !0, maxTimeMinutes: 1440, nodes: ["gpu01", "gpu02"], summary: "4× NVIDIA A30 (24 GB HBM2) · 64 cores · 512 GiB DDR5" }, { name: "gpu-4090d", maxTimeMinutes: 720, nodes: ["gpu03"], summary: "4× NVIDIA RTX 4090 D (24 GB GDDR6X) · 64 cores · 512 GiB DDR5" }, { name: "cpu", maxTimeMinutes: 2880, nodes: ["cpu01"], summary: "CPU-only compute · 64 cores · 256 GiB DDR5 (0 GPUs)" }], modules: [{ id: "gcc/13.2", family: "compiler", version: "13.2.0", default: !0, summary: "GNU Compiler Collection 13.2.0 (C, C++, gfortran)", prefix: "/opt/spack/gcc-13.2", prependPath: ["/opt/spack/gcc-13.2/bin"], prependLdLibraryPath: ["/opt/spack/gcc-13.2/lib64"], setenv: { CC: "/opt/spack/gcc-13.2/bin/gcc", CXX: "/opt/spack/gcc-13.2/bin/g++", FC: "/opt/spack/gcc-13.2/bin/gfortran" }, executables: [{ name: "gcc", script: `#!/bin/bash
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
` }] }], initialProcesses: [{ pid: 1042, user: "cadet", cpu: 0.1, memoryMiB: 14, command: "-bash" }, { pid: 1188, user: "root", cpu: 0.2, memoryMiB: 32, command: " munged" }] }, H = "/usr/local/bin:/usr/bin:/bin";
function we(a) {
  return typeof a.get == "function";
}
function Z(a) {
  const e = we(a) ? a.get("LOADEDMODULES") : a.LOADEDMODULES;
  return e ? e.split(":").map((s) => s.trim()).filter(Boolean) : [];
}
function V(a) {
  return `'${a.replace(/'/g, "'\\''")}'`;
}
const Me = `# Lmod shell initialization (/etc/profile.d/lmod.sh)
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
function ve(a) {
  const e = ["-- -*- lua -*-", `-- Modulefile for ${a.id}`, `help([[${a.summary}]])`, `whatis("Name: ${a.family}")`, `whatis("Version: ${a.version}")`, `family("${a.family}")`];
  for (const s of a.prependPath ?? []) e.push(`prepend_path("PATH", "${s}")`);
  for (const s of a.prependLdLibraryPath ?? []) e.push(`prepend_path("LD_LIBRARY_PATH", "${s}")`);
  for (const [s, o] of Object.entries(a.setenv ?? {})) e.push(`setenv("${s}", "${o}")`);
  return `${e.join(`
`)}
`;
}
async function Pe(a, e) {
  await a.mkdir("/etc/profile.d", { recursive: !0 }), await a.writeFile("/etc/profile.d/lmod.sh", Me);
  for (const s of e.modules) {
    const o = `/etc/modulefiles/${s.id}.lua`, t = o.lastIndexOf("/");
    await a.mkdir(o.slice(0, t), { recursive: !0 }), await a.writeFile(o, ve(s)), await a.mkdir(`${s.prefix}/bin`, { recursive: !0 });
    for (const f of s.executables ?? []) {
      const h = `${s.prefix}/bin/${f.name}`;
      await a.writeFile(h, f.script), await a.chmod(h, 493);
    }
  }
}
function le(a, e) {
  const s = a.modules.find((t) => t.id === e);
  if (s) return s;
  const o = a.modules.filter((t) => t.id.split("/")[0] === e || t.family === e);
  if (o.length) return o.find((t) => t.default) ?? o.at(-1);
}
function he(a, e, s, o) {
  const t = le(a, o);
  if (!t) return { ok: !1, stderr: `Lmod has detected the following error: The following module(s) are unknown: "${o}"
Try "module avail" to view available modules.
` };
  const f = e.findIndex((h) => {
    const S = a.modules.find((m) => m.id === h);
    return S && S.family === t.family && S.id !== t.id;
  });
  if (f >= 0) {
    const h = e[f];
    e[f] = t.id, s.push(`Lmod is automatically replacing "${h}" with "${t.id}".`);
  } else e.includes(t.id) || e.push(t.id);
  return { ok: !0 };
}
function z(a, e, s) {
  const o = Z(e).map((d) => a.modules.find((r) => r.id === d)).filter((d) => !!d), t = s.map((d) => a.modules.find((r) => r.id === d)).filter((d) => !!d), f = new Set(a.modules.flatMap((d) => d.prependPath ?? [])), h = new Set(a.modules.flatMap((d) => d.prependLdLibraryPath ?? [])), S = (e.get("PATH") || H).split(":").filter((d) => d && !f.has(d)), m = [...t.flatMap((d) => d.prependPath ?? []), ...S].join(":") || H, u = (e.get("LD_LIBRARY_PATH") || "").split(":").filter((d) => d && !h.has(d)), i = [...t.flatMap((d) => d.prependLdLibraryPath ?? []), ...u].filter(Boolean).join(":"), c = [`export PATH=${V(m)}`];
  i ? c.push(`export LD_LIBRARY_PATH=${V(i)}`) : c.push("unset LD_LIBRARY_PATH");
  const v = /* @__PURE__ */ new Set();
  for (const d of o) for (const r of Object.keys(d.setenv ?? {})) v.add(r);
  const g = /* @__PURE__ */ new Map();
  for (const d of t) for (const [r, b] of Object.entries(d.setenv ?? {})) v.delete(r), g.set(r, b);
  for (const d of v) c.push(`unset ${d}`);
  for (const [d, r] of g) c.push(`export ${d}=${V(r)}`);
  return t.length ? (c.push(`export LOADEDMODULES=${V(t.map((d) => d.id).join(":"))}`), c.push(`export _LMFILES_=${V(t.map((d) => `/etc/modulefiles/${d.id}.lua`).join(":"))}`)) : (c.push("unset LOADEDMODULES"), c.push("unset _LMFILES_")), `${c.join(`
`)}
`;
}
function ye(a, e) {
  return E("__lmod_eval", async (s, o) => {
    const t = s[0] ?? "avail", f = s.slice(1), h = Z(o.env);
    if (t === "--help" || t === "-h" || t === "help") return { stdout: ["Modules based on Lua: Lmod (HPC4 Sandbox)", "Usage:", "  module avail [pattern]       List available software modules", "  module list                  List currently loaded modules", "  module load <name> [...]     Activate module(s) in current shell", "  module unload <name> [...]   Remove module(s) from current shell", "  module swap <old> <new>      Replace one module version with another", "  module purge                 Unload all modules", "  module show <name>           Display environment changes for a module", "  module spider [pattern]      Search module descriptions", '  ml [subcommand | [-]name...] Shorthand: "ml" lists, "ml av" searches, "ml foo -bar" loads/unloads', ""].join(`
`), stderr: "", exitCode: 0 };
    if (t === "avail" || t === "av") {
      const S = f[0]?.toLowerCase(), m = a.modules.filter((u) => !S || u.id.toLowerCase().includes(S) || u.summary.toLowerCase().includes(S));
      return m.length ? { stdout: ["------------------------- /etc/modulefiles -------------------------", ...m.map((u) => {
        const i = [u.default ? "D" : "", h.includes(u.id) ? "L" : ""].filter(Boolean).join(","), c = i ? ` (${i})` : "";
        return `   ${(u.id + c).padEnd(22)} ${u.summary}`;
      }), "", "  Where: D = Default module, L = Currently loaded", ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: "", stderr: `No modules matching "${f[0]}" found in /etc/modulefiles.
`, exitCode: 1 };
    }
    if (t === "spider") {
      const S = f[0]?.toLowerCase();
      return { stdout: ["----------------------------------------------------------------------------", "  Spack / Lmod Software Stack:", "----------------------------------------------------------------------------", ...a.modules.filter((m) => !S || m.id.toLowerCase().includes(S) || m.summary.toLowerCase().includes(S)).map((m) => `  ${m.id.padEnd(16)} : ${m.summary} (${m.prefix})`), ""].join(`
`), stderr: "", exitCode: 0 };
    }
    if (t === "list") return h.length ? { stdout: ["Currently Loaded Modules:", ...h.map((S, m) => `  ${m + 1}) ${S}`), ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: `No modules loaded
`, stderr: "", exitCode: 0 };
    if (t === "show" || t === "display") {
      const S = f[0];
      if (!S) return { stdout: "", stderr: `Lmod error: module show requires a module name.
`, exitCode: 1 };
      const m = le(a, S);
      return m ? { stdout: ["-------------------------------------------------------------------", `   /etc/modulefiles/${m.id}.lua:`, "-------------------------------------------------------------------", ve(m).trimEnd(), ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: "", stderr: `Lmod has detected the following error: Unable to find module "${S}".
`, exitCode: 1 };
    }
    if (t === "purge" || t === "reset") return { stdout: z(a, o.env, []), stderr: "", exitCode: 0 };
    if (t === "unload" || t === "rm" || t === "del") {
      if (!f.length) return { stdout: "", stderr: `Lmod error: specify at least one module to unload.
`, exitCode: 1 };
      const S = h.filter((m) => !f.some((u) => m === u || m.startsWith(`${u}/`)));
      return { stdout: z(a, o.env, S), stderr: "", exitCode: 0 };
    }
    if (t === "swap" || t === "switch") {
      if (f.length < 2) return { stdout: "", stderr: `Usage: module swap <old-module> <new-module>
`, exitCode: 1 };
      const [S, m] = f, u = le(a, m);
      if (!u) return { stdout: "", stderr: `Lmod has detected the following error: The following module(s) are unknown: "${m}"
`, exitCode: 1 };
      const i = h.filter((c) => c !== S && !c.startsWith(`${S}/`) && c !== u.id);
      return i.push(u.id), { stdout: z(a, o.env, i), stderr: "", exitCode: 0 };
    }
    if (t === "load" || t === "add") {
      if (!f.length) return { stdout: "", stderr: `Lmod error: module load requires at least one module name.
`, exitCode: 1 };
      const S = [...h], m = [];
      for (const u of f) {
        const i = he(a, S, m, u);
        if (!i.ok) return { stdout: "", stderr: i.stderr, exitCode: 1 };
      }
      return { stdout: z(a, o.env, S), stderr: m.length ? `${m.join(`
`)}
` : "", exitCode: 0 };
    }
    if (t === "ml") {
      let S = [...h];
      const m = [];
      for (const u of f) {
        if (u === "-" || u.startsWith("--")) return { stdout: "", stderr: `Lmod error: unknown option "${u}". Try "ml --help".
`, exitCode: 1 };
        if (u.startsWith("-")) {
          const c = u.slice(1);
          S = S.filter((v) => v !== c && !v.startsWith(`${c}/`));
          continue;
        }
        const i = he(a, S, m, u);
        if (!i.ok) return { stdout: "", stderr: i.stderr, exitCode: 1 };
      }
      return { stdout: z(a, o.env, S), stderr: m.length ? `${m.join(`
`)}
` : "", exitCode: 0 };
    }
    return { stdout: "", stderr: `Lmod error: unknown subcommand "${t}". Try "module --help".
`, exitCode: 1 };
  });
}
function me(a) {
  const e = /^(\d+)\s*([kmgKMG]?)[bB]?$/.exec(a.trim());
  if (!e) return null;
  const s = Number.parseInt(e[1], 10), o = (e[2] || "M").toUpperCase();
  return o === "K" ? Math.max(1, Math.round(s / 1024)) : o === "G" ? s * 1024 : s;
}
function fe(a) {
  const e = a.split(":");
  if (e[0] !== "gpu") return null;
  const s = e.at(-1);
  if (s === "gpu") return 1;
  const o = Number.parseInt(s, 10);
  return Number.isFinite(o) && o >= 0 ? o : null;
}
function Q(a, e) {
  const s = [];
  for (let o = 0; o < a.length; o++) {
    const t = a[o], f = () => a[++o];
    if (t === "--") {
      s.push(...a.slice(o + 1));
      break;
    }
    if (t === "-p" || t === "--partition") {
      const h = f();
      if (!h) return { rest: s, error: `${t} requires a partition name` };
      e.partition = h, e.explicitPartition = !0;
    } else if (t.startsWith("--partition=")) e.partition = t.slice(12), e.explicitPartition = !0;
    else if (t === "-N" || t === "--nodes") {
      const h = Number.parseInt(f() ?? "", 10);
      if (!Number.isFinite(h) || h < 1) return { rest: s, error: "invalid --nodes count" };
      e.nodes = h;
    } else if (t.startsWith("--nodes=")) {
      const h = Number.parseInt(t.slice(8), 10);
      if (!Number.isFinite(h) || h < 1) return { rest: s, error: "invalid --nodes count" };
      e.nodes = h;
    } else if (t === "-c" || t === "--cpus-per-task") {
      const h = Number.parseInt(f() ?? "", 10);
      if (!Number.isFinite(h) || h < 1) return { rest: s, error: "invalid --cpus-per-task count" };
      e.cpusPerTask = h, e.explicitCpusPerTask = !0;
    } else if (t.startsWith("--cpus-per-task=")) {
      const h = Number.parseInt(t.slice(16), 10);
      if (!Number.isFinite(h) || h < 1) return { rest: s, error: "invalid --cpus-per-task count" };
      e.cpusPerTask = h, e.explicitCpusPerTask = !0;
    } else if (t === "-G" || t === "--gpus" || t === "--gpus-per-node") {
      const h = Number.parseInt(f() ?? "", 10);
      if (!Number.isFinite(h) || h < 0) return { rest: s, error: `invalid ${t} count` };
      e.gpusPerNode = h, e.explicitGpus = !0;
    } else if (t.startsWith("--gpus-per-node=")) {
      const h = Number.parseInt(t.slice(16), 10);
      if (!Number.isFinite(h) || h < 0) return { rest: s, error: "invalid --gpus-per-node count" };
      e.gpusPerNode = h, e.explicitGpus = !0;
    } else if (t.startsWith("--gpus=")) {
      const h = Number.parseInt(t.slice(7), 10);
      if (!Number.isFinite(h) || h < 0) return { rest: s, error: "invalid --gpus count" };
      e.gpusPerNode = h, e.explicitGpus = !0;
    } else if (t.startsWith("--gres=")) {
      const h = fe(t.slice(7));
      if (h === null) return { rest: s, error: `unsupported --gres specification "${t}"` };
      e.gpusPerNode = h, e.explicitGpus = !0;
    } else if (t === "--gres") {
      const h = fe(f() ?? "");
      if (h === null) return { rest: s, error: "unsupported --gres specification" };
      e.gpusPerNode = h, e.explicitGpus = !0;
    } else if (t === "--mem") {
      const h = me(f() ?? "");
      if (h === null) return { rest: s, error: "invalid --mem specification" };
      e.memoryMiB = h;
    } else if (t.startsWith("--mem=")) {
      const h = me(t.slice(6));
      if (h === null) return { rest: s, error: "invalid --mem specification" };
      e.memoryMiB = h;
    } else if (t === "-t" || t === "--time") {
      const h = f();
      if (!h) return { rest: s, error: "--time requires a value" };
      e.timeLimit = h;
    } else if (t.startsWith("--time=")) e.timeLimit = t.slice(7);
    else if (t === "-J" || t === "--job-name") {
      const h = f();
      if (!h) return { rest: s, error: "--job-name requires a value" };
      e.jobName = h;
    } else if (t.startsWith("--job-name=")) e.jobName = t.slice(11);
    else if (t === "-o" || t === "--output") {
      const h = f();
      if (!h) return { rest: s, error: "--output requires a path" };
      e.outputPattern = h;
    } else if (t.startsWith("--output=")) e.outputPattern = t.slice(9);
    else if (t === "-e" || t === "--error") {
      const h = f();
      if (!h) return { rest: s, error: "--error requires a path" };
      e.errorPattern = h;
    } else if (t.startsWith("--error=")) e.errorPattern = t.slice(8);
    else if (t === "-D" || t === "--chdir") {
      const h = f();
      if (!h) return { rest: s, error: "--chdir requires a directory" };
      e.chdir = h;
    } else if (t.startsWith("--chdir=")) e.chdir = t.slice(8);
    else if (t === "--cpu-bind") {
      const h = f();
      if (!h) return { rest: s, error: "--cpu-bind requires a policy" };
      e.cpuBind = h;
    } else if (t.startsWith("--cpu-bind=")) e.cpuBind = t.slice(11);
    else if (t.startsWith("--export=")) e.exportAll = t.slice(9).toUpperCase() === "ALL";
    else {
      if (t.startsWith("-") && s.length === 0) return { rest: s, error: `unrecognized option "${t}"` };
      s.push(...a.slice(o));
      break;
    }
  }
  return { rest: s };
}
function ke(a) {
  return (a.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) ?? []).map((e) => e.replace(/^['"]|['"]$/g, ""));
}
function Ne(a) {
  const e = a.split(/\r?\n/), s = !!e[0]?.startsWith("#!"), o = [];
  for (let t = 0; t < e.length; t++) {
    const f = e[t].trim();
    if (!(t === 0 && f.startsWith("#!")) && f) {
      if (f.startsWith("#SBATCH")) {
        const h = f.slice(7).trim();
        h && o.push(ke(h));
        continue;
      }
      if (!f.startsWith("#")) break;
    }
  }
  return { directives: o, hasShebang: s };
}
function K(a, e, s, o) {
  const t = a.replace(/%j/g, String(o.jobId)).replace(/%x/g, o.jobName).replace(/%N/g, o.node).replace(/%u/g, o.user);
  return s.resolvePath(e, t);
}
function ae(a) {
  const e = a.lastIndexOf("/");
  return e >= 0 ? a.slice(e + 1) : a;
}
function de(a) {
  const e = a.lastIndexOf("/");
  return e <= 0 ? "/" : a.slice(0, e);
}
const Ie = ["down", "alloc", "mix", "idle"], Be = { idle: "IDLE", mix: "MIXED", alloc: "ALLOCATED", down: "DOWN" };
function ee(a) {
  if (a.length === 0) return "";
  if (a.length === 1) return a[0];
  const e = a.map((o) => /^([a-zA-Z0-9_-]*?)(\d+)$/.exec(o)), s = e[0]?.[1];
  return s !== void 0 && e.every((o) => o && o[1] === s) ? `${s}[${e.map((o) => o[2]).join(",")}]` : a.join(",");
}
function J(a) {
  const e = a.trim();
  if (!e) return [];
  const s = [];
  let o = 0, t = 0;
  for (let h = 0; h < e.length; h++) {
    const S = e[h];
    S === "[" ? o++ : S === "]" ? o = Math.max(0, o - 1) : S === "," && o === 0 && (s.push(e.slice(t, h).trim()), t = h + 1);
  }
  s.push(e.slice(t).trim());
  const f = [];
  for (const h of s) {
    if (!h) continue;
    const S = /^([a-zA-Z0-9_-]*?)\[([^\]]+)\]$/.exec(h);
    if (!S) {
      f.push(h);
      continue;
    }
    const m = S[1], u = S[2];
    for (const i of u.split(",")) {
      const c = i.trim();
      if (!c) continue;
      const v = /^(\d+)-(\d+)$/.exec(c);
      if (v) {
        const g = Number.parseInt(v[1], 10), d = Number.parseInt(v[2], 10), r = v[1].length;
        if (g <= d && d - g <= 1024) {
          for (let b = g; b <= d; b++) f.push(`${m}${String(b).padStart(r, "0")}`);
          continue;
        }
      }
      f.push(`${m}${c}`);
    }
  }
  return f;
}
class _e {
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
    for (const o of this.jobGpuIndices.keys()) o.startsWith(s) && this.jobGpuIndices.delete(o);
  }
  assignJobResources(e, s, o) {
    if (this.clearJobResources(e), !(o <= 0)) for (const t of s) {
      const f = /* @__PURE__ */ new Set();
      for (const m of this.jobs) {
        if (m.id === e || m.state !== "R" || !J(m.nodelist).includes(t.name)) continue;
        const u = this.jobGpuIndices.get(`${m.id}:${t.name}`);
        if (u) for (const i of u) f.add(i);
        else for (let i = 0; i < m.gpusPerNode; i++) f.add(i);
      }
      const h = t.gpu?.count ?? o, S = [];
      for (let m = 0; m < h && S.length < o; m++) f.has(m) || S.push(m);
      for (let m = 0; S.length < o; m++) S.includes(m) || S.push(m);
      this.jobGpuIndices.set(`${e}:${t.name}`, S);
    }
  }
  getJobVisibleGpus(e, s) {
    const o = this.jobGpuIndices.get(`${e}:${s}`);
    if (o) return o.join(",");
    const t = this.jobs.find((f) => f.id === e);
    return !t || t.gpusPerNode <= 0 ? "" : Array.from({ length: t.gpusPerNode }, (f, h) => String(h)).join(",");
  }
  getNodeUsage(e, s) {
    let o = 0, t = 0, f = 0, h = 0;
    for (const S of this.jobs) S.state === "R" && (s !== void 0 && S.id === s || J(S.nodelist).includes(e) && (o += 1, t += S.cpusPerTask, f += S.gpusPerNode, h += S.memoryMiB));
    return { runningJobs: o, cpus: t, gpus: f, memoryMiB: h };
  }
  effectiveNodeState(e) {
    const s = e.state ?? "idle";
    if (s === "down") return "down";
    if (s === "alloc") return "alloc";
    const o = this.getNodeUsage(e.name), t = e.sockets * e.coresPerSocket, f = e.gpu?.count ?? 0;
    return o.cpus >= t || f > 0 && o.gpus >= f || o.memoryMiB >= e.memoryMiB ? "alloc" : o.runningJobs > 0 || s === "mix" ? "mix" : "idle";
  }
  resolveAllocation(e, s, o, t, f, h = !1, S) {
    const m = this.opts.profile.partitions.find((n) => n.name === e);
    if (!m) return { error: `invalid partition specified: ${e} (available: ${this.opts.profile.partitions.map((n) => n.name).join(", ")})` };
    if (s > m.nodes.length) return { error: `Requested node count (${s}) exceeds partition "${m.name}" capacity (${m.nodes.length})` };
    const u = m.nodes.map((n) => this.opts.profile.nodes.find((l) => l.name === n)).filter((n) => n !== void 0 && n.state !== "down"), i = u[0];
    if (!i) return { error: `No nodes available in partition "${m.name}"` };
    if (s > u.length) return { error: `Requested node count (${s}) exceeds available up nodes in partition "${m.name}" (${u.length})` };
    const c = u.filter((n) => o <= n.sockets * n.coresPerSocket);
    if (c.length < s) {
      const n = i.sockets * i.coresPerSocket;
      return { error: `Requested --cpus-per-task=${o} exceeds ${i.name} capacity (${n} CPUs)` };
    }
    const v = c.filter((n) => t <= (n.gpu?.count ?? 0));
    if (v.length < s) {
      const n = i.gpu?.count ?? 0;
      return { error: `Requested --gpus-per-node=${t} unavailable in partition "${m.name}" (${i.name} has ${n} GPUs)` };
    }
    const g = v.filter((n) => (f ?? Math.min(16384, n.memoryMiB)) <= n.memoryMiB);
    if (g.length < s) return { error: `Requested --mem=${f ?? Math.min(16384, i.memoryMiB)}M exceeds ${i.name} memory (${i.memoryMiB}M)` };
    const d = g.filter((n) => {
      const l = this.getNodeUsage(n.name, S);
      if (S === void 0 && this.effectiveNodeState(n) === "alloc") return !1;
      const p = n.sockets * n.coresPerSocket - l.cpus, $ = (n.gpu?.count ?? 0) - l.gpus, C = f ?? Math.min(16384, n.memoryMiB), w = n.memoryMiB - l.memoryMiB;
      return p >= o && $ >= t && w >= C;
    });
    if (d.sort((n, l) => {
      const p = this.effectiveNodeState(n) === "idle" ? 0 : 1, $ = this.effectiveNodeState(l) === "idle" ? 0 : 1;
      return p - $;
    }), d.length < s) {
      if (h) return { error: `Requested resources are currently busy in partition "${m.name}" (${d.length}/${s} eligible node${s === 1 ? "" : "s"} free)` };
      const n = g.slice(0, s), l = f ?? Math.min(16384, n[0].memoryMiB);
      return { partition: m, nodes: n, memMiB: l };
    }
    const r = d.slice(0, s), b = f ?? Math.min(16384, r[0].memoryMiB);
    return { partition: m, nodes: r, memMiB: b };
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
    this.timers.clear(), this.cancelledIds.clear(), this.jobGpuIndices.clear(), this.jobs.length = 0;
  }
  finishInteractiveJob(e, s = 0) {
    const o = this.jobs.find((t) => t.id === e);
    !o || o.state !== "R" && o.state !== "PD" || (this.clearJobResources(e), o.exitCode = s, o.elapsedSeconds = Math.max(1, Math.round((Date.now() - o.submittedAtMs) / 1e3)), o.state = s === 0 ? "CD" : "F", o.reason = s === 0 ? "None" : "NonZeroExitCode", this.opts.onStateChange?.());
  }
  scheduleJobExecution(e, s, o, t, f, h, S) {
    const m = (async () => {
      const u = this.opts.pendingDelayMs ?? 350, i = this.opts.runDelayMs ?? 550;
      if (await this.waitDelay(u), this.cancelledIds.has(e.id)) return;
      const c = this.resolveAllocation(e.partition, e.nodes, e.cpusPerTask, e.gpusPerNode, e.memoryMiB, !1), v = "error" in c ? J(e.nodelist).map((M) => this.opts.profile.nodes.find((y) => y.name === M)).filter((M) => !!M) : c.nodes, g = v[0]?.name ?? J(e.nodelist)[0] ?? e.nodelist;
      e.nodelist = v.length ? ee(v.map((M) => M.name)) : e.nodelist;
      const d = { jobId: e.id, jobName: e.name, node: g, user: this.opts.profile.user }, r = K(h, e.workDir, this.opts.fs, d), b = S ? K(S, e.workDir, this.opts.fs, d) : r;
      e.stdoutPath = r, e.stderrPath = b, this.assignJobResources(e.id, v, e.gpusPerNode), e.state = "R", e.reason = "None", this.opts.onStateChange?.();
      const n = this.getJobVisibleGpus(e.id, g), l = { HOME: this.opts.profile.homeDir, USER: this.opts.profile.user, LOGNAME: this.opts.profile.user, SHELL: "/bin/bash", PATH: H, HOSTNAME: g, PWD: e.workDir, SCRATCH: this.opts.profile.scratchDir, SLURM_CLUSTER_NAME: this.opts.profile.id, SLURM_JOB_ID: String(e.id), SLURM_JOBID: String(e.id), SLURM_JOB_NAME: e.name, SLURM_JOB_PARTITION: e.partition, SLURM_JOB_NODELIST: e.nodelist, SLURM_NODELIST: e.nodelist, SLURM_NNODES: String(e.nodes), SLURM_CPUS_PER_TASK: String(e.cpusPerTask), SLURM_MEM_PER_NODE: String(e.memoryMiB), SLURM_SUBMIT_DIR: e.workDir, SLURM_GPUS_ON_NODE: String(e.gpusPerNode), CUDA_VISIBLE_DEVICES: n };
      if (f) {
        for (const [M, y] of t.entries()) M !== "?" && !(M in l) && (l[M] = y);
        t.has("PATH") && (l.PATH = t.get("PATH"));
      }
      const p = de(e.stdoutPath), $ = de(e.stderrPath), C = await this.opts.fs.exists(p), w = await this.opts.fs.exists($);
      if (!C || !w) {
        const M = C ? $ : p;
        this.clearJobResources(e.id), e.state = "F", e.exitCode = 1, e.elapsedSeconds = 1, e.reason = `MissingOutputDir(${M})`, this.opts.onStateChange?.();
        return;
      }
      if (await this.waitDelay(i), this.cancelledIds.has(e.id)) {
        this.clearJobResources(e.id);
        return;
      }
      const x = await this.opts.executeOnCompute({ scriptBody: s, scriptArgs: o, cwd: e.workDir, env: l });
      this.clearJobResources(e.id), !this.cancelledIds.has(e.id) && (e.stdoutPath === e.stderrPath ? await this.opts.fs.writeFile(e.stdoutPath, `${x.stdout}${x.stderr}`) : (await this.opts.fs.writeFile(e.stdoutPath, x.stdout), await this.opts.fs.writeFile(e.stderrPath, x.stderr)), e.exitCode = x.exitCode, e.elapsedSeconds = Math.max(1, Math.round((u + i) / 1e3) || 2), e.loadedModulesAtFinish = Z(x.env), e.state = x.exitCode === 0 ? "CD" : "F", e.reason = x.exitCode === 0 ? "None" : "NonZeroExitCode", this.opts.onStateChange?.());
    })();
    this.inFlight.add(m), m.finally(() => {
      this.inFlight.delete(m);
    });
  }
  createCommands() {
    const e = E("sinfo", async (m) => {
      if (this.opts.onCommandInspect?.("sinfo"), m.includes("-h") || m.includes("--help")) return { stdout: ["Usage: sinfo [-N] [-l] [-p <partition>] [-n <nodelist>]", "  -N, --Node               Node-centric format (one line per compute node)", "  -l, --long               Include CPU, memory, and GPU GRES columns", "  -p, --partition=<list>   Filter by partition name(s)", "  -n, --nodes=<nodelist>   Filter by node name(s) or hostlist (e.g. gpu[01,02])", ""].join(`
`), stderr: "", exitCode: 0 };
      let u = !1, i = null, c = null;
      for (let g = 0; g < m.length; g++) {
        const d = m[g];
        if (d === "--Node" || d === "--long" || /^-[Nl]+$/.test(d)) u = !0;
        else if (d === "-p" || d === "--partition") {
          const r = m[++g];
          if (!r) return { stdout: "", stderr: `sinfo: error: ${d} requires a partition name
`, exitCode: 1 };
          i = new Set(r.split(",").map((b) => b.replace(/\*$/, "").trim()).filter(Boolean));
        } else if (d.startsWith("--partition=")) {
          const r = d.slice(12);
          i = new Set(r.split(",").map((b) => b.replace(/\*$/, "").trim()).filter(Boolean));
        } else if (d === "-n" || d === "--nodes") {
          const r = m[++g];
          if (!r) return { stdout: "", stderr: `sinfo: error: ${d} requires a nodelist
`, exitCode: 1 };
          c = new Set(J(r));
        } else d.startsWith("--nodes=") && (c = new Set(J(d.slice(8))));
      }
      if (u) return { stdout: ["NODELIST   NODES PARTITION       STATE CPUS    MEMORY GRES", ...this.opts.profile.nodes.filter((g) => !(g.role !== "compute" || i && (!g.partition || !i.has(g.partition)) || c && !c.has(g.name))).map((g) => {
        const d = g.sockets * g.coresPerSocket, r = this.effectiveNodeState(g), b = g.gpu ? `gpu:${g.gpu.model.includes("4090") ? "4090d" : "a30"}:${g.gpu.count}` : "(null)";
        return `${g.name.padEnd(10)} ${"1".padStart(5)} ${(g.partition ?? "-").padEnd(15)} ${r.padEnd(5)} ${String(d).padStart(4)} ${String(g.memoryMiB).padStart(9)} ${b}`;
      }), ""].join(`
`), stderr: "", exitCode: 0 };
      const v = ["PARTITION  AVAIL   TIMELIMIT  NODES  STATE NODELIST"];
      for (const g of this.opts.profile.partitions) {
        if (i && !i.has(g.name)) continue;
        const d = g.nodes.filter((p) => !c || c.has(p)).map((p) => this.opts.profile.nodes.find(($) => $.name === p)).filter((p) => !!p);
        if (!d.length) continue;
        const r = g.default ? `${g.name}*` : g.name, b = Math.floor(g.maxTimeMinutes / 60), n = b >= 24 ? `${Math.floor(b / 24)}-${String(b % 24).padStart(2, "0")}:00:00` : `${String(b).padStart(2, "0")}:00:00`, l = /* @__PURE__ */ new Map();
        for (const p of d) {
          const $ = this.effectiveNodeState(p), C = l.get($) ?? [];
          C.push(p.name), l.set($, C);
        }
        for (const p of Ie) {
          const $ = l.get(p);
          if (!$?.length) continue;
          const C = ee($);
          v.push(`${r.padEnd(10)} ${"up".padEnd(6)} ${n.padStart(10)}  ${String($.length).padStart(5)}  ${p.padStart(5)} ${C}`);
        }
      }
      return v.push(""), { stdout: v.join(`
`), stderr: "", exitCode: 0 };
    }), s = E("squeue", async (m) => (this.opts.onCommandInspect?.("squeue"), m.includes("--help") || m.includes("-h") ? { stdout: `Usage: squeue [-u user] [-j jobid]
Shows queued (PD) and running (R) jobs. Use "sacct" for completed jobs.
`, stderr: "", exitCode: 0 } : { stdout: ["             JOBID PARTITION     NAME     USER ST       TIME  NODES NODELIST(REASON)", ...this.jobs.filter((u) => u.state === "PD" || u.state === "R").map((u) => {
      const i = u.state === "PD" ? "0:00" : `0:${String(Math.max(1, u.elapsedSeconds)).padStart(2, "0")}`, c = u.state === "PD" ? `(${u.reason})` : u.nodelist;
      return `${String(u.id).padStart(18)} ${u.partition.padStart(9)} ${u.name.slice(0, 8).padStart(8)} ${u.user.padStart(8)} ${u.state.padStart(2)} ${i.padStart(10)} ${String(u.nodes).padStart(6)} ${c}`;
    }), ""].join(`
`), stderr: "", exitCode: 0 })), o = E("sacct", async () => {
      this.opts.onCommandInspect?.("sacct");
      const m = { PD: "PENDING", R: "RUNNING", CD: "COMPLETED", F: "FAILED", CA: "CANCELLED" };
      return { stdout: ["JobID           JobName  Partition  AllocGPUS      State ExitCode", "------------ ---------- ---------- ---------- ---------- --------", ...this.jobs.map((u) => `${String(u.id).padEnd(12)} ${u.name.slice(0, 10).padEnd(10)} ${u.partition.padEnd(10)} ${String(u.gpusPerNode * u.nodes).padStart(10)} ${m[u.state].padEnd(10)} ${`${u.exitCode}:0`.padStart(8)}`), ""].join(`
`), stderr: "", exitCode: 0 };
    }), t = E("scancel", async (m) => {
      if (!m.length) return { stdout: "", stderr: `scancel: error: Specify a job ID or -u <user>
`, exitCode: 1 };
      if (m.includes("-u") || m.includes("--me")) {
        for (const u of this.jobs) (u.state === "PD" || u.state === "R") && (this.cancelledIds.add(u.id), this.clearJobResources(u.id), u.state = "CA", u.reason = "CancelledByUser", this.opts.onCancelInteractiveJob?.(u.id));
        return this.opts.onStateChange?.(), { stdout: "", stderr: "", exitCode: 0 };
      }
      for (const u of m) {
        const i = Number.parseInt(u, 10), c = this.jobs.find((v) => v.id === i);
        if (!c) return { stdout: "", stderr: `scancel: error: Kill job error on job id ${u}: Invalid job id specified
`, exitCode: 1 };
        (c.state === "PD" || c.state === "R") && (this.cancelledIds.add(c.id), this.clearJobResources(c.id), c.state = "CA", c.reason = "CancelledByUser", this.opts.onCancelInteractiveJob?.(c.id));
      }
      return this.opts.onStateChange?.(), { stdout: "", stderr: "", exitCode: 0 };
    }), f = E("scontrol", async (m) => {
      if (this.opts.onCommandInspect?.("scontrol"), m[0] === "show" && m[1] === "job") {
        const u = m[2] ? Number.parseInt(m[2], 10) : void 0, i = u !== void 0 ? this.jobs.filter((c) => c.id === u) : this.jobs;
        return i.length ? { stdout: `${i.map((c) => [`JobId=${c.id} JobName=${c.name}`, `   UserId=${c.user}(1000) JobState=${c.state} Reason=${c.reason}`, `   Partition=${c.partition} NodeList=${c.nodelist}`, `   NumNodes=${c.nodes} NumCPUs=${c.cpusPerTask} TresPerNode=${c.gpusPerNode > 0 ? `gres:gpu:${c.gpusPerNode}` : "cpu"}`, `   WorkDir=${c.workDir}`, `   Command=${c.scriptPath}`, `   StdOut=${c.stdoutPath}`, `   StdErr=${c.stderrPath}`, `   ExitCode=${c.exitCode}:0`].join(`
`)).join(`

`)}
`, stderr: "", exitCode: 0 } : { stdout: "", stderr: `slurm_load_jobs error: Invalid job id specified
`, exitCode: 1 };
      }
      if (m[0] === "show" && m[1] === "node") {
        const u = m[2], i = u ? this.opts.profile.nodes.filter((c) => c.name === u) : this.opts.profile.nodes;
        return i.length ? { stdout: `${i.map((c) => {
          const v = c.sockets * c.coresPerSocket, g = this.getNodeUsage(c.name), d = Be[this.effectiveNodeState(c)], r = [];
          return g.cpus > 0 && r.push(`cpu=${g.cpus}`), g.memoryMiB > 0 && r.push(`mem=${g.memoryMiB}M`), g.gpus > 0 && r.push(`gres/gpu=${g.gpus}`), [`NodeName=${c.name} Arch=x86_64 CoresPerSocket=${c.coresPerSocket} Sockets=${c.sockets}`, `   CPUAlloc=${g.cpus} CPUTot=${v} RealMemory=${c.memoryMiB} AllocMem=${g.memoryMiB} State=${d}`, `   Partitions=${c.partition ?? "(login-only)"} Gres=${c.gpu ? `gpu:${c.gpu.count}(${c.gpu.model})` : "(null)"}${r.length ? ` AllocTRES=${r.join(",")}` : ""}`].join(`
`);
        }).join(`

`)}
`, stderr: "", exitCode: 0 } : { stdout: "", stderr: `Node ${u} not found
`, exitCode: 1 };
      }
      return { stdout: `Usage: scontrol show job [jobid] | scontrol show node [nodename]
`, stderr: "", exitCode: 0 };
    }), h = E("sbatch", async (m, u) => {
      if (!m.length || m.includes("--help") || m.includes("-h")) return { stdout: ["Usage: sbatch [options] <script.sh> [script-args...]", "Common options:", "  -p, --partition=<name>       Target partition (default: gpu-a30)", "  --gpus-per-node=<count>      GPUs requested per node", "  -c, --cpus-per-task=<count>  CPUs per task (default: 1)", "  --mem=<MB|GB>                Memory limit (e.g. 16G)", "  -t, --time=<HH:MM:SS>        Walltime limit", "  -J, --job-name=<name>        Job label in queue", "  -o, --output=<path>          Stdout file (%j = jobid, %x = name)", "  -e, --error=<path>           Stderr file (defaults to --output)", ""].join(`
`), stderr: "", exitCode: m.length ? 0 : 1 };
      const i = Q(m, { nodes: 1, cpusPerTask: 1, gpusPerNode: 0, timeLimit: "00:15:00", exportAll: !1 });
      if (i.error) return { stdout: "", stderr: `sbatch: error: ${i.error}
`, exitCode: 1 };
      const c = i.rest[0], v = i.rest.slice(1);
      if (!c) return { stdout: "", stderr: `sbatch: error: No batch script specified
`, exitCode: 1 };
      const g = this.opts.fs.resolvePath(u.cwd, c);
      if (!await this.opts.fs.exists(g)) return { stdout: "", stderr: `sbatch: error: Unable to open file ${c}: No such file or directory
`, exitCode: 1 };
      const d = await this.opts.fs.readFile(g), { directives: r, hasShebang: b } = Ne(d);
      if (!b) return { stdout: "", stderr: `sbatch: error: This does not look like a batch script. The first line must start with #! followed by the path to an interpreter (e.g. #!/bin/bash).
`, exitCode: 1 };
      const n = { nodes: 1, cpusPerTask: 1, gpusPerNode: 0, timeLimit: "00:15:00", exportAll: !1 };
      for (const T of r) {
        const _ = Q(T, n);
        if (_.error) return { stdout: "", stderr: `sbatch: error: in #SBATCH directive: ${_.error}
`, exitCode: 1 };
      }
      Q(m, n);
      const l = n.partition ?? this.defaultPartition().name, p = this.resolveAllocation(l, n.nodes, n.cpusPerTask, n.gpusPerNode, n.memoryMiB);
      if ("error" in p) return { stdout: "", stderr: `sbatch: error: Batch job submission failed: ${p.error}
`, exitCode: 1 };
      const $ = p.nodes[0].name, C = ee(p.nodes.map((T) => T.name)), w = n.outputPattern ?? "slurm-%j.out", x = n.chdir ? this.opts.fs.resolvePath(u.cwd, n.chdir) : u.cwd, M = n.outputPattern ? de(K(n.outputPattern, x, this.opts.fs, { jobId: this.nextJobId, jobName: n.jobName ?? ae(g), node: $, user: this.opts.profile.user })) : x, y = this.nextJobId++, I = n.jobName ?? ae(g), P = { jobId: y, jobName: I, node: $, user: this.opts.profile.user }, N = K(w, x, this.opts.fs, P), B = n.errorPattern ? K(n.errorPattern, x, this.opts.fs, P) : N, k = { id: y, name: I, user: this.opts.profile.user, partition: p.partition.name, nodes: n.nodes, cpusPerTask: n.cpusPerTask, gpusPerNode: n.gpusPerNode, memoryMiB: p.memMiB, timeLimit: n.timeLimit, scriptPath: g, workDir: x, stdoutPath: N, stderrPath: B, submittedAtMs: Date.now(), state: "PD", reason: "Priority", nodelist: C, exitCode: 0, elapsedSeconds: 0 };
      this.jobs.push(k), this.opts.onStateChange?.(), this.scheduleJobExecution(k, d, v, u.env, n.exportAll, w, n.errorPattern);
      const R = await this.opts.fs.exists(M) ? "" : `sbatch: warning: Output directory "${M}" does not exist yet — create it with "mkdir -p ${M}" or the job will fail to write logs.
`;
      return { stdout: `Submitted batch job ${y}
`, stderr: R, exitCode: 0 };
    }), S = E("srun", async (m, u) => {
      if (this.opts.onCommandInspect?.("srun"), !m.length || m.includes("--help") || m.includes("-h")) return { stdout: ["Usage: srun [options] <command> [args...]", "Examples:", "  srun --partition=gpu-a30 --gpus-per-node=1 nvidia-smi", "  srun --partition=gpu-a30 --gpus-per-node=1 --pty /bin/bash", ""].join(`
`), stderr: "", exitCode: m.length ? 0 : 1 };
      const i = { nodes: 1, cpusPerTask: 1, gpusPerNode: 0, timeLimit: "00:30:00", exportAll: !0 }, c = m.includes("--pty"), v = m.filter((k) => k !== "--pty"), g = Q(v, i);
      if (g.error) return { stdout: "", stderr: `srun: error: ${g.error}
`, exitCode: 1 };
      if (!g.rest.length) return { stdout: "", stderr: `srun: error: Missing command to execute on compute node
`, exitCode: 1 };
      const d = Number.parseInt(u.env.get("SLURM_JOB_ID") ?? "", 10), r = !c && !i.explicitPartition && !i.explicitGpus && Number.isFinite(d) ? this.jobs.find((k) => k.id === d && k.state === "R") : void 0;
      !i.explicitCpusPerTask && r && (i.cpusPerTask = r.cpusPerTask);
      const b = i.partition ?? r?.partition ?? this.defaultPartition().name, n = this.resolveAllocation(b, i.nodes, i.cpusPerTask, i.gpusPerNode, i.memoryMiB, !0, r?.id);
      if ("error" in n) return { stdout: "", stderr: `srun: error: Unable to allocate resources: ${n.error}
`, exitCode: 1 };
      const l = n.nodes[0].name, p = ee(n.nodes.map((k) => k.name)), $ = this.nextJobId++;
      this.assignJobResources($, n.nodes, i.gpusPerNode);
      const C = this.getJobVisibleGpus($, l), w = i.chdir ? this.opts.fs.resolvePath(u.cwd, i.chdir) : u.cwd, x = {};
      if (i.exportAll) for (const [k, R] of u.env.entries()) k !== "?" && (x[k] = R);
      else x.HOME = this.opts.profile.homeDir, x.USER = this.opts.profile.user, x.LOGNAME = this.opts.profile.user, x.SHELL = "/bin/bash", x.PATH = H, x.SCRATCH = this.opts.profile.scratchDir;
      x.HOSTNAME = l, x.PWD = w, x.SLURM_CLUSTER_NAME = this.opts.profile.id, x.SLURM_JOB_ID = String($), x.SLURM_JOBID = String($), x.SLURM_JOB_PARTITION = n.partition.name, x.SLURM_JOB_NODELIST = p, x.SLURM_NODELIST = p, x.SLURM_NNODES = String(i.nodes), x.SLURM_CPUS_PER_TASK = String(i.cpusPerTask), x.SLURM_GPUS_ON_NODE = String(i.gpusPerNode), x.CUDA_VISIBLE_DEVICES = C, i.cpuBind && (x.SLURM_CPU_BIND = i.cpuBind);
      const M = ae(g.rest[0]), y = /* @__PURE__ */ new Set(["bash", "sh", "zsh"]), I = g.rest.slice(1).every((k) => k === "-i" || k === "-l" || k === "--login");
      if (c && y.has(M) && I && this.opts.onEnterInteractiveShell) {
        const k = { id: $, name: i.jobName ?? "interactive", user: this.opts.profile.user, partition: n.partition.name, nodes: i.nodes, cpusPerTask: i.cpusPerTask, gpusPerNode: i.gpusPerNode, memoryMiB: n.memMiB, timeLimit: i.timeLimit, scriptPath: g.rest.join(" "), workDir: w, stdoutPath: "(interactive pty)", stderrPath: "(interactive pty)", submittedAtMs: Date.now(), state: "R", reason: "None", nodelist: p, exitCode: 0, elapsedSeconds: 1 };
        return this.jobs.push(k), this.opts.onEnterInteractiveShell({ job: k, cwd: w, env: x }), this.opts.onStateChange?.(), { stdout: [`srun: job ${$} queued and waiting for resources`, `srun: job ${$} has been allocated resources (${p}, ${i.gpusPerNode} GPU${i.gpusPerNode === 1 ? "" : "s"})`, ""].join(`
`), stderr: "", exitCode: 0 };
      }
      const P = { id: $, name: i.jobName ?? M, user: this.opts.profile.user, partition: n.partition.name, nodes: i.nodes, cpusPerTask: i.cpusPerTask, gpusPerNode: i.gpusPerNode, memoryMiB: n.memMiB, timeLimit: i.timeLimit, scriptPath: g.rest.join(" "), workDir: w, stdoutPath: "(srun)", stderrPath: "(srun)", submittedAtMs: Date.now(), state: "R", reason: "None", nodelist: p, exitCode: 0, elapsedSeconds: 1 };
      this.jobs.push(P), this.opts.onStateChange?.();
      const N = g.rest.map((k) => `'${k.replace(/'/g, "'\\''")}'`).join(" "), B = await this.opts.executeOnCompute({ scriptBody: N, scriptArgs: [], cwd: w, env: x });
      return this.clearJobResources($), P.exitCode = B.exitCode, P.loadedModulesAtFinish = Z(B.env), P.state = B.exitCode === 0 ? "CD" : "F", P.reason = B.exitCode === 0 ? "None" : "NonZeroExitCode", this.opts.onStateChange?.(), { stdout: B.stdout, stderr: B.stderr, exitCode: B.exitCode };
    });
    return [e, s, o, t, f, h, S];
  }
}
const ue = "__HPC_NUMA_CPUNODEBIND", q = "__HPC_NUMA_MEMBIND", Y = "__HPC_NUMA_INTERLEAVE", ge = "__HPC_PERF_CAPTURE_ID", De = { numactl: ["numactl — Control NUMA CPU and memory placement policy for processes.", "  numactl --hardware                           Show NUMA nodes, CPUs, RAM, and distance matrix", "  numactl --cpunodebind=0 --membind=0 <cmd>    Pin threads & pages to local NUMA node 0", "  numactl --cpunodebind=0 --membind=1 <cmd>    Force cross-socket remote DRAM reads over UPI", "  numactl --interleave=all <cmd>               Round-robin pages across all NUMA nodes"].join(`
`), perf: ["perf — Linux hardware performance counter profiler.", "  perf stat <cmd>                              Count task-clock, cycles, instructions, and cache misses", "  perf stat -e cycles,instructions,cache-references,cache-misses,LLC-load-misses <cmd>"].join(`
`), stream: ["stream — McCalpin STREAM sustainable memory bandwidth benchmark (Copy, Scale, Add, Triad).", "  OMP_NUM_THREADS=64 OMP_PROC_BIND=close stream", "  numactl --cpunodebind=0 --membind=0 stream"].join(`
`), stencil: ["stencil — Stage 1 2D 5-point FP64 Jacobi stencil benchmark with First-Touch control.", "  stencil --n 4096 --init serial               Core 0 touches all pages onto NUMA node 0 (trap!)", "  OMP_NUM_THREADS=64 OMP_PROC_BIND=close stencil --n 4096 --init parallel", "  numactl --cpunodebind=0 --membind=1 stencil 4096"].join(`
`) };
function oe(a) {
  const e = a.sockets * a.coresPerSocket;
  if (a.cpuModel.includes("EPYC")) return { bw1SocketGBps: 285, bw2SocketGBps: a.sockets >= 2 ? 556 : 285, bwRemoteGBps: 118, bwInterleaveGBps: a.sockets >= 2 ? 430 : 285, peakCoreGflops: 48, peakNodeGflops: e * 48, llcBytesPerSocket: 256 * 1024 * 1024, clockGhz: 3.25 };
  const s = 190, o = a.sockets >= 2 ? 372 : s;
  return { bw1SocketGBps: s, bw2SocketGBps: o, bwRemoteGBps: 88, bwInterleaveGBps: a.sockets >= 2 ? 286 : s, peakCoreGflops: 48, peakNodeGflops: e * 48, llcBytesPerSocket: 60 * 1024 * 1024, clockGhz: 3 };
}
function te(a, e) {
  return a.nodes.find((s) => s.name === e) ?? a.nodes.find((s) => s.name === a.loginHost) ?? a.nodes[0];
}
function re(a, e) {
  const s = a.trim();
  if (!s) return { error: "empty NUMA node list" };
  if (s === "all") return { nodes: Array.from({ length: e }, (t, f) => f) };
  const o = /* @__PURE__ */ new Set();
  for (const t of s.split(",")) {
    const f = t.trim();
    if (!f) continue;
    const h = /^(\d+)-(\d+)$/.exec(f);
    if (h) {
      const m = Number.parseInt(h[1], 10), u = Number.parseInt(h[2], 10);
      if (m > u) return { error: `invalid NUMA node range "${f}"` };
      for (let i = m; i <= u; i++) {
        if (i >= e) return { error: `node argument ${i} is out of range (host has ${e} NUMA node${e === 1 ? "" : "s"}: 0${e > 1 ? `-${e - 1}` : ""})` };
        o.add(i);
      }
      continue;
    }
    if (!/^\d+$/.test(f)) return { error: `invalid NUMA node specification "${f}"` };
    const S = Number.parseInt(f, 10);
    if (S >= e) return { error: `node argument ${S} is out of range (host has ${e} NUMA node${e === 1 ? "" : "s"}: 0${e > 1 ? `-${e - 1}` : ""})` };
    o.add(S);
  }
  return o.size ? { nodes: [...o].sort((t, f) => t - f) } : { error: `empty NUMA node specification "${a}"` };
}
function X(a, e, s) {
  const o = Math.max(2, s * 0.22), t = (s + o) / s, f = e / (e + o) * t;
  return a * Math.min(0.992, f);
}
function be(a, e, s, o, t) {
  const f = a.sockets * a.coresPerSocket, h = Number.parseInt(s.get("SLURM_CPUS_PER_TASK") ?? "", 10), S = Number.isFinite(h) && h > 0 ? Math.min(h, f) : f, m = Number.parseInt(s.get("OMP_NUM_THREADS") ?? "", 10), u = o ?? (Number.isFinite(m) && m > 0 ? m : S), i = (s.get("OMP_PROC_BIND") ?? "").trim().toLowerCase() || "unset", c = s.get(ue), v = s.get(q), g = s.get(Y), d = c ? re(c, a.sockets) : null, r = d && "nodes" in d ? d.nodes : null, b = r ? r.length * a.coresPerSocket : f, n = Math.max(1, Math.min(u, S, b));
  let l;
  r ? r.length === 1 || n <= 1 ? l = [r[0]] : i === "close" && n <= a.coresPerSocket ? l = [r[0]] : l = r : a.sockets === 1 || n <= 1 ? l = [0] : i === "close" && n <= a.coresPerSocket ? l = [0] : n <= a.coresPerSocket && i !== "spread" ? l = [0] : l = Array.from({ length: a.sockets }, (x, M) => M);
  let p = "first-touch", $;
  if (v) {
    const x = re(v, a.sockets);
    p = "membind", $ = "nodes" in x ? x.nodes : [0];
  } else if (g) {
    const x = re(g, a.sockets);
    p = "interleave", $ = "nodes" in x ? x.nodes : Array.from({ length: a.sockets }, (M, y) => y);
  } else t === "serial" ? $ = [l[0]] : $ = [...l];
  if (a.sockets >= 2 && $.every((x) => !l.includes(x))) {
    const x = X(e.bwRemoteGBps, n, a.coresPerSocket);
    return { requestedThreads: u, effectiveCores: n, allocCpus: S, procBind: i, cpuNodes: l, memBindMode: p, memNodes: $, achievedBandwidthGBps: Number(x.toFixed(1)), ceilingBandwidthGBps: e.bwRemoteGBps, bottleneck: "remote NUMA hop", diagnosticNote: `Cross-socket remote hop: CPUs on node ${l.join(",")} reading DRAM on node ${$.join(",")} across UPI` };
  }
  if (a.sockets >= 2 && l.length >= 2 && $.length === 1) {
    const x = X(e.bw1SocketGBps, a.coresPerSocket, a.coresPerSocket) * 0.765;
    return { requestedThreads: u, effectiveCores: n, allocCpus: S, procBind: i, cpuNodes: l, memBindMode: p, memNodes: $, achievedBandwidthGBps: Number(x.toFixed(1)), ceilingBandwidthGBps: e.bw1SocketGBps, bottleneck: "1-socket DRAM", diagnosticNote: t === "serial" && p === "first-touch" ? `Serial first-touch trap: Core 0 faulted 100% of pages onto node ${$[0]}; Socket 1 threads stall across UPI` : `Single-socket memory bottleneck: ${n} threads across 2 sockets contending for node ${$[0]} DRAM` };
  }
  if (a.sockets >= 2 && p === "interleave" && $.length >= 2 && l.length >= 2) {
    const x = X(e.bwInterleaveGBps, n / 2, a.coresPerSocket);
    return { requestedThreads: u, effectiveCores: n, allocCpus: S, procBind: i, cpuNodes: l, memBindMode: p, memNodes: $, achievedBandwidthGBps: Number(x.toFixed(1)), ceilingBandwidthGBps: e.bw2SocketGBps, bottleneck: "2-socket DRAM", diagnosticNote: "Page interleave active across both sockets (both IMCs active, ~50% cross-socket UPI reads)" };
  }
  if (a.sockets >= 2 && l.length >= 2 && $.length >= 2) {
    const x = i === "close" || i === "spread" || i === "true" || i === "master", M = x ? 1 : 0.83, y = X(e.bw2SocketGBps, n / 2, a.coresPerSocket) * M, I = u > S ? ` (capped at SLURM_CPUS_PER_TASK=${S})` : x ? "" : " (set OMP_PROC_BIND=close or spread to stop OS thread drift)";
    return { requestedThreads: u, effectiveCores: n, allocCpus: S, procBind: i, cpuNodes: l, memBindMode: p, memNodes: $, achievedBandwidthGBps: Number(y.toFixed(1)), ceilingBandwidthGBps: e.bw2SocketGBps, bottleneck: "2-socket DRAM", diagnosticNote: `Dual-socket local DRAM active across nodes ${$.join(",")}${I}` };
  }
  const C = X(e.bw1SocketGBps, n, a.coresPerSocket), w = u > S ? ` (OMP_NUM_THREADS=${u} throttled by SLURM_CPUS_PER_TASK=${S})` : "";
  return { requestedThreads: u, effectiveCores: n, allocCpus: S, procBind: i, cpuNodes: l, memBindMode: p, memNodes: $, achievedBandwidthGBps: Number(C.toFixed(1)), ceilingBandwidthGBps: e.bw1SocketGBps, bottleneck: "1-socket DRAM", diagnosticNote: `Single-socket DRAM roof on NUMA node ${$[0]}${w}` };
}
function $e(a) {
  const e = {};
  for (const [s, o] of a.entries()) s !== "?" && (e[s] = o);
  return e;
}
function G(a) {
  return Math.round(a).toLocaleString("en-US");
}
function Ee(a, e) {
  let s = 0, o = 0;
  const t = /* @__PURE__ */ new Map(), f = (i, c) => {
    const v = { ...i, seq: ++s };
    e.benchmarkRuns.push(v);
    const g = c.get(ge);
    return g && t.has(g) && t.get(g).push(v), e.onBenchmarkRecorded?.(v), v;
  }, h = E("numactl", async (i, c) => {
    const v = c.env.get("HOSTNAME") || a.loginHost, g = te(a, v);
    if (!i.length || i.includes("--help") || i.includes("-h")) return { stdout: ["usage: numactl [--hardware | -H] [--show | -s]", "               [--cpunodebind=<nodes> | -N <nodes>]", "               [--membind=<nodes> | -m <nodes>]", "               [--interleave=<nodes> | -i <nodes>]", "               [--localalloc | -l] [--] <command> [args...]", ""].join(`
`), stderr: "", exitCode: i.length ? 0 : 1 };
    if (i.includes("--hardware") || i.includes("-H")) {
      e.onHardwareInspect?.("numactl");
      const $ = Math.round(g.memoryMiB / g.sockets), C = Math.round($ * 0.92), w = [`available: ${g.sockets} nodes (${g.sockets === 1 ? "0" : `0-${g.sockets - 1}`})`];
      for (let M = 0; M < g.sockets; M++) {
        const y = Array.from({ length: g.coresPerSocket }, (I, P) => M * g.coresPerSocket + P).join(" ");
        w.push(`node ${M} cpus: ${y}`), w.push(`node ${M} size: ${$} MB`), w.push(`node ${M} free: ${C} MB`);
      }
      w.push("node distances:");
      const x = `node ${Array.from({ length: g.sockets }, (M, y) => String(y).padStart(3)).join(" ")}`;
      w.push(x);
      for (let M = 0; M < g.sockets; M++) {
        const y = Array.from({ length: g.sockets }, (I, P) => String(M === P ? 10 : 21).padStart(3)).join(" ");
        w.push(`${String(M).padStart(3)}: ${y}`);
      }
      return w.push(""), { stdout: w.join(`
`), stderr: "", exitCode: 0 };
    }
    if (i.includes("--show") || i.includes("-s")) {
      e.onHardwareInspect?.("numactl");
      const $ = Array.from({ length: g.sockets }, (x, M) => M).join(" "), C = c.env.get(ue) ?? $, w = c.env.get(q) ?? $;
      return { stdout: [`policy: ${c.env.get(Y) ? "interleave" : c.env.has(q) ? "bind" : "default"}`, "preferred node: current", `cpubind: ${C}`, `membind: ${w}`, ""].join(`
`), stderr: "", exitCode: 0 };
    }
    let d, r, b, n = !1;
    const l = [];
    for (let $ = 0; $ < i.length; $++) {
      const C = i[$];
      if (C === "--") {
        l.push(...i.slice($ + 1));
        break;
      }
      if (!C.startsWith("-")) {
        l.push(...i.slice($));
        break;
      }
      if (C === "-N" || C === "--cpunodebind") {
        const w = i[++$];
        if (!w) return { stdout: "", stderr: `numactl: option ${C} requires an argument
`, exitCode: 1 };
        d = w;
      } else if (C.startsWith("--cpunodebind=")) d = C.slice(14);
      else if (C === "-m" || C === "--membind") {
        const w = i[++$];
        if (!w) return { stdout: "", stderr: `numactl: option ${C} requires an argument
`, exitCode: 1 };
        r = w;
      } else if (C.startsWith("--membind=")) r = C.slice(10);
      else if (C === "-i" || C === "--interleave") {
        const w = i[++$];
        if (!w) return { stdout: "", stderr: `numactl: option ${C} requires an argument
`, exitCode: 1 };
        b = w;
      } else if (C.startsWith("--interleave=")) b = C.slice(13);
      else if (C === "-l" || C === "--localalloc") n = !0;
      else return { stdout: "", stderr: `numactl: unrecognized option "${C}"
`, exitCode: 1 };
    }
    for (const [$, C] of [["--cpunodebind", d], ["--membind", r], ["--interleave", b]]) if (C !== void 0) {
      const w = re(C, g.sockets);
      if ("error" in w) {
        const x = g.role === "login" ? `
Hint: ${v} is a single-socket login node. Allocate a dual-socket compute node with "srun -p cpu -c 64 --pty /bin/bash" or "sbatch".` : "";
        return { stdout: "", stderr: `libnuma: Warning: ${$}=${C}: ${w.error}${x}
`, exitCode: 1 };
      }
    }
    if (!l.length) return { stdout: "", stderr: `numactl: missing command to execute
`, exitCode: 1 };
    const p = $e(c.env);
    return d !== void 0 && (p[ue] = d), r !== void 0 && (p[q] = r, delete p[Y]), b !== void 0 && (p[Y] = b, delete p[q]), n && (delete p[q], delete p[Y]), e.execSubcommand(l, c.cwd, p);
  }), S = E("perf", async (i, c) => {
    if (!i.length || i[0] === "--help" || i[0] === "-h") return { stdout: ["usage: perf [--version] [--help] <command> [<args>]", "", "Common perf commands in this sandbox:", "   stat        Run a command and gather hardware performance counter statistics", "   list        List symbolic hardware counter events", ""].join(`
`), stderr: "", exitCode: i.length ? 0 : 1 };
    if (i[0] === "list") return { stdout: ["List of pre-defined events (to be used in -e):", "  task-clock                                         [Software event]", "  cycles OR cpu-cycles                               [Hardware event]", "  instructions                                       [Hardware event]", "  cache-references                                   [Hardware event]", "  cache-misses                                       [Hardware event]", "  L1-dcache-loads                                    [Hardware cache event]", "  L1-dcache-load-misses                              [Hardware cache event]", "  LLC-loads                                          [Hardware cache event]", "  LLC-load-misses                                    [Hardware cache event]", "  fp_arith_inst_retired.scalar_double                [PMU event]", ""].join(`
`), stderr: "", exitCode: 0 };
    if (i[0] !== "stat") return { stdout: "", stderr: `perf: '${i[0]}' is not a supported perf subcommand in this sandbox (try "perf stat" or "perf list").
`, exitCode: 1 };
    if (i.includes("--help") || i.includes("-h")) return { stdout: ["usage: perf stat [-e <events>] [-o <file>] [--] <command> [<args>]", "Example:", "  perf stat -e cycles,instructions,cache-references,cache-misses,LLC-load-misses ./stencil 4096", ""].join(`
`), stderr: "", exitCode: 0 };
    const v = ["task-clock", "cycles", "instructions", "cache-references", "cache-misses", "LLC-load-misses"], g = [];
    let d;
    const r = [];
    for (let D = 1; D < i.length; D++) {
      const F = i[D];
      if (F === "--") {
        r.push(...i.slice(D + 1));
        break;
      }
      if (!F.startsWith("-")) {
        r.push(...i.slice(D));
        break;
      }
      if (F === "-e" || F === "--event") {
        const W = i[++D];
        if (!W) return { stdout: "", stderr: `perf stat: option -e requires event list
`, exitCode: 1 };
        for (const ne of W.split(",").map((xe) => xe.trim()).filter(Boolean)) g.push(ne);
      } else if (F.startsWith("--event=")) for (const W of F.slice(8).split(",").map((ne) => ne.trim()).filter(Boolean)) g.push(W);
      else if (F === "-o" || F === "--output") {
        const W = i[++D];
        if (!W) return { stdout: "", stderr: `perf stat: option -o requires output file
`, exitCode: 1 };
        d = W;
      } else if (F.startsWith("--output=")) d = F.slice(9);
      else if (!(F === "-d" || F === "-a")) return { stdout: "", stderr: `perf stat: unrecognized option "${F}"
`, exitCode: 1 };
    }
    if (!r.length) return { stdout: "", stderr: `perf stat: missing command to profile
`, exitCode: 1 };
    const b = g.length ? g : v, n = `cap-${++o}`;
    t.set(n, []);
    const l = $e(c.env);
    l[ge] = n;
    const p = await e.execSubcommand(r, c.cwd, l), $ = t.get(n) ?? [];
    if (t.delete(n), p.exitCode !== 0 && !$.length) return p;
    const C = c.env.get("HOSTNAME") || a.loginHost, w = te(a, C), x = oe(w), M = $.at(-1), y = M ? M.elapsedSeconds : 42e-4, I = M ? M.threads : 1, P = y * I * 1e3, N = Math.round(y * I * x.clockGhz * 1e9), B = M ? M.bottleneck === "compute" ? 2.18 : M.bottleneck === "2-socket DRAM" ? 0.94 : M.bottleneck === "1-socket DRAM" ? 0.56 : 0.34 : 1.12, k = Math.round(N * B), R = M ? M.llcLoadMisses : 14200, T = M ? M.cacheMissRatePct : 8.4, _ = Math.round(R * 1.18), A = Math.max(_ + 1, Math.round(_ * 100 / Math.max(0.5, T))), j = Math.round(k * 0.42), L = Math.max(A, Math.round(j * 0.065)), O = M ? Math.round(M.achievedGflops * y * 1e9 / 8) : 0, U = ["", ` Performance counter stats for '${r.join(" ")}':`, ""];
    for (const D of b) if (D === "task-clock") U.push(`${P.toFixed(2).padStart(18)} msec task-clock                       #    ${I.toFixed(3)} CPUs utilized`);
    else if (D === "cycles" || D === "cpu-cycles") U.push(`${G(N).padStart(18)}      ${D.padEnd(32)} #    ${x.clockGhz.toFixed(3)} GHz`);
    else if (D === "instructions") U.push(`${G(k).padStart(18)}      instructions                     #    ${B.toFixed(2)}  insn per cycle`);
    else if (D === "cache-references") U.push(`${G(A).padStart(18)}      cache-references`);
    else if (D === "cache-misses") U.push(`${G(_).padStart(18)}      cache-misses                     #   ${T.toFixed(2)}% of all cache refs`);
    else if (D === "LLC-loads") U.push(`${G(Math.round(A * 0.78)).padStart(18)}      LLC-loads`);
    else if (D === "LLC-load-misses") {
      const F = M?.bottleneck === "remote NUMA hop" ? "  (remote NUMA DRAM across UPI)" : M?.initPolicy === "serial" && M.threads > w.coresPerSocket && M.memBindMode === "first-touch" ? "  (serial first-touch -> node 0 IMC contention)" : "";
      U.push(`${G(R).padStart(18)}      LLC-load-misses${F}`);
    } else D === "L1-dcache-loads" ? U.push(`${G(j).padStart(18)}      L1-dcache-loads`) : D === "L1-dcache-load-misses" ? U.push(`${G(L).padStart(18)}      L1-dcache-load-misses`) : D === "fp_arith_inst_retired.scalar_double" ? U.push(`${G(O).padStart(18)}      fp_arith_inst_retired.scalar_double`) : U.push(`${G(Math.round(k * 0.05)).padStart(18)}      ${D}`);
    U.push(""), U.push(`       ${y.toFixed(6)} seconds time elapsed`), U.push("");
    const pe = `${U.join(`
`)}
`;
    if (d) {
      const D = e.fs.resolvePath(c.cwd, d), F = D.lastIndexOf("/");
      return F > 0 && await e.fs.mkdir(D.slice(0, F), { recursive: !0 }), await e.fs.writeFile(D, pe), p;
    }
    return { stdout: p.stdout, stderr: `${p.stderr}${pe}`, exitCode: p.exitCode };
  }), m = E("stream", async (i, c) => {
    let v = 8e7, g, d = "parallel";
    for (let T = 0; T < i.length; T++) {
      const _ = i[T];
      if (_ === "--help" || _ === "-h") return { stdout: ["stream — McCalpin STREAM Triad Memory Bandwidth Benchmark (FP64)", "Usage: stream [--n <elements>] [--threads <num>] [--init parallel|serial]", "Default: --n 80000000 (3 arrays × 610.4 MiB = 1.83 GiB, >> LLC) · --init parallel", "Honors OMP_NUM_THREADS, OMP_PROC_BIND, and numactl bindings.", ""].join(`
`), stderr: "", exitCode: 0 };
      if ((_ === "--n" || _ === "-n") && i[T + 1]) v = Number.parseInt(i[++T], 10);
      else if (_.startsWith("--n=")) v = Number.parseInt(_.slice(4), 10);
      else if (_ === "--threads" && i[T + 1]) g = Number.parseInt(i[++T], 10);
      else if (_.startsWith("--threads=")) g = Number.parseInt(_.slice(10), 10);
      else if (_ === "--init" && i[T + 1]) {
        const A = i[++T];
        if (A !== "serial" && A !== "parallel") return { stdout: "", stderr: `stream: --init must be "serial" or "parallel" (got "${A}")
`, exitCode: 1 };
        d = A;
      } else if (_.startsWith("--init=")) {
        const A = _.slice(7);
        if (A !== "serial" && A !== "parallel") return { stdout: "", stderr: `stream: --init must be "serial" or "parallel" (got "${A}")
`, exitCode: 1 };
        d = A;
      } else if (/^\d+$/.test(_)) v = Number.parseInt(_, 10);
      else return { stdout: "", stderr: `stream: unrecognized option "${_}"
`, exitCode: 1 };
    }
    if (!Number.isFinite(v) || v < 1e4) return { stdout: "", stderr: `stream: --n must be an integer >= 10000
`, exitCode: 1 };
    const r = c.env.get("HOSTNAME") || a.loginHost, b = te(a, r);
    if (b.role === "login") return { stdout: "", stderr: `stream: refused on shared login node ${r} (1 socket, heavy benchmarks prohibited). Allocate a dual-socket compute node via "srun -p cpu -c 64 ..." or "sbatch"!
`, exitCode: 2 };
    const n = oe(b), l = be(b, n, c.env, g, d), p = l.achievedBandwidthGBps, $ = Number((p * 0.96).toFixed(1)), C = Number((p * 0.95).toFixed(1)), w = Number((p * 0.99).toFixed(1)), x = Number((2 / 24).toFixed(4)), M = Number((p * 2 / 24).toFixed(2)), y = 24 * v, I = Number((y / (p * 1e9) * 10).toFixed(4)), P = Number((n.peakNodeGflops / l.ceilingBandwidthGBps).toFixed(2)), N = Math.round(y * 10 / 64), B = l.bottleneck === "remote NUMA hop" ? 68.4 : 54.2, k = Number.parseInt(c.env.get("SLURM_JOB_ID") ?? "", 10), R = f({ kernel: "stream", label: `STREAM Triad (${l.effectiveCores}T, ${l.memBindMode === "first-touch" ? `${d}-ft` : l.memBindMode})`, host: r, jobId: Number.isFinite(k) ? k : void 0, n: v, initPolicy: d, threads: l.effectiveCores, procBind: l.procBind, cpuBindNodes: l.cpuNodes, memBindMode: l.memBindMode, memNodes: l.memNodes, arithmeticIntensity: x, achievedBandwidthGBps: p, achievedGflops: M, ceilingBandwidthGBps: l.ceilingBandwidthGBps, peakComputeGflops: n.peakNodeGflops, ridgeIntensity: P, bottleneck: l.bottleneck, elapsedSeconds: I, llcLoadMisses: N, cacheMissRatePct: B }, c.env);
    return { stdout: ["-----------------------------------------------------------------", `STREAM version 5.10 · host=${r} (${b.sockets}S × ${b.coresPerSocket}C ${b.cpuModel})`, `Array size = ${v} (elements) · Working set = ${(v * 24 / (1024 * 1024)).toFixed(1)} MiB`, `Threads = ${l.effectiveCores} (OMP_PROC_BIND=${l.procBind}) · CPU nodes=[${l.cpuNodes.join(",")}] · Mem nodes=[${l.memNodes.join(",")}] (${l.memBindMode === "first-touch" ? `${d} first-touch` : l.memBindMode})`, "-----------------------------------------------------------------", "Function    Best Rate GB/s  Avg time     Min time     Max time", `Copy:       ${$.toFixed(1).padStart(12)}     ${(16 * v / ($ * 1e9)).toFixed(5)}      ${(16 * v / ($ * 1e9)).toFixed(5)}      ${(16 * v / ($ * 1e9) * 1.03).toFixed(5)}`, `Scale:      ${C.toFixed(1).padStart(12)}     ${(16 * v / (C * 1e9)).toFixed(5)}      ${(16 * v / (C * 1e9)).toFixed(5)}      ${(16 * v / (C * 1e9) * 1.03).toFixed(5)}`, `Add:        ${w.toFixed(1).padStart(12)}     ${(24 * v / (w * 1e9)).toFixed(5)}      ${(24 * v / (w * 1e9)).toFixed(5)}      ${(24 * v / (w * 1e9) * 1.03).toFixed(5)}`, `Triad:      ${p.toFixed(1).padStart(12)}     ${(24 * v / (p * 1e9)).toFixed(5)}      ${(24 * v / (p * 1e9)).toFixed(5)}      ${(24 * v / (p * 1e9) * 1.03).toFixed(5)}`, "-----------------------------------------------------------------", `Roofline: I=${R.arithmeticIntensity.toFixed(3)} FLOP/B | Triad=${R.achievedBandwidthGBps.toFixed(1)} GB/s (${R.achievedGflops.toFixed(1)} GFLOP/s) | Ridge Ib=${R.ridgeIntensity.toFixed(2)} FLOP/B | Bottleneck: ${R.bottleneck}`, "Solution Validates: avg error less than 1.0e-13 on all three arrays [PASS]", ""].join(`
`), stderr: "", exitCode: 0 };
  }), u = E("stencil", async (i, c) => {
    let v = 4096, g = 50, d = "serial", r;
    for (let j = 0; j < i.length; j++) {
      const L = i[j];
      if (L === "--help" || L === "-h") return { stdout: ["stencil — Stage 1 2D 5-point FP64 stencil benchmark (u_next = 5pt(u))", "Usage: stencil [--n <grid_dim>] [--init serial|parallel] [--steps <iters>] [--threads <num>]", "       stencil <grid_dim> [--init serial|parallel]", "", "Options:", "  --n <dim>               Grid size N×N (default: 4096 -> 268.4 MiB working set > LLC)", "  --init serial|parallel  Page initialization policy (default: serial on Core 0!)", "  --steps <iters>         Time steps (default: 50)", "  --threads <num>         Override OMP_NUM_THREADS", ""].join(`
`), stderr: "", exitCode: 0 };
      if ((L === "--n" || L === "-n") && i[j + 1]) v = Number.parseInt(i[++j], 10);
      else if (L.startsWith("--n=")) v = Number.parseInt(L.slice(4), 10);
      else if (L === "--init" && i[j + 1]) {
        const O = i[++j];
        if (O !== "serial" && O !== "parallel") return { stdout: "", stderr: `stencil: --init must be "serial" or "parallel" (got "${O}")
`, exitCode: 1 };
        d = O;
      } else if (L.startsWith("--init=")) {
        const O = L.slice(7);
        if (O !== "serial" && O !== "parallel") return { stdout: "", stderr: `stencil: --init must be "serial" or "parallel" (got "${O}")
`, exitCode: 1 };
        d = O;
      } else if (L === "--steps" && i[j + 1]) g = Number.parseInt(i[++j], 10);
      else if (L.startsWith("--steps=")) g = Number.parseInt(L.slice(8), 10);
      else if (L === "--threads" && i[j + 1]) r = Number.parseInt(i[++j], 10);
      else if (L.startsWith("--threads=")) r = Number.parseInt(L.slice(10), 10);
      else if (/^\d+$/.test(L)) v = Number.parseInt(L, 10);
      else return { stdout: "", stderr: `stencil: unrecognized option "${L}"
`, exitCode: 1 };
    }
    if (!Number.isFinite(v) || v < 64 || v > 65536) return { stdout: "", stderr: `stencil: grid dimension N must be between 64 and 65536
`, exitCode: 1 };
    if (!Number.isFinite(g) || g < 1 || g > 5e3) return { stdout: "", stderr: `stencil: --steps must be between 1 and 5000
`, exitCode: 1 };
    const b = c.env.get("HOSTNAME") || a.loginHost, n = te(a, b);
    if (n.role === "login") return { stdout: "", stderr: `stencil: refused on shared login node ${b} (1 socket, heavy benchmarks prohibited). Allocate a dual-socket compute node via "srun -p cpu -c 64 ..." or "sbatch"!
`, exitCode: 2 };
    const l = oe(n), p = be(n, l, c.env, r, d), $ = 2 * v * v * 8, C = p.cpuNodes.length * l.llcBytesPerSocket, w = $ <= C * 0.75, x = 6 * v * v * g;
    let M, y, I, P, N, B, k;
    if (w) {
      const j = $ * 2;
      M = Number((x / j).toFixed(2));
      const L = p.effectiveCores * l.peakCoreGflops;
      I = Number((L * 0.56).toFixed(2)), y = Number((I / M).toFixed(1)), P = "compute", N = Math.max(1024, Math.round(j / 64)), B = 1.8, k = `Cache-resident working set (${($ / (1024 * 1024)).toFixed(1)} MiB <= LLC): operational intensity jumped past ridge into compute regime`;
    } else {
      const j = 24 * v * v * g;
      M = 0.25, y = Number((p.achievedBandwidthGBps * 0.985).toFixed(1)), I = Number((y * M).toFixed(2)), P = p.bottleneck, N = Math.round(j / 64), B = P === "remote NUMA hop" ? 64.8 : d === "serial" && p.effectiveCores > n.coresPerSocket && p.memBindMode === "first-touch" ? 52.4 : 38.6, k = p.diagnosticNote;
    }
    const R = Number((x / (I * 1e9)).toFixed(4)), T = Number((l.peakNodeGflops / p.ceilingBandwidthGBps).toFixed(2)), _ = Number.parseInt(c.env.get("SLURM_JOB_ID") ?? "", 10), A = f({ kernel: "stencil", label: `stencil N=${v} (${p.effectiveCores}T, ${p.memBindMode === "first-touch" ? `${d}-ft` : p.memBindMode})`, host: b, jobId: Number.isFinite(_) ? _ : void 0, n: v, initPolicy: d, threads: p.effectiveCores, procBind: p.procBind, cpuBindNodes: p.cpuNodes, memBindMode: p.memBindMode, memNodes: p.memNodes, arithmeticIntensity: M, achievedBandwidthGBps: y, achievedGflops: I, ceilingBandwidthGBps: p.ceilingBandwidthGBps, peakComputeGflops: l.peakNodeGflops, ridgeIntensity: T, bottleneck: P, elapsedSeconds: R, llcLoadMisses: N, cacheMissRatePct: B }, c.env);
    return { stdout: [`stencil_2d_5pt: host=${b} grid=${v}x${v} steps=${g} working_set=${($ / (1024 * 1024)).toFixed(1)} MiB`, `placement: threads=${p.effectiveCores} proc_bind=${p.procBind} init=${d} cpu_nodes=[${p.cpuNodes.join(",")}] mem_nodes=[${p.memNodes.join(",")}] mode=${p.memBindMode}`, `metrics: elapsed_s=${R.toFixed(4)} bandwidth_gbps=${A.achievedBandwidthGBps.toFixed(1)} gflops=${A.achievedGflops.toFixed(2)} intensity=${A.arithmeticIntensity.toFixed(3)} FLOP/B`, `roofline: ceiling_bw=${A.ceilingBandwidthGBps.toFixed(1)} GB/s peak_fp64=${A.peakComputeGflops.toFixed(0)} GFLOP/s ridge_ib=${A.ridgeIntensity.toFixed(2)} FLOP/B bottleneck="${A.bottleneck}"`, `diagnosis: ${k}`, "verification: max_rel_error=8.4e-16 [PASS]", ""].join(`
`), stderr: "", exitCode: 0 };
  });
  return [h, S, m, u];
}
function ce(a) {
  switch (a) {
    case "remote NUMA hop":
      return "bad";
    case "1-socket DRAM":
      return "warn";
    case "2-socket DRAM":
    case "compute":
      return "good";
  }
}
function Ae(a, e) {
  const s = oe(e), o = a.at(-1), t = a.slice(-6), f = Math.log2(0.0625), h = Math.log2(64), S = Math.log2(4), m = Math.log2(4096), u = 38, i = 14, c = 16, v = 26, g = 360 - u - i, d = 192 - c - v, r = (P) => {
    const N = Math.max(0.0625, Math.min(64, P)), B = (Math.log2(N) - f) / (h - f);
    return Number((u + B * g).toFixed(1));
  }, b = (P) => {
    const N = Math.max(4, Math.min(4096, P)), B = (Math.log2(N) - S) / (m - S);
    return Number((c + (1 - B) * d).toFixed(1));
  }, n = (P, N) => {
    const B = N / P, k = r(0.0625), R = b(0.0625 * P), T = r(B), _ = b(N), A = r(64);
    return `${k},${R} ${T},${_} ${A},${_}`;
  }, l = s.peakNodeGflops / s.bw2SocketGBps, p = r(l), $ = b(s.peakNodeGflops), C = [0.083, 0.25, 1, 8, 32], w = [16, 64, 256, 1024, 3072], x = { "remote NUMA hop": "var(--coral)", "1-socket DRAM": "var(--amber)", "2-socket DRAM": "var(--green)", compute: "var(--blue)" }, M = [...C.map((P) => {
    const N = r(P), B = P < 1 ? P.toFixed((P < 0.1, 2)).replace(/0+$/, "").replace(/\.$/, "") : String(P);
    return `<line x1="${N}" y1="${c}" x2="${N}" y2="${c + d}" stroke="var(--line)" stroke-width="0.75" />
        <text x="${N}" y="${c + d + 12}" text-anchor="middle" font-size="8.5" fill="var(--muted)" font-family="var(--mono)">${B}</text>`;
  }), ...w.map((P) => {
    const N = b(P);
    return `<line x1="${u}" y1="${N}" x2="${u + g}" y2="${N}" stroke="var(--line)" stroke-width="0.75" />
        <text x="${u - 4}" y="${N + 3}" text-anchor="end" font-size="8.5" fill="var(--muted)" font-family="var(--mono)">${P}</text>`;
  })].join(""), y = t.map((P) => {
    const N = r(P.arithmeticIntensity), B = b(P.achievedGflops), k = P.seq === o.seq, R = x[P.bottleneck];
    return `<g>
        ${k ? `<circle cx="${N}" cy="${B}" r="8" fill="none" stroke="${R}" stroke-width="1.4" opacity="0.65" />` : ""}
        <circle cx="${N}" cy="${B}" r="${k ? 4.6 : 3.6}" fill="${R}" stroke="var(--surface)" stroke-width="1.1" />
        <text x="${N + 6}" y="${B - 4}" font-size="8.5" font-weight="600" fill="var(--ink)" font-family="var(--mono)">#${P.seq}</text>
      </g>`;
  }).join(""), I = `<svg viewBox="0 0 360 192" role="img" aria-label="Log-log Roofline chart of Stage 1 benchmark runs">
    <rect x="${u}" y="${c}" width="${g}" height="${d}" fill="var(--surface-subtle)" stroke="var(--line)" stroke-width="1" />
    ${M}
    <line x1="${p}" y1="${$}" x2="${p}" y2="${c + d}" stroke="var(--blue)" stroke-width="1" stroke-dasharray="3 2" opacity="0.7" />
    <text x="${p + 3}" y="${c + d - 4}" font-size="8" fill="var(--blue)" font-family="var(--mono)">Ib=${l.toFixed(1)}</text>
    ${e.sockets >= 2 ? `<polyline points="${n(s.bwRemoteGBps, s.peakNodeGflops / 2)}" fill="none" stroke="var(--coral)" stroke-width="1.25" stroke-dasharray="3 2" />
           <polyline points="${n(s.bw1SocketGBps, s.peakNodeGflops / 2)}" fill="none" stroke="var(--amber)" stroke-width="1.35" stroke-dasharray="4 2" />` : ""}
    <polyline points="${n(s.bw2SocketGBps, s.peakNodeGflops)}" fill="none" stroke="var(--green)" stroke-width="1.9" />
    <text x="${u + 5}" y="${c + 11}" font-size="8" fill="var(--green)" font-family="var(--mono)">2S ${s.bw2SocketGBps.toFixed(0)} GB/s · Peak ${s.peakNodeGflops.toFixed(0)} GF/s</text>
    ${e.sockets >= 2 ? `<text x="${u + 5}" y="${c + 21}" font-size="7.8" fill="var(--amber)" font-family="var(--mono)">1S ${s.bw1SocketGBps.toFixed(0)} GB/s · UPI ${s.bwRemoteGBps.toFixed(0)} GB/s</text>` : ""}
    ${y}
    <text x="${u + g / 2}" y="189" text-anchor="middle" font-size="8.5" fill="var(--muted)" font-family="var(--mono)">Arithmetic Intensity I (FLOP / byte)</text>
  </svg>`;
  return { kind: "svg", id: "stage1-roofline", title: "Stage 1 Roofline & NUMA Telemetry", subtitle: `Host ${o.host} · Ridge Ib = ${(s.peakNodeGflops / s.bw2SocketGBps).toFixed(2)} FLOP/B`, svg: I, metrics: [{ key: `LATEST (#${o.seq})`, value: `${o.achievedBandwidthGBps.toFixed(1)} GB/s · ${o.achievedGflops.toFixed(1)} GF/s`, tone: ce(o.bottleneck) }, { key: "BOTTLENECK", value: o.bottleneck, tone: ce(o.bottleneck) }], columns: ["#", "Run", "I", "GB/s", "GF/s", "Limit"], rows: [...t].reverse().map((P) => ({ cells: [`#${P.seq}`, P.kernel === "stream" ? `stream (${P.threads}T)` : `stencil ${P.n} (${P.memBindMode === "first-touch" ? `${P.initPolicy?.[0] ?? "s"}-ft` : P.memBindMode.slice(0, 4)})`, P.arithmeticIntensity.toFixed(2), P.achievedBandwidthGBps.toFixed(1), P.achievedGflops.toFixed(1), P.bottleneck], tone: ce(P.bottleneck) })) };
}
function se(a, e) {
  return a.nodes.find((s) => s.name === e) ?? a.nodes.find((s) => s.name === a.loginHost) ?? a.nodes[0];
}
const ie = { sinfo: ["sinfo — View Slurm partitions and compute-node availability.", "  sinfo                  Show partitions, state, time limits, and nodelist", "  sinfo -N -l            List individual nodes with CPU, memory, and GPU GRES"].join(`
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
`), ...De };
function Le(a, e) {
  const s = E("hostname", async (r, b) => ({ stdout: `${b.env.get("HOSTNAME") || a.loginHost}
`, stderr: "", exitCode: 0 })), o = E("lscpu", async (r, b) => {
    e.onHardwareInspect?.("lscpu");
    const n = b.env.get("HOSTNAME") || a.loginHost, l = se(a, n), p = l.sockets * l.coresPerSocket, $ = [];
    for (let w = 0; w < l.sockets; w++) {
      const x = w * l.coresPerSocket, M = x + l.coresPerSocket - 1;
      $.push(`NUMA node${w} CPU(s):       ${x}-${M}`);
    }
    const C = l.caches ? [`L1d cache:               ${l.caches.l1d}`, `L1i cache:               ${l.caches.l1i}`, `L2 cache:                ${l.caches.l2}`, `L3 cache:                ${l.caches.l3}`] : [];
    return { stdout: ["Architecture:            x86_64", "CPU op-mode(s):          32-bit, 64-bit", `CPU(s):                  ${p}`, "Thread(s) per core:      1", `Core(s) per socket:      ${l.coresPerSocket}`, `Socket(s):               ${l.sockets}`, `NUMA node(s):            ${l.sockets}`, `Model name:              ${l.cpuModel}`, ...C, ...$, `Host role:               ${l.role === "login" ? "shared login node (no heavy compute)" : `compute node (${l.partition})`}`, ""].join(`
`), stderr: "", exitCode: 0 };
  }), t = E("free", async (r, b) => {
    e.onHardwareInspect?.("free");
    const n = r.includes("-h") || r.includes("--human"), l = b.env.get("HOSTNAME") || a.loginHost, p = se(a, l).memoryMiB, $ = Math.round(p * 0.08), C = p - $, w = (x) => n ? `${Math.round(x / 1024)}Gi` : String(x);
    return { stdout: ["               total        used        free      shared  buff/cache   available", `Mem:       ${w(p).padStart(9)}   ${w($).padStart(9)}   ${w(C).padStart(9)}   ${w(64).padStart(9)}   ${w(1024).padStart(9)}   ${w(C).padStart(9)}`, ""].join(`
`), stderr: "", exitCode: 0 };
  }), f = E("nvidia-smi", async (r, b) => {
    e.onHardwareInspect?.("nvidia-smi");
    const n = b.env.get("HOSTNAME") || a.loginHost, l = se(a, n);
    if (!l.gpu) return { stdout: "", stderr: ["NVIDIA-SMI has failed because it couldn't communicate with the NVIDIA driver.", `Hint: ${n} is a ${l.role} node with 0 GPUs. Submit GPU work to gpu-a30 or gpu-4090d via sbatch or srun.`, ""].join(`
`), exitCode: 9 };
    const p = b.env.get("CUDA_VISIBLE_DEVICES"), $ = p !== void 0 && p !== "" ? p.split(",").map((C) => Number.parseInt(C.trim(), 10)).filter(Number.isFinite) : [];
    return $.length ? r.includes("-L") || r.includes("--list-gpus") ? { stdout: `${$.map((C, w) => `GPU ${w}: ${l.gpu.model} (UUID: GPU-${n}-0${C})`).join(`
`)}
`, stderr: "", exitCode: 0 } : { stdout: ["+-----------------------------------------------------------------------------------------+", "| NVIDIA-SMI 570.86.15              Driver Version: 570.86.15      CUDA Version: 12.8     |", "|-----------------------------------------+------------------------+----------------------+", "| GPU  Name                 Persistence-M | Bus-Id          Disp.A | Volatile Uncorr. ECC |", "| Fan  Temp   Perf          Pwr:Usage/Cap |           Memory-Usage | GPU-Util  Compute M. |", "|=========================================+========================+======================|", ...$.map((C, w) => [`|   ${String(w).padStart(1)}  ${l.gpu.model.padEnd(26)} On  |   00000000:${String(17 + w).padStart(2, "0")}:00.0 Off |                    0 |`, `| N/A   38C    P0              34W / 165W |       0MiB / ${String(l.gpu.memoryMiB).padStart(5)}MiB |      0%      Default |`, "+-----------------------------------------+------------------------+----------------------+"].join(`
`)), ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: "", stderr: `No GPU devices allocated to this job on ${n} (CUDA_VISIBLE_DEVICES is empty). Request --gpus-per-node=1 or more.
`, exitCode: 6 };
  }), h = E("ps", async () => (e.onProcessSeen?.(e.processes.map((r) => r.pid)), { stdout: ["USER         PID  %CPU   MEM COMMAND", ...e.processes.map((r) => `${r.user.padEnd(10)} ${String(r.pid).padStart(5)} ${r.cpu.toFixed(1).padStart(5)} ${String(r.memoryMiB).padStart(5)}M ${r.command}`), ""].join(`
`), stderr: "", exitCode: 0 })), S = E("kill", async (r) => {
    const b = r.filter((n) => !n.startsWith("-"));
    if (!b.length) return { stdout: "", stderr: `kill: usage: kill [-9] <pid>
`, exitCode: 1 };
    for (const n of b) {
      const l = Number.parseInt(n, 10), p = e.processes.findIndex(($) => $.pid === l);
      if (p < 0) return { stdout: "", stderr: `bash: kill: (${n}) - No such process
`, exitCode: 1 };
      if (e.processes[p].user === "root") return { stdout: "", stderr: `bash: kill: (${l}) - Operation not permitted
`, exitCode: 1 };
      e.processes.splice(p, 1), e.onProcessKilled?.(l);
    }
    return { stdout: "", stderr: "", exitCode: 0 };
  }), m = E("tldr", async (r) => {
    const b = r[0];
    if (!b) return { stdout: `Available quick references: ${Object.keys(ie).join(", ")}
Usage: tldr <command>
`, stderr: "", exitCode: 0 };
    const n = ie[b];
    return n ? { stdout: `${n}
`, stderr: "", exitCode: 0 } : { stdout: "", stderr: `No tldr entry for "${b}". Try "${b} --help" or one of: ${Object.keys(ie).join(", ")}
`, exitCode: 1 };
  }), u = E("__hpc_vec_bench", async (r, b) => {
    let n = "12.8", l = 1024;
    for (let y = 0; y < r.length; y++) {
      const I = r[y];
      if (I === "--cuda-release" && r[y + 1]) n = r[++y];
      else if ((I === "--n" || I === "-n") && r[y + 1]) l = Number.parseInt(r[++y], 10);
      else if (I.startsWith("--n=")) l = Number.parseInt(I.slice(4), 10);
      else if (I === "--help" || I === "-h") return { stdout: ["vec_bench — Simulated CUDA triad vector-bandwidth benchmark", "Usage: vec_bench --n <elements>", 'Output: CSV line "n,host,gpu,cuda,bandwidth_gbps"', "Requires an allocated GPU node (sbatch / srun with --gpus-per-node >= 1).", ""].join(`
`), stderr: "", exitCode: 0 };
    }
    const p = b.env.get("HOSTNAME") || a.loginHost, $ = se(a, p);
    if ($.role === "login" || !$.gpu) return { stdout: "", stderr: `vec_bench: FATAL: cannot initialize CUDA device on ${p} (${$.role} node has no GPUs). Submit via sbatch to gpu-a30!
`, exitCode: 2 };
    if (!(b.env.get("CUDA_VISIBLE_DEVICES") ?? "").trim()) return { stdout: "", stderr: `vec_bench: FATAL: CUDA_VISIBLE_DEVICES is unset on ${p}. Did you request --gpus-per-node=1 in #SBATCH?
`, exitCode: 3 };
    if (!Number.isFinite(l) || l <= 0) return { stdout: "", stderr: `vec_bench: invalid --n value (expected positive integer).
`, exitCode: 1 };
    const C = $.gpu.model.includes("4090") ? 915 : 842, w = l / (l + 2048), x = (C * (0.22 + 0.78 * w)).toFixed(1), M = $.gpu.model.replace(/\s+/g, "_");
    return { stdout: `${l},${p},${M},cuda-${n},${x}
`, stderr: "", exitCode: 0 };
  }), i = (r, b) => E(r, async (n, l) => {
    if (n.includes("--help") || n.includes("-h")) return { stdout: `${ie[b]}
`, stderr: "", exitCode: 0 };
    const p = n.find((C) => !C.startsWith("-") && !C.startsWith("+"));
    if (!p) return { stdout: "", stderr: `${r}: missing file operand (example: ${r} job.sh)
`, exitCode: 1 };
    if (!e.onOpenEditor) return { stdout: "", stderr: `${r}: interactive terminal editor requires an attached UI session.
`, exitCode: 1 };
    const $ = await e.onOpenEditor(b, p, l.cwd);
    return $.ok ? { stdout: "", stderr: "", exitCode: 0 } : { stdout: "", stderr: `${r}: ${$.message}
`, exitCode: 1 };
  }), c = i("nano", "nano"), v = i("vim", "vim"), g = i("vi", "vim"), d = E("ssh", async (r, b) => {
    const n = r.filter(($) => !$.startsWith("-"))[0];
    if (!n || r.includes("--help")) return { stdout: `Usage: ssh [user@]<hostname>
Compute nodes only accept SSH when you hold an active Slurm allocation (pam_slurm_adopt).
`, stderr: "", exitCode: n ? 0 : 255 };
    const l = n.includes("@") ? n.split("@").at(-1) : n;
    if (!e.onAttachSshNode) return { stdout: "", stderr: `ssh: Could not resolve hostname ${l}
`, exitCode: 255 };
    const p = await e.onAttachSshNode(l, b.cwd, b.env);
    return p.ok ? { stdout: p.message ? `${p.message}
` : "", stderr: "", exitCode: 0 } : { stdout: "", stderr: `${p.message}
`, exitCode: p.exitCode ?? 255 };
  });
  return [s, o, t, f, h, S, m, u, c, v, g, d];
}
const Re = "source /etc/profile.d/lmod.sh; (exit ${__HPC_PREV_EXIT:-0})", Te = 18e4;
function Se(a) {
  return `'${a.replace(/'/g, "'\\''")}'`;
}
const je = { "/home/cadet/README.txt": ["HPC4 Cluster Playground (Simulated · Offline)", "=============================================", "", "You are on login01. Try exploring the simulated cluster:", "  sinfo                                  # View partitions (gpu-a30, gpu-4090d, cpu)", "  lscpu                                  # Check sockets, NUMA nodes, and L1d/L2/L3 caches", "  module avail                           # Inspect pre-installed Spack modules", "  sbatch examples/gpu_probe.sbatch       # Submit a batch job to gpu-a30", "  srun -p gpu-a30 -G 1 --pty /bin/bash   # Open an interactive shell on gpu01!", "  vim examples/gpu_probe.sbatch          # Edit any file with vim or nano", ""].join(`
`), "/home/cadet/examples/gpu_probe.sbatch": ["#!/bin/bash", "#SBATCH --job-name=gpu-probe", "#SBATCH --partition=gpu-a30", "#SBATCH --gpus-per-node=1", "#SBATCH --cpus-per-task=4", "#SBATCH --output=/scratch/cadet/probe-%j.out", "", "module load cuda/12.8", 'echo "Running on $(hostname) with GPUs: $CUDA_VISIBLE_DEVICES"', "nvidia-smi -L", "vec_bench --n 4096", ""].join(`
`) }, Fe = ["module", "ml", "sinfo", "sbatch", "squeue", "sacct", "scancel", "scontrol", "srun", "ssh", "nano", "vim", "vi", "nvidia-smi", "numactl", "perf", "stream", "stencil", "lscpu", "free", "hostname", "tldr", "ls", "cd", "pwd", "cat", "head", "tail", "grep", "awk", "sed", "sort", "uniq", "wc", "cut", "column", "diff", "mkdir", "cp", "mv", "rm", "chmod", "touch", "find", "which", "env", "export", "source", "bash", "ps", "kill", "exit", "clear"];
class Ue {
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
      const o = {};
      for (const [t, f] of Object.entries(s)) t.startsWith(`${this.profile.homeDir}/`) && typeof f == "string" && (o[t] = f);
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
        const f = await this.fs.readFile(t.path);
        if (o += f.length, o > Te) break;
        s[t.path] = f;
      }
      localStorage.setItem(`${this.storagePrefix}:playground-files`, JSON.stringify(s));
    } catch {
    }
  }
  async writeSeedMap(e) {
    for (const [s, o] of Object.entries(e)) {
      const t = s.lastIndexOf("/");
      t > 0 && await this.fs.mkdir(s.slice(0, t), { recursive: !0 });
      const f = typeof o == "string" ? o : o.content;
      await this.fs.writeFile(s, f), typeof o == "object" && o.mode !== void 0 && await this.fs.chmod(s, o.mode);
    }
  }
  async initialize(e) {
    const { Bash: s, InMemoryFs: o } = await import("./bash-runtime.js");
    if (this.slurm?.reset(), this.activeEditorState = null, this.fs = new o(), this.processes = (this.profile.initialProcesses ?? []).map((r) => ({ ...r })), await this.fs.mkdir(this.profile.homeDir, { recursive: !0 }), await this.fs.mkdir(this.profile.scratchDir, { recursive: !0 }), await this.fs.mkdir("/tmp", { recursive: !0 }), await Pe(this.fs, this.profile), await this.fs.writeFile(`${this.profile.homeDir}/.bashrc`, ["# ~/.bashrc — sourced for interactive login shells on login01", "export EDITOR=nano", `export SCRATCH=${this.profile.scratchDir}`, ""].join(`
`)), this.mission) {
      await this.writeSeedMap(this.mission.seedFiles), await this.writeSeedMap(this.extraSeedFiles);
      const r = this.mission.editableFile.path, b = r.slice(0, r.lastIndexOf("/"));
      b && await this.fs.mkdir(b, { recursive: !0 });
      const n = e ? this.readDraftStorage() : null;
      await this.fs.writeFile(r, n ?? this.mission.editableFile.initialContent);
    } else if (await this.writeSeedMap(je), await this.writeSeedMap(this.extraSeedFiles), e) {
      const r = this.readPlaygroundStorage();
      r && await this.writeSeedMap(r);
    }
    let t = null;
    const f = /* @__PURE__ */ new Set();
    this.slurm = new _e({ profile: this.profile, fs: this.fs, pendingDelayMs: this.slurmDelaysMs.pending, runDelayMs: this.slurmDelaysMs.run, executeOnCompute: async ({ scriptBody: r, scriptArgs: b, cwd: n, env: l }) => {
      const p = `source /etc/profile.d/lmod.sh
${b.length ? `set -- ${b.map(Se).join(" ")}` : "set --"}
${r}`;
      return this.bash.exec(p, { cwd: n, env: l, replaceEnv: !0, rawScript: !0 });
    }, onEnterInteractiveShell: ({ job: r, cwd: b, env: n }) => {
      t = { cwd: b, env: n, lastExitCode: 0, jobId: r.id, origin: "srun", partition: r.partition, gpusPerNode: r.gpusPerNode };
    }, onCancelInteractiveJob: (r) => {
      f.add(r), this.frames.some((b) => b.jobId === r) && (this.frames = this.frames.filter((b, n) => n === 0 || b.jobId !== r));
    }, onStateChange: () => {
      this.notify();
    } });
    const h = ye(this.profile), S = Le(this.profile, { processes: this.processes, onOpenEditor: async (r, b, n) => {
      if (!this.interactiveEditors) return { ok: !1, message: "interactive editors are disabled in this session" };
      const l = b.replace(/^~(?=\/|$)/, this.profile.homeDir), p = this.fs.resolvePath(n, l), $ = p.lastIndexOf("/"), C = $ <= 0 ? "/" : p.slice(0, $);
      if (!await this.fs.exists(C)) return { ok: !1, message: `cannot open "${b}": parent directory "${C}" does not exist` };
      if (await this.fs.exists(p)) {
        if ((await this.fs.stat(p)).isDirectory) return { ok: !1, message: `"${b}" is a directory` };
        const w = await this.fs.readFile(p);
        this.activeEditorState = { kind: r, path: p, displayPath: this.formatDisplayPath(p), initialContent: w, isNewFile: !1 };
      } else this.activeEditorState = { kind: r, path: p, displayPath: this.formatDisplayPath(p), initialContent: "", isNewFile: !0 };
      return { ok: !0 };
    }, onAttachSshNode: async (r, b, n) => {
      const l = this.profile.nodes.find((x) => x.name === r);
      if (!l) return { ok: !1, exitCode: 255, message: `ssh: Could not resolve hostname ${r}: Name or service not known` };
      const p = n.get("HOSTNAME") || this.profile.loginHost;
      if (r === p) return { ok: !0, message: `Already connected to ${r}.` };
      if (l.role === "login") {
        const x = { HOME: this.profile.homeDir, USER: this.profile.user, LOGNAME: this.profile.user, SHELL: "/bin/bash", TERM: "xterm-256color", HOSTNAME: l.name, SCRATCH: this.profile.scratchDir, PATH: H, PWD: b };
        return t = { cwd: b, env: x, lastExitCode: 0, origin: "ssh" }, { ok: !0, message: `Connected to ${l.name}. Type "exit" to return.` };
      }
      const $ = this.slurm.jobs.find((x) => x.state === "R" && J(x.nodelist).includes(r));
      if (!$) return { ok: !1, exitCode: 255, message: [`Access denied by pam_slurm_adopt: user ${this.profile.user} has no active jobs on node ${r}.`, `Hint: Allocate resources first with "srun --partition=${l.partition ?? "gpu-a30"} --gpus-per-node=${l.gpu ? 1 : 0} --pty /bin/bash" or "sbatch".`].join(`
`) };
      const C = this.slurm.getJobVisibleGpus($.id, r), w = { HOME: this.profile.homeDir, USER: this.profile.user, LOGNAME: this.profile.user, SHELL: "/bin/bash", TERM: "xterm-256color", HOSTNAME: r, SCRATCH: this.profile.scratchDir, PATH: H, PWD: b, SLURM_JOB_ID: String($.id), SLURM_JOBID: String($.id), SLURM_JOB_PARTITION: $.partition, SLURM_JOB_NODELIST: r, SLURM_GPUS_ON_NODE: String($.gpusPerNode), CUDA_VISIBLE_DEVICES: C };
      return t = { cwd: b, env: w, lastExitCode: 0, jobId: $.id, origin: "ssh", partition: $.partition, gpusPerNode: $.gpusPerNode }, { ok: !0, message: `Attached to ${r} via Slurm job ${$.id} (pam_slurm_adopt). Type "exit" to detach.` };
    } }), m = this.slurm.createCommands(), u = Ee(this.profile, { fs: this.fs, benchmarkRuns: this.benchmarkRuns, execSubcommand: async (r, b, n) => {
      const l = r.map(Se).join(" "), p = await this.bash.exec(`source /etc/profile.d/lmod.sh
${l}`, { cwd: b, env: n, replaceEnv: !0, rawScript: !0 });
      return { stdout: p.stdout, stderr: p.stderr, exitCode: p.exitCode };
    }, onBenchmarkRecorded: () => {
      this.notify();
    } }), i = this.explicitInitialCwd ?? this.mission?.initialCwd ?? this.profile.homeDir;
    await this.fs.mkdir(i, { recursive: !0 });
    const c = { HOME: this.profile.homeDir, USER: this.profile.user, LOGNAME: this.profile.user, SHELL: "/bin/bash", TERM: "xterm-256color", HOSTNAME: this.profile.loginHost, SCRATCH: this.profile.scratchDir, PATH: H, PWD: i };
    this.frames = [{ cwd: i, env: c, lastExitCode: 0, origin: "login" }];
    let v = !1;
    this.markTurnStart = () => {
      v = !1;
    }, this.didTurnSurvive = () => v;
    const g = E("__hpc_turn_done", async (r) => {
      v = !0;
      const b = Number.parseInt(r[0] ?? "0", 10);
      return { stdout: "", stderr: "", exitCode: Number.isFinite(b) ? b : 0 };
    });
    this.consumeFrameTransitions = () => {
      const r = t;
      t = null;
      const b = [...f];
      return f.clear(), { pushed: r, cancelled: b };
    };
    const d = this.customCommands.map((r) => E(r.name, (b, n) => r.execute(b, { cwd: n.cwd, env: n.env, stdin: String(n.stdin) })));
    this.bash = new s({ fs: this.fs, cwd: i, env: c, customCommands: [h, ...S, ...m, ...u, g, ...d] });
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
    return Z(this.topFrame.env);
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
    const o = s.replace(/^~(?=\/|$)/, this.profile.homeDir), t = this.fs.resolvePath(this.cwd, o), f = await this.fs.exists(t), h = f ? await this.fs.readFile(t) : "", S = { kind: e, path: t, displayPath: this.formatDisplayPath(t), initialContent: h, isNewFile: !f };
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
    const o = this.topFrame, t = o.env.HOSTNAME || this.profile.loginHost, f = o.cwd, h = /^(?:exit|logout)(?:\s+(\d+))?$/.exec(s);
    if (h) {
      const l = h[1] ? Number.parseInt(h[1], 10) : 0, p = await this.exitInteractiveShell(l);
      return this.commandLog.push({ command: s, host: t, cwd: f, exitCode: p.exitCode }), p;
    }
    const S = this.activeEditorState;
    this.markTurnStart();
    const m = { ...o.env, PWD: o.cwd, __HPC_PREV_EXIT: String(o.lastExitCode), BASH_HISTORY: JSON.stringify(this.history) }, u = `${Re}
${e}
__hpc_turn_done "$?"`, i = await this.bash.exec(u, { cwd: o.cwd, env: m, replaceEnv: !0, rawScript: !0 }), c = {};
    for (const [l, p] of Object.entries(i.env)) l === "?" || l === "__HPC_PREV_EXIT" || l === "BASH_HISTORY" || (c[l] = p);
    c.HOSTNAME || (c.HOSTNAME = t), c.HOME || (c.HOME = this.profile.homeDir), c.USER || (c.USER = this.profile.user), c.PATH || (c.PATH = H), o.cwd = c.PWD || o.cwd, o.env = c, o.lastExitCode = i.exitCode;
    const { pushed: v, cancelled: g } = this.consumeFrameTransitions();
    v && this.frames.push(v);
    let d = i.stdout, r = "";
    o.jobId !== void 0 && g.includes(o.jobId) && (r = `srun: Job step aborted: allocation ${o.jobId} cancelled.
`);
    const b = /^bash: (?:syntax error:|line \d+:|execution limit|security violation)/m.test(i.stderr) || i.exitCode === 124 || i.exitCode === 126;
    if (!this.didTurnSurvive() && !b && !v) if (this.frames.length > 1) {
      const l = await this.exitInteractiveShell(i.exitCode);
      d = `${d}${l.stdout}`;
    } else r = `${r}logout: primary ${this.profile.loginHost} session stays open (use Reset to start fresh).
`;
    if (this.commandLog.push({ command: s, host: t, cwd: f, exitCode: i.exitCode }), this.mission) {
      const l = await this.readFile(this.mission.editableFile.path);
      l !== null && this.writeDraftStorage(l);
    } else await this.persistPlaygroundStorage();
    const n = this.activeEditorState && this.activeEditorState !== S ? this.activeEditorState : void 0;
    return this.notify(), { command: e, stdout: d, stderr: `${i.stderr}${r}`, exitCode: i.exitCode, cwd: this.cwd, host: this.host, env: { ...this.env }, openedEditor: n };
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
    const o = this.fs.resolvePath(this.cwd, e), t = o.lastIndexOf("/");
    t > 0 && await this.fs.mkdir(o.slice(0, t), { recursive: !0 }), await this.fs.writeFile(o, s), this.mission && o === this.mission.editableFile.path ? this.writeDraftStorage(s) : this.mission || await this.persistPlaygroundStorage(), this.notify();
  }
  async listTree(e, s = 48) {
    await this.ready();
    const o = this.fs.resolvePath(this.cwd, e), t = [], f = async (h) => {
      if (t.length >= s) return;
      let S;
      try {
        S = [...await this.fs.readdir(h)].sort();
      } catch {
        return;
      }
      for (const m of S) {
        if (t.length >= s) return;
        if (m.startsWith(".")) continue;
        const u = h === "/" ? `/${m}` : `${h}/${m}`;
        try {
          const i = await this.fs.stat(u);
          i.isDirectory ? (t.push({ path: u, kind: "dir" }), await f(u)) : t.push({ path: u, kind: "file", sizeBytes: i.size });
        } catch {
        }
      }
    };
    return await f(o), t;
  }
  async complete(e, s = e.length) {
    await this.ready();
    const o = e.slice(0, s).split(/\s+/), t = o.at(-1) ?? "";
    if (o.length <= 1 && !t.includes("/")) return Fe.filter((d) => d.startsWith(t)).sort();
    const f = o[0], h = o[1], S = ["avail", "list", "load", "unload", "swap", "purge", "show", "spider"], m = ["load", "add", "show", "display", "unload", "rm", "del", "swap", "switch", "avail", "av", "spider"], u = ["list", "purge", "reset", "help", "-h", "--help"];
    if (f === "module" && o.length === 2) return S.filter((d) => d.startsWith(t));
    if (f === "module" && m.includes(h ?? "")) return this.profile.modules.map((d) => d.id).filter((d) => d.startsWith(t));
    if (f === "ml" && o.length === 2) return t.startsWith("-") ? this.profile.modules.map((d) => `-${d.id}`).filter((d) => d.startsWith(t)) : [...S, ...this.profile.modules.map((d) => d.id)].filter((d) => d.startsWith(t));
    if (f === "ml" && o.length >= 3) return u.includes(h ?? "") ? [] : t.startsWith("-") && !m.includes(h ?? "") ? this.profile.modules.map((d) => `-${d.id}`).filter((d) => d.startsWith(t)) : this.profile.modules.map((d) => d.id).filter((d) => d.startsWith(t));
    if (f === "ssh" && o.length === 2) return this.profile.nodes.map((d) => d.name).filter((d) => d.startsWith(t));
    if (f === "perf" && o.length === 2) return ["stat", "list"].filter((d) => d.startsWith(t));
    if (f === "numactl" && t.startsWith("-")) return ["--hardware", "--show", "--cpunodebind=0", "--cpunodebind=1", "--membind=0", "--membind=1", "--interleave=all"].filter((d) => d.startsWith(t));
    if (o.at(-2) === "-p" || o.at(-2) === "--partition") return this.profile.partitions.map((d) => d.name).filter((d) => d.startsWith(t));
    const i = t.lastIndexOf("/"), c = i >= 0 ? t.slice(0, i + 1) : "", v = i >= 0 ? t.slice(i + 1) : t, g = c ? this.fs.resolvePath(this.cwd, c.replace(/^~(?=\/|$)/, this.profile.homeDir)) : this.cwd;
    try {
      const d = await this.fs.readdir(g), r = [];
      for (const b of d.sort()) {
        if (!v && b.startsWith(".") || !b.startsWith(v)) continue;
        const n = g === "/" ? `/${b}` : `${g}/${b}`, l = await this.fs.stat(n);
        r.push(`${c}${b}${l.isDirectory ? "/" : ""}`);
      }
      return r;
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
    const e = await this.listTree(this.profile.homeDir, 24), s = await this.listTree(this.profile.scratchDir, 24), o = this.loadedModules, t = (this.env.PATH || H).split(":").filter(Boolean), f = this.frames.map((u) => {
      const i = u.env.HOSTNAME || this.profile.loginHost;
      return u.jobId ? `${i} (job ${u.jobId})` : i;
    }).join(" -> "), h = { kind: "table", id: "slurm-queue", title: "Slurm Jobs", subtitle: "Live sbatch & srun allocations (PD -> R -> CD / F)", columns: ["JobID", "Name", "Part", "Node", "GPUs", "State", "Exit"], rows: [...this.jobs].reverse().map((u) => ({ cells: [String(u.id), u.name, u.partition, u.nodelist, String(u.gpusPerNode * u.nodes), u.state, `${u.exitCode}:0`], tone: u.state === "CD" ? "good" : u.state === "F" || u.state === "CA" ? "bad" : "warn" })), emptyText: 'No Slurm jobs yet. Try "sbatch" or "srun -p gpu-a30 -G 1 --pty /bin/bash".' }, S = { kind: "fields", id: "shell-env", title: "Shell & Lmod State", subtitle: this.frames.length > 1 ? `Interactive compute allocation on ${this.host} (type "exit" to return to ${this.profile.loginHost})` : `Active shell on ${this.host} (sbatch jobs start a separate shell)`, fields: [{ key: "SESSION STACK", value: f, tone: this.frames.length > 1 ? "warn" : "neutral" }, { key: "HOST · CWD", value: `${this.host}:${this.cwd}`, tone: "neutral" }, { key: "LOADEDMODULES", value: o.length ? o.join(", ") : "(none loaded in active shell)", tone: o.length ? "good" : "neutral" }, { key: "CUDA_VISIBLE_DEVICES", value: this.env.CUDA_VISIBLE_DEVICES ? this.env.CUDA_VISIBLE_DEVICES : "(none on this shell)", tone: this.env.CUDA_VISIBLE_DEVICES ? "good" : "neutral" }, ...this.env.OMP_NUM_THREADS || this.env.OMP_PROC_BIND ? [{ key: "OPENMP AFFINITY", value: `OMP_NUM_THREADS=${this.env.OMP_NUM_THREADS ?? "auto"} · OMP_PROC_BIND=${this.env.OMP_PROC_BIND ?? "unset"}`, tone: this.env.OMP_PROC_BIND ? "good" : "warn" }] : [], { key: "PATH", value: t.join(":"), sub: `${t.length} search directories`, tone: "neutral" }] }, m = { kind: "tree", id: "shared-fs", title: "Shared Storage (/home & /scratch)", subtitle: "Click any file to preview, or edit via nano / vim", entries: [{ path: this.profile.homeDir, kind: "dir" }, ...e, { path: this.profile.scratchDir, kind: "dir" }, ...s] };
    if (this.benchmarkRuns.length > 0) {
      const u = this.benchmarkRuns.at(-1), i = this.profile.nodes.find((c) => c.name === u.host) ?? this.profile.nodes.find((c) => c.role === "compute") ?? this.profile.nodes[0];
      return [Ae(this.benchmarkRuns, i), h, S, m];
    }
    return [h, S, m];
  }
}
export {
  H as B,
  Ue as S,
  Ce as h,
  Z as p
};
