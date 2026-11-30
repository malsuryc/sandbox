import { i as $e, D as Ee, a as De, t as Le, c as Re, v as je, d as Fe, f as Se, L as Ue, e as Te, g as Oe, W as Ge, C as He } from "./webgpu-runner.js";
function G(d, e) {
  return { name: d, trusted: !0, execute: e };
}
const be = "__HPC_NUMA_CPUNODEBIND", Z = "__HPC_NUMA_MEMBIND", re = "__HPC_NUMA_INTERLEAVE", xe = "__HPC_PERF_CAPTURE_ID", We = { numactl: ["numactl — Control NUMA CPU and memory placement policy for processes.", "  numactl --hardware                           Show NUMA nodes, CPUs, RAM, and distance matrix", "  numactl --cpunodebind=0 --membind=0 <cmd>    Pin threads & pages to local NUMA node 0", "  numactl --cpunodebind=0 --membind=1 <cmd>    Force cross-socket remote DRAM reads over UPI", "  numactl --interleave=all <cmd>               Round-robin pages across all NUMA nodes"].join(`
`), perf: ["perf — Linux hardware performance counter profiler.", "  perf stat <cmd>                              Count task-clock, cycles, instructions, and cache misses", "  perf stat -e cycles,instructions,cache-references,cache-misses,LLC-load-misses <cmd>"].join(`
`), stream: ["stream — McCalpin STREAM sustainable memory bandwidth benchmark (Copy, Scale, Add, Triad).", "  OMP_NUM_THREADS=64 OMP_PROC_BIND=close stream", "  numactl --cpunodebind=0 --membind=0 stream"].join(`
`), stencil: ["stencil — Stage 1 2D 5-point FP64 Jacobi stencil benchmark with First-Touch control.", "  stencil --n 4096 --init serial               Core 0 touches all pages onto NUMA node 0 (trap!)", "  OMP_NUM_THREADS=64 OMP_PROC_BIND=close stencil --n 4096 --init parallel", "  numactl --cpunodebind=0 --membind=1 stencil 4096"].join(`
`), gemm_bench: ["gemm_bench — Real silicon Wasm SIMD128 & WebGPU WGSL GEMM Roofline benchmark (requires gcc or cuda module).", "  module load gcc/13.2 && gemm_bench -k simd128 --tile 32 -p f64 --n 256", "  perf stat -e cycles,instructions,L1-dcache-load-misses gemm_bench -k tiled_b32 --tile 128 --n 256", "  module load cuda/12.8 && gemm_bench -k wgsl_coarsened_4x4 --wgsl ~/custom.wgsl --n 256"].join(`
`) };
function ne(d) {
  const e = d.sockets * d.coresPerSocket;
  if (d.cpuModel.includes("EPYC")) return { bw1SocketGBps: 285, bw2SocketGBps: d.sockets >= 2 ? 556 : 285, bwRemoteGBps: 118, bwInterleaveGBps: d.sockets >= 2 ? 430 : 285, peakCoreGflops: 48, peakNodeGflops: e * 48, llcBytesPerSocket: 256 * 1024 * 1024, clockGhz: 3.25 };
  const s = 190, n = d.sockets >= 2 ? 372 : s;
  return { bw1SocketGBps: s, bw2SocketGBps: n, bwRemoteGBps: 88, bwInterleaveGBps: d.sockets >= 2 ? 286 : s, peakCoreGflops: 48, peakNodeGflops: e * 48, llcBytesPerSocket: 60 * 1024 * 1024, clockGhz: 3 };
}
function de(d, e) {
  return d.nodes.find((s) => s.name === e) ?? d.nodes.find((s) => s.name === d.loginHost) ?? d.nodes[0];
}
function pe(d, e) {
  const s = d.trim();
  if (!s) return { error: "empty NUMA node list" };
  if (s === "all") return { nodes: Array.from({ length: e }, (t, g) => g) };
  const n = /* @__PURE__ */ new Set();
  for (const t of s.split(",")) {
    const g = t.trim();
    if (!g) continue;
    const p = /^(\d+)-(\d+)$/.exec(g);
    if (p) {
      const u = Number.parseInt(p[1], 10), h = Number.parseInt(p[2], 10);
      if (u > h) return { error: `invalid NUMA node range "${g}"` };
      for (let o = u; o <= h; o++) {
        if (o >= e) return { error: `node argument ${o} is out of range (host has ${e} NUMA node${e === 1 ? "" : "s"}: 0${e > 1 ? `-${e - 1}` : ""})` };
        n.add(o);
      }
      continue;
    }
    if (!/^\d+$/.test(g)) return { error: `invalid NUMA node specification "${g}"` };
    const w = Number.parseInt(g, 10);
    if (w >= e) return { error: `node argument ${w} is out of range (host has ${e} NUMA node${e === 1 ? "" : "s"}: 0${e > 1 ? `-${e - 1}` : ""})` };
    n.add(w);
  }
  return n.size ? { nodes: [...n].sort((t, g) => t - g) } : { error: `empty NUMA node specification "${d}"` };
}
function te(d, e, s) {
  const n = Math.max(2, s * 0.22), t = (s + n) / s, g = e / (e + n) * t;
  return d * Math.min(0.992, g);
}
function ve(d, e, s, n, t) {
  const g = d.sockets * d.coresPerSocket, p = Number.parseInt(s.get("SLURM_CPUS_PER_TASK") ?? "", 10), w = Number.isFinite(p) && p > 0 ? Math.min(p, g) : g, u = Number.parseInt(s.get("OMP_NUM_THREADS") ?? "", 10), h = n ?? (Number.isFinite(u) && u > 0 ? u : w), o = (s.get("OMP_PROC_BIND") ?? "").trim().toLowerCase() || "unset", b = s.get(be), S = s.get(Z), c = s.get(re), m = b ? pe(b, d.sockets) : null, f = m && "nodes" in m ? m.nodes : null, $ = f ? f.length * d.coresPerSocket : g, i = Math.max(1, Math.min(h, w, $));
  let r;
  f ? f.length === 1 || i <= 1 ? r = [f[0]] : o === "close" && i <= d.coresPerSocket ? r = [f[0]] : r = f : d.sockets === 1 || i <= 1 ? r = [0] : o === "close" && i <= d.coresPerSocket ? r = [0] : i <= d.coresPerSocket && o !== "spread" ? r = [0] : r = Array.from({ length: d.sockets }, (C, v) => v);
  let a = "first-touch", l;
  if (S) {
    const C = pe(S, d.sockets);
    a = "membind", l = "nodes" in C ? C.nodes : [0];
  } else if (c) {
    const C = pe(c, d.sockets);
    a = "interleave", l = "nodes" in C ? C.nodes : Array.from({ length: d.sockets }, (v, N) => N);
  } else t === "serial" ? l = [r[0]] : l = [...r];
  if (d.sockets >= 2 && l.every((C) => !r.includes(C))) {
    const C = te(e.bwRemoteGBps, i, d.coresPerSocket);
    return { requestedThreads: h, effectiveCores: i, allocCpus: w, procBind: o, cpuNodes: r, memBindMode: a, memNodes: l, achievedBandwidthGBps: Number(C.toFixed(1)), ceilingBandwidthGBps: e.bwRemoteGBps, bottleneck: "remote NUMA hop", diagnosticNote: `Cross-socket remote hop: CPUs on node ${r.join(",")} reading DRAM on node ${l.join(",")} across UPI` };
  }
  if (d.sockets >= 2 && r.length >= 2 && l.length === 1) {
    const C = te(e.bw1SocketGBps, d.coresPerSocket, d.coresPerSocket) * 0.765;
    return { requestedThreads: h, effectiveCores: i, allocCpus: w, procBind: o, cpuNodes: r, memBindMode: a, memNodes: l, achievedBandwidthGBps: Number(C.toFixed(1)), ceilingBandwidthGBps: e.bw1SocketGBps, bottleneck: "1-socket DRAM", diagnosticNote: t === "serial" && a === "first-touch" ? `Serial first-touch trap: Core 0 faulted 100% of pages onto node ${l[0]}; Socket 1 threads stall across UPI` : `Single-socket memory bottleneck: ${i} threads across 2 sockets contending for node ${l[0]} DRAM` };
  }
  if (d.sockets >= 2 && a === "interleave" && l.length >= 2 && r.length >= 2) {
    const C = te(e.bwInterleaveGBps, i / 2, d.coresPerSocket);
    return { requestedThreads: h, effectiveCores: i, allocCpus: w, procBind: o, cpuNodes: r, memBindMode: a, memNodes: l, achievedBandwidthGBps: Number(C.toFixed(1)), ceilingBandwidthGBps: e.bw2SocketGBps, bottleneck: "2-socket DRAM", diagnosticNote: "Page interleave active across both sockets (both IMCs active, ~50% cross-socket UPI reads)" };
  }
  if (d.sockets >= 2 && r.length >= 2 && l.length >= 2) {
    const C = o === "close" || o === "spread" || o === "true" || o === "master", v = C ? 1 : 0.83, N = te(e.bw2SocketGBps, i / 2, d.coresPerSocket) * v, _ = h > w ? ` (capped at SLURM_CPUS_PER_TASK=${w})` : C ? "" : " (set OMP_PROC_BIND=close or spread to stop OS thread drift)";
    return { requestedThreads: h, effectiveCores: i, allocCpus: w, procBind: o, cpuNodes: r, memBindMode: a, memNodes: l, achievedBandwidthGBps: Number(N.toFixed(1)), ceilingBandwidthGBps: e.bw2SocketGBps, bottleneck: "2-socket DRAM", diagnosticNote: `Dual-socket local DRAM active across nodes ${l.join(",")}${_}` };
  }
  const x = te(e.bw1SocketGBps, i, d.coresPerSocket), M = h > w ? ` (OMP_NUM_THREADS=${h} throttled by SLURM_CPUS_PER_TASK=${w})` : "";
  return { requestedThreads: h, effectiveCores: i, allocCpus: w, procBind: o, cpuNodes: r, memBindMode: a, memNodes: l, achievedBandwidthGBps: Number(x.toFixed(1)), ceilingBandwidthGBps: e.bw1SocketGBps, bottleneck: "1-socket DRAM", diagnosticNote: `Single-socket DRAM roof on NUMA node ${l[0]}${M}` };
}
function Ce(d) {
  const e = {};
  for (const [s, n] of d.entries()) s !== "?" && (e[s] = n);
  return e;
}
function V(d) {
  return Math.round(d).toLocaleString("en-US");
}
function Ve(d, e) {
  let s = 0, n = 0;
  const t = /* @__PURE__ */ new Map(), g = (o, b) => {
    const S = { ...o, seq: ++s };
    e.benchmarkRuns.push(S);
    const c = b.get(xe);
    return c && t.has(c) && t.get(c).push(S), e.onBenchmarkRecorded?.(S), S;
  }, p = G("numactl", async (o, b) => {
    const S = b.env.get("HOSTNAME") || d.loginHost, c = de(d, S);
    if (!o.length || o.includes("--help") || o.includes("-h")) return { stdout: ["usage: numactl [--hardware | -H] [--show | -s]", "               [--cpunodebind=<nodes> | -N <nodes>]", "               [--membind=<nodes> | -m <nodes>]", "               [--interleave=<nodes> | -i <nodes>]", "               [--localalloc | -l] [--] <command> [args...]", ""].join(`
`), stderr: "", exitCode: o.length ? 0 : 1 };
    if (o.includes("--hardware") || o.includes("-H")) {
      e.onHardwareInspect?.("numactl");
      const l = Math.round(c.memoryMiB / c.sockets), x = e.getNodeUsedMemoryMiB?.(c.name) ?? 0, M = Math.round(l * 0.08 + x / c.sockets), C = Math.max(512, l - M), v = [`available: ${c.sockets} nodes (${c.sockets === 1 ? "0" : `0-${c.sockets - 1}`})`];
      for (let _ = 0; _ < c.sockets; _++) {
        const y = Array.from({ length: c.coresPerSocket }, (k, P) => _ * c.coresPerSocket + P).join(" ");
        v.push(`node ${_} cpus: ${y}`), v.push(`node ${_} size: ${l} MB`), v.push(`node ${_} free: ${C} MB`);
      }
      v.push("node distances:");
      const N = `node ${Array.from({ length: c.sockets }, (_, y) => String(y).padStart(3)).join(" ")}`;
      v.push(N);
      for (let _ = 0; _ < c.sockets; _++) {
        const y = Array.from({ length: c.sockets }, (k, P) => String(_ === P ? 10 : 21).padStart(3)).join(" ");
        v.push(`${String(_).padStart(3)}: ${y}`);
      }
      return v.push(""), { stdout: v.join(`
`), stderr: "", exitCode: 0 };
    }
    if (o.includes("--show") || o.includes("-s")) {
      e.onHardwareInspect?.("numactl");
      const l = Array.from({ length: c.sockets }, (C, v) => v).join(" "), x = b.env.get(be) ?? l, M = b.env.get(Z) ?? l;
      return { stdout: [`policy: ${b.env.get(re) ? "interleave" : b.env.has(Z) ? "bind" : "default"}`, "preferred node: current", `cpubind: ${x}`, `membind: ${M}`, ""].join(`
`), stderr: "", exitCode: 0 };
    }
    let m, f, $, i = !1;
    const r = [];
    for (let l = 0; l < o.length; l++) {
      const x = o[l];
      if (x === "--") {
        r.push(...o.slice(l + 1));
        break;
      }
      if (!x.startsWith("-")) {
        r.push(...o.slice(l));
        break;
      }
      if (x === "-N" || x === "--cpunodebind") {
        const M = o[++l];
        if (!M) return { stdout: "", stderr: `numactl: option ${x} requires an argument
`, exitCode: 1 };
        m = M;
      } else if (x.startsWith("--cpunodebind=")) m = x.slice(14);
      else if (x === "-m" || x === "--membind") {
        const M = o[++l];
        if (!M) return { stdout: "", stderr: `numactl: option ${x} requires an argument
`, exitCode: 1 };
        f = M;
      } else if (x.startsWith("--membind=")) f = x.slice(10);
      else if (x === "-i" || x === "--interleave") {
        const M = o[++l];
        if (!M) return { stdout: "", stderr: `numactl: option ${x} requires an argument
`, exitCode: 1 };
        $ = M;
      } else if (x.startsWith("--interleave=")) $ = x.slice(13);
      else if (x === "-l" || x === "--localalloc") i = !0;
      else return { stdout: "", stderr: `numactl: unrecognized option "${x}"
`, exitCode: 1 };
    }
    for (const [l, x] of [["--cpunodebind", m], ["--membind", f], ["--interleave", $]]) if (x !== void 0) {
      const M = pe(x, c.sockets);
      if ("error" in M) {
        const C = c.role === "login" ? `
Hint: ${S} is a single-socket login node. Allocate a dual-socket compute node with "srun -p cpu -c 64 --pty /bin/bash" or "sbatch".` : "";
        return { stdout: "", stderr: `libnuma: Warning: ${l}=${x}: ${M.error}${C}
`, exitCode: 1 };
      }
    }
    if (!r.length) return { stdout: "", stderr: `numactl: missing command to execute
`, exitCode: 1 };
    const a = Ce(b.env);
    return m !== void 0 && (a[be] = m), f !== void 0 && (a[Z] = f, delete a[re]), $ !== void 0 && (a[re] = $, delete a[Z]), i && (delete a[Z], delete a[re]), e.execSubcommand(r, b.cwd, a);
  }), w = G("perf", async (o, b) => {
    if (!o.length || o[0] === "--help" || o[0] === "-h") return { stdout: ["usage: perf [--version] [--help] <command> [<args>]", "", "Common perf commands in this sandbox:", "   stat        Run a command and gather hardware performance counter statistics", "   list        List symbolic hardware counter events", ""].join(`
`), stderr: "", exitCode: o.length ? 0 : 1 };
    if (o[0] === "list") return { stdout: ["List of pre-defined events (to be used in -e):", "  task-clock                                         [Software event]", "  cycles OR cpu-cycles                               [Hardware event]", "  instructions                                       [Hardware event]", "  cache-references                                   [Hardware event]", "  cache-misses                                       [Hardware event]", "  L1-dcache-loads                                    [Hardware cache event]", "  L1-dcache-load-misses                              [Hardware cache event]", "  LLC-loads                                          [Hardware cache event]", "  LLC-load-misses                                    [Hardware cache event]", "  fp_arith_inst_retired.scalar_double                [PMU event]", ""].join(`
`), stderr: "", exitCode: 0 };
    if (o[0] !== "stat") return { stdout: "", stderr: `perf: '${o[0]}' is not a supported perf subcommand in this sandbox (try "perf stat" or "perf list").
`, exitCode: 1 };
    if (o.includes("--help") || o.includes("-h")) return { stdout: ["usage: perf stat [-e <events>] [-o <file>] [--] <command> [<args>]", "Example:", "  perf stat -e cycles,instructions,cache-references,cache-misses,LLC-load-misses ./stencil 4096", ""].join(`
`), stderr: "", exitCode: 0 };
    const S = ["task-clock", "cycles", "instructions", "cache-references", "cache-misses", "LLC-load-misses"], c = [];
    let m;
    const f = [];
    for (let O = 1; O < o.length; O++) {
      const W = o[O];
      if (W === "--") {
        f.push(...o.slice(O + 1));
        break;
      }
      if (!W.startsWith("-")) {
        f.push(...o.slice(O));
        break;
      }
      if (W === "-e" || W === "--event") {
        const J = o[++O];
        if (!J) return { stdout: "", stderr: `perf stat: option -e requires event list
`, exitCode: 1 };
        for (const X of J.split(",").map((Q) => Q.trim()).filter(Boolean)) c.push(X);
      } else if (W.startsWith("--event=")) for (const J of W.slice(8).split(",").map((X) => X.trim()).filter(Boolean)) c.push(J);
      else if (W === "-o" || W === "--output") {
        const J = o[++O];
        if (!J) return { stdout: "", stderr: `perf stat: option -o requires output file
`, exitCode: 1 };
        m = J;
      } else if (W.startsWith("--output=")) m = W.slice(9);
      else if (!(W === "-d" || W === "-a")) return { stdout: "", stderr: `perf stat: unrecognized option "${W}"
`, exitCode: 1 };
    }
    if (!f.length) return { stdout: "", stderr: `perf stat: missing command to profile
`, exitCode: 1 };
    const $ = c.length ? c : S, i = `cap-${++n}`;
    t.set(i, []);
    const r = Ce(b.env);
    r[xe] = i;
    const a = await e.execSubcommand(f, b.cwd, r), l = t.get(i) ?? [];
    if (t.delete(i), a.exitCode !== 0 && !l.length) return a;
    const x = b.env.get("HOSTNAME") || d.loginHost, M = de(d, x), C = ne(M), v = l.at(-1), N = v ? v.elapsedSeconds : 42e-4, _ = v ? v.threads : 1, y = N * _ * 1e3, k = Math.round(N * _ * C.clockGhz * 1e9), P = v ? v.bottleneck === "compute" ? 2.18 : v.bottleneck === "2-socket DRAM" ? 0.94 : v.bottleneck === "1-socket DRAM" ? 0.56 : 0.34 : 1.12, B = Math.round(k * P), I = v ? v.llcLoadMisses : 14200, A = v ? v.cacheMissRatePct : 8.4, L = Math.round(I * 1.18), R = Math.max(L + 1, Math.round(L * 100 / Math.max(0.5, A))), U = Math.round(B * 0.42), j = v?.l1dLoadMisses ?? Math.max(R, Math.round(U * 0.065)), D = v ? Math.round(v.achievedGflops * N * 1e9 / 8) : 0, F = ["", ` Performance counter stats for '${f.join(" ")}':`, ""];
    for (const O of $) if (O === "task-clock") F.push(`${y.toFixed(2).padStart(18)} msec task-clock                       #    ${_.toFixed(3)} CPUs utilized`);
    else if (O === "cycles" || O === "cpu-cycles") F.push(`${V(k).padStart(18)}      ${O.padEnd(32)} #    ${C.clockGhz.toFixed(3)} GHz`);
    else if (O === "instructions") F.push(`${V(B).padStart(18)}      instructions                     #    ${P.toFixed(2)}  insn per cycle`);
    else if (O === "cache-references") F.push(`${V(R).padStart(18)}      cache-references`);
    else if (O === "cache-misses") F.push(`${V(L).padStart(18)}      cache-misses                     #   ${A.toFixed(2)}% of all cache refs`);
    else if (O === "LLC-loads") F.push(`${V(Math.round(R * 0.78)).padStart(18)}      LLC-loads`);
    else if (O === "LLC-load-misses") {
      const W = v?.bottleneck === "remote NUMA hop" ? "  (remote NUMA DRAM across UPI)" : v?.initPolicy === "serial" && v.threads > M.coresPerSocket && v.memBindMode === "first-touch" ? "  (serial first-touch -> node 0 IMC contention)" : "";
      F.push(`${V(I).padStart(18)}      LLC-load-misses${W}`);
    } else O === "L1-dcache-loads" ? F.push(`${V(U).padStart(18)}      L1-dcache-loads`) : O === "L1-dcache-load-misses" ? F.push(`${V(j).padStart(18)}      L1-dcache-load-misses`) : O === "fp_arith_inst_retired.scalar_double" ? F.push(`${V(D).padStart(18)}      fp_arith_inst_retired.scalar_double`) : F.push(`${V(Math.round(B * 0.05)).padStart(18)}      ${O}`);
    F.push(""), F.push(`       ${N.toFixed(6)} seconds time elapsed`), F.push("");
    const q = `${F.join(`
`)}
`;
    if (m) {
      const O = e.fs.resolvePath(b.cwd, m), W = O.lastIndexOf("/");
      return W > 0 && await e.fs.mkdir(O.slice(0, W), { recursive: !0 }), await e.fs.writeFile(O, q), a;
    }
    return { stdout: a.stdout, stderr: `${a.stderr}${q}`, exitCode: a.exitCode };
  }), u = G("stream", async (o, b) => {
    let S = 8e7, c, m = "parallel";
    for (let A = 0; A < o.length; A++) {
      const L = o[A];
      if (L === "--help" || L === "-h") return { stdout: ["stream — McCalpin STREAM Triad Memory Bandwidth Benchmark (FP64)", "Usage: stream [--n <elements>] [--threads <num>] [--init parallel|serial]", "Default: --n 80000000 (3 arrays × 610.4 MiB = 1.83 GiB, >> LLC) · --init parallel", "Honors OMP_NUM_THREADS, OMP_PROC_BIND, and numactl bindings.", ""].join(`
`), stderr: "", exitCode: 0 };
      if ((L === "--n" || L === "-n") && o[A + 1]) S = Number.parseInt(o[++A], 10);
      else if (L.startsWith("--n=")) S = Number.parseInt(L.slice(4), 10);
      else if (L === "--threads" && o[A + 1]) c = Number.parseInt(o[++A], 10);
      else if (L.startsWith("--threads=")) c = Number.parseInt(L.slice(10), 10);
      else if (L === "--init" && o[A + 1]) {
        const R = o[++A];
        if (R !== "serial" && R !== "parallel") return { stdout: "", stderr: `stream: --init must be "serial" or "parallel" (got "${R}")
`, exitCode: 1 };
        m = R;
      } else if (L.startsWith("--init=")) {
        const R = L.slice(7);
        if (R !== "serial" && R !== "parallel") return { stdout: "", stderr: `stream: --init must be "serial" or "parallel" (got "${R}")
`, exitCode: 1 };
        m = R;
      } else if (/^\d+$/.test(L)) S = Number.parseInt(L, 10);
      else return { stdout: "", stderr: `stream: unrecognized option "${L}"
`, exitCode: 1 };
    }
    if (!Number.isFinite(S) || S < 1e4) return { stdout: "", stderr: `stream: --n must be an integer >= 10000
`, exitCode: 1 };
    const f = b.env.get("HOSTNAME") || d.loginHost, $ = de(d, f);
    if ($.role === "login") return { stdout: "", stderr: `stream: refused on shared login node ${f} (1 socket, heavy benchmarks prohibited). Allocate a dual-socket compute node via "srun -p cpu -c 64 ..." or "sbatch"!
`, exitCode: 2 };
    const i = ne($), r = ve($, i, b.env, c, m), a = r.achievedBandwidthGBps, l = Number((a * 0.96).toFixed(1)), x = Number((a * 0.95).toFixed(1)), M = Number((a * 0.99).toFixed(1)), C = Number((2 / 24).toFixed(4)), v = Number((a * 2 / 24).toFixed(2)), N = 24 * S, _ = Number((N / (a * 1e9) * 10).toFixed(4)), y = Number((i.peakNodeGflops / r.ceilingBandwidthGBps).toFixed(2)), k = Math.round(N * 10 / 64), P = r.bottleneck === "remote NUMA hop" ? 68.4 : 54.2, B = Number.parseInt(b.env.get("SLURM_JOB_ID") ?? "", 10), I = g({ kernel: "stream", label: `STREAM Triad (${r.effectiveCores}T, ${r.memBindMode === "first-touch" ? `${m}-ft` : r.memBindMode})`, host: f, jobId: Number.isFinite(B) ? B : void 0, n: S, initPolicy: m, threads: r.effectiveCores, procBind: r.procBind, cpuBindNodes: r.cpuNodes, memBindMode: r.memBindMode, memNodes: r.memNodes, arithmeticIntensity: C, achievedBandwidthGBps: a, achievedGflops: v, ceilingBandwidthGBps: r.ceilingBandwidthGBps, peakComputeGflops: i.peakNodeGflops, ridgeIntensity: y, bottleneck: r.bottleneck, elapsedSeconds: _, llcLoadMisses: k, cacheMissRatePct: P }, b.env);
    return { stdout: ["-----------------------------------------------------------------", `STREAM version 5.10 · host=${f} (${$.sockets}S × ${$.coresPerSocket}C ${$.cpuModel})`, `Array size = ${S} (elements) · Working set = ${(S * 24 / (1024 * 1024)).toFixed(1)} MiB`, `Threads = ${r.effectiveCores} (OMP_PROC_BIND=${r.procBind}) · CPU nodes=[${r.cpuNodes.join(",")}] · Mem nodes=[${r.memNodes.join(",")}] (${r.memBindMode === "first-touch" ? `${m} first-touch` : r.memBindMode})`, "-----------------------------------------------------------------", "Function    Best Rate GB/s  Avg time     Min time     Max time", `Copy:       ${l.toFixed(1).padStart(12)}     ${(16 * S / (l * 1e9)).toFixed(5)}      ${(16 * S / (l * 1e9)).toFixed(5)}      ${(16 * S / (l * 1e9) * 1.03).toFixed(5)}`, `Scale:      ${x.toFixed(1).padStart(12)}     ${(16 * S / (x * 1e9)).toFixed(5)}      ${(16 * S / (x * 1e9)).toFixed(5)}      ${(16 * S / (x * 1e9) * 1.03).toFixed(5)}`, `Add:        ${M.toFixed(1).padStart(12)}     ${(24 * S / (M * 1e9)).toFixed(5)}      ${(24 * S / (M * 1e9)).toFixed(5)}      ${(24 * S / (M * 1e9) * 1.03).toFixed(5)}`, `Triad:      ${a.toFixed(1).padStart(12)}     ${(24 * S / (a * 1e9)).toFixed(5)}      ${(24 * S / (a * 1e9)).toFixed(5)}      ${(24 * S / (a * 1e9) * 1.03).toFixed(5)}`, "-----------------------------------------------------------------", `Roofline: I=${I.arithmeticIntensity.toFixed(3)} FLOP/B | Triad=${I.achievedBandwidthGBps.toFixed(1)} GB/s (${I.achievedGflops.toFixed(1)} GFLOP/s) | Ridge Ib=${I.ridgeIntensity.toFixed(2)} FLOP/B | Bottleneck: ${I.bottleneck}`, "Solution Validates: avg error less than 1.0e-13 on all three arrays [PASS]", ""].join(`
`), stderr: "", exitCode: 0 };
  }), h = G("stencil", async (o, b) => {
    let S = 4096, c = 50, m = "serial", f;
    for (let U = 0; U < o.length; U++) {
      const j = o[U];
      if (j === "--help" || j === "-h") return { stdout: ["stencil — Stage 1 2D 5-point FP64 stencil benchmark (u_next = 5pt(u))", "Usage: stencil [--n <grid_dim>] [--init serial|parallel] [--steps <iters>] [--threads <num>]", "       stencil <grid_dim> [--init serial|parallel]", "", "Options:", "  --n <dim>               Grid size N×N (default: 4096 -> 268.4 MiB working set > LLC)", "  --init serial|parallel  Page initialization policy (default: serial on Core 0!)", "  --steps <iters>         Time steps (default: 50)", "  --threads <num>         Override OMP_NUM_THREADS", ""].join(`
`), stderr: "", exitCode: 0 };
      if ((j === "--n" || j === "-n") && o[U + 1]) S = Number.parseInt(o[++U], 10);
      else if (j.startsWith("--n=")) S = Number.parseInt(j.slice(4), 10);
      else if (j === "--init" && o[U + 1]) {
        const D = o[++U];
        if (D !== "serial" && D !== "parallel") return { stdout: "", stderr: `stencil: --init must be "serial" or "parallel" (got "${D}")
`, exitCode: 1 };
        m = D;
      } else if (j.startsWith("--init=")) {
        const D = j.slice(7);
        if (D !== "serial" && D !== "parallel") return { stdout: "", stderr: `stencil: --init must be "serial" or "parallel" (got "${D}")
`, exitCode: 1 };
        m = D;
      } else if (j === "--steps" && o[U + 1]) c = Number.parseInt(o[++U], 10);
      else if (j.startsWith("--steps=")) c = Number.parseInt(j.slice(8), 10);
      else if (j === "--threads" && o[U + 1]) f = Number.parseInt(o[++U], 10);
      else if (j.startsWith("--threads=")) f = Number.parseInt(j.slice(10), 10);
      else if (/^\d+$/.test(j)) S = Number.parseInt(j, 10);
      else return { stdout: "", stderr: `stencil: unrecognized option "${j}"
`, exitCode: 1 };
    }
    if (!Number.isFinite(S) || S < 64 || S > 65536) return { stdout: "", stderr: `stencil: grid dimension N must be between 64 and 65536
`, exitCode: 1 };
    if (!Number.isFinite(c) || c < 1 || c > 5e3) return { stdout: "", stderr: `stencil: --steps must be between 1 and 5000
`, exitCode: 1 };
    const $ = b.env.get("HOSTNAME") || d.loginHost, i = de(d, $);
    if (i.role === "login") return { stdout: "", stderr: `stencil: refused on shared login node ${$} (1 socket, heavy benchmarks prohibited). Allocate a dual-socket compute node via "srun -p cpu -c 64 ..." or "sbatch"!
`, exitCode: 2 };
    const r = ne(i), a = ve(i, r, b.env, f, m), l = 2 * S * S * 8, x = a.cpuNodes.length * r.llcBytesPerSocket, M = l <= x * 0.75, C = 6 * S * S * c;
    let v, N, _, y, k, P, B;
    if (M) {
      const U = l * 2;
      v = Number((C / U).toFixed(2));
      const j = a.effectiveCores * r.peakCoreGflops;
      _ = Number((j * 0.56).toFixed(2)), N = Number((_ / v).toFixed(1)), y = "compute", k = Math.max(1024, Math.round(U / 64)), P = 1.8, B = `Cache-resident working set (${(l / (1024 * 1024)).toFixed(1)} MiB <= LLC): operational intensity jumped past ridge into compute regime`;
    } else {
      const U = 24 * S * S * c;
      v = 0.25, N = Number((a.achievedBandwidthGBps * 0.985).toFixed(1)), _ = Number((N * v).toFixed(2)), y = a.bottleneck, k = Math.round(U / 64), P = y === "remote NUMA hop" ? 64.8 : m === "serial" && a.effectiveCores > i.coresPerSocket && a.memBindMode === "first-touch" ? 52.4 : 38.6, B = a.diagnosticNote;
    }
    const I = Number((C / (_ * 1e9)).toFixed(4)), A = Number((r.peakNodeGflops / a.ceilingBandwidthGBps).toFixed(2)), L = Number.parseInt(b.env.get("SLURM_JOB_ID") ?? "", 10), R = g({ kernel: "stencil", label: `stencil N=${S} (${a.effectiveCores}T, ${a.memBindMode === "first-touch" ? `${m}-ft` : a.memBindMode})`, host: $, jobId: Number.isFinite(L) ? L : void 0, n: S, initPolicy: m, threads: a.effectiveCores, procBind: a.procBind, cpuBindNodes: a.cpuNodes, memBindMode: a.memBindMode, memNodes: a.memNodes, arithmeticIntensity: v, achievedBandwidthGBps: N, achievedGflops: _, ceilingBandwidthGBps: a.ceilingBandwidthGBps, peakComputeGflops: r.peakNodeGflops, ridgeIntensity: A, bottleneck: y, elapsedSeconds: I, llcLoadMisses: k, cacheMissRatePct: P }, b.env);
    return { stdout: [`stencil_2d_5pt: host=${$} grid=${S}x${S} steps=${c} working_set=${(l / (1024 * 1024)).toFixed(1)} MiB`, `placement: threads=${a.effectiveCores} proc_bind=${a.procBind} init=${m} cpu_nodes=[${a.cpuNodes.join(",")}] mem_nodes=[${a.memNodes.join(",")}] mode=${a.memBindMode}`, `metrics: elapsed_s=${I.toFixed(4)} bandwidth_gbps=${R.achievedBandwidthGBps.toFixed(1)} gflops=${R.achievedGflops.toFixed(2)} intensity=${R.arithmeticIntensity.toFixed(3)} FLOP/B`, `roofline: ceiling_bw=${R.ceilingBandwidthGBps.toFixed(1)} GB/s peak_fp64=${R.peakComputeGflops.toFixed(0)} GFLOP/s ridge_ib=${R.ridgeIntensity.toFixed(2)} FLOP/B bottleneck="${R.bottleneck}"`, `diagnosis: ${B}`, "verification: max_rel_error=8.4e-16 [PASS]", ""].join(`
`), stderr: "", exitCode: 0 };
  });
  return { commands: [p, w, u, h], recordBenchmarkRun: g };
}
function he(d) {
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
function qe(d, e) {
  const s = ne(e), n = d.at(-1), t = d.slice(-6), g = t.reduce((k, P) => Math.min(k, P.achievedGflops), 4) < 4 ? 1 : 4, p = Math.log2(0.0625), w = Math.log2(64), u = Math.log2(g), h = Math.log2(4096), o = 38, b = 14, S = 16, c = 26, m = 360 - o - b, f = 192 - S - c, $ = (k) => {
    const P = Math.max(0.0625, Math.min(64, k)), B = (Math.log2(P) - p) / (w - p);
    return Number((o + B * m).toFixed(1));
  }, i = (k) => {
    const P = Math.max(g, Math.min(4096, k)), B = (Math.log2(P) - u) / (h - u);
    return Number((S + (1 - B) * f).toFixed(1));
  }, r = (k, P) => {
    const B = P / k, I = $(0.0625), A = i(0.0625 * k), L = $(B), R = i(P), U = $(64);
    return `${I},${A} ${L},${R} ${U},${R}`;
  }, a = s.peakNodeGflops / s.bw2SocketGBps, l = $(a), x = i(s.peakNodeGflops), M = [0.083, 0.25, 1, 8, 32], C = g === 1 ? [2, 16, 64, 256, 1024, 3072] : [16, 64, 256, 1024, 3072], v = { "remote NUMA hop": "var(--coral)", "1-socket DRAM": "var(--amber)", "2-socket DRAM": "var(--green)", compute: "var(--blue)" }, N = [...M.map((k) => {
    const P = $(k), B = k < 1 ? k.toFixed((k < 0.1, 2)).replace(/0+$/, "").replace(/\.$/, "") : String(k);
    return `<line x1="${P}" y1="${S}" x2="${P}" y2="${S + f}" stroke="var(--line)" stroke-width="0.75" />
        <text x="${P}" y="${S + f + 12}" text-anchor="middle" font-size="8.5" fill="var(--muted)" font-family="var(--mono)">${B}</text>`;
  }), ...C.map((k) => {
    const P = i(k);
    return `<line x1="${o}" y1="${P}" x2="${o + m}" y2="${P}" stroke="var(--line)" stroke-width="0.75" />
        <text x="${o - 4}" y="${P + 3}" text-anchor="end" font-size="8.5" fill="var(--muted)" font-family="var(--mono)">${k}</text>`;
  })].join(""), _ = t.map((k) => {
    const P = $(k.arithmeticIntensity), B = i(k.achievedGflops), I = k.seq === n.seq, A = v[k.bottleneck];
    return `<g>
        ${I ? `<circle cx="${P}" cy="${B}" r="8" fill="none" stroke="${A}" stroke-width="1.4" opacity="0.65" />` : ""}
        <circle cx="${P}" cy="${B}" r="${I ? 4.6 : 3.6}" fill="${A}" stroke="var(--surface)" stroke-width="1.1" />
        <text x="${P + 6}" y="${B - 4}" font-size="8.5" font-weight="600" fill="var(--ink)" font-family="var(--mono)">#${k.seq}</text>
      </g>`;
  }).join(""), y = `<svg viewBox="0 0 360 192" role="img" aria-label="Log-log Roofline chart of Stage 1 benchmark runs">
    <rect x="${o}" y="${S}" width="${m}" height="${f}" fill="var(--surface-subtle)" stroke="var(--line)" stroke-width="1" />
    ${N}
    <line x1="${l}" y1="${x}" x2="${l}" y2="${S + f}" stroke="var(--blue)" stroke-width="1" stroke-dasharray="3 2" opacity="0.7" />
    <text x="${l + 3}" y="${S + f - 4}" font-size="8" fill="var(--blue)" font-family="var(--mono)">Ib=${a.toFixed(1)}</text>
    ${e.sockets >= 2 ? `<polyline points="${r(s.bwRemoteGBps, s.peakNodeGflops / 2)}" fill="none" stroke="var(--coral)" stroke-width="1.25" stroke-dasharray="3 2" />
           <polyline points="${r(s.bw1SocketGBps, s.peakNodeGflops / 2)}" fill="none" stroke="var(--amber)" stroke-width="1.35" stroke-dasharray="4 2" />` : ""}
    <polyline points="${r(s.bw2SocketGBps, s.peakNodeGflops)}" fill="none" stroke="var(--green)" stroke-width="1.9" />
    <text x="${o + 5}" y="${S + 11}" font-size="8" fill="var(--green)" font-family="var(--mono)">2S ${s.bw2SocketGBps.toFixed(0)} GB/s · Peak ${s.peakNodeGflops.toFixed(0)} GF/s</text>
    ${e.sockets >= 2 ? `<text x="${o + 5}" y="${S + 21}" font-size="7.8" fill="var(--amber)" font-family="var(--mono)">1S ${s.bw1SocketGBps.toFixed(0)} GB/s · UPI ${s.bwRemoteGBps.toFixed(0)} GB/s</text>` : ""}
    ${_}
    <text x="${o + m / 2}" y="189" text-anchor="middle" font-size="8.5" fill="var(--muted)" font-family="var(--mono)">Arithmetic Intensity I (FLOP / byte)</text>
  </svg>`;
  return { kind: "svg", id: "stage1-roofline", title: "Stage 1 Roofline & NUMA Telemetry", subtitle: `Host ${n.host} · Ridge Ib = ${(s.peakNodeGflops / s.bw2SocketGBps).toFixed(2)} FLOP/B`, svg: y, metrics: [{ key: `LATEST (#${n.seq})`, value: `${n.achievedBandwidthGBps.toFixed(1)} GB/s · ${n.achievedGflops.toFixed(1)} GF/s`, tone: he(n.bottleneck) }, { key: "BOTTLENECK", value: n.bottleneck, tone: he(n.bottleneck) }], columns: ["#", "Run", "I", "GB/s", "GF/s", "Limit"], rows: [...t].reverse().map((k) => ({ cells: [`#${k.seq}`, k.kernel === "stream" ? `stream (${k.threads}T)` : k.kernel === "gemm" ? k.label : `stencil ${k.n} (${k.memBindMode === "first-touch" ? `${k.initPolicy?.[0] ?? "s"}-ft` : k.memBindMode.slice(0, 4)})`, k.arithmeticIntensity.toFixed(2), k.achievedBandwidthGBps.toFixed(1), k.achievedGflops.toFixed(1), k.bottleneck], tone: he(k.bottleneck) })) };
}
const Je = "kernel,precision,n,tile,host,backend,median_ms,stddev_ms,gflops,intensity_flop_byte,rel_error,verified", ze = { naive: "naive_ijk", naive_ijk: "naive_ijk", ikj: "reordered_ikj", reordered_ikj: "reordered_ikj", tiled: "tiled_b32", tiled_b32: "tiled_b32", simd: "simd128", simd128: "simd128", wgsl_naive: "wgsl_naive", wgsl_tiled: "wgsl_workgroup_tiled", wgsl_workgroup_tiled: "wgsl_workgroup_tiled", wgsl_4x4: "wgsl_coarsened_4x4", wgsl_coarsened_4x4: "wgsl_coarsened_4x4" };
function Ke(d) {
  return d === "wgsl_naive" || d === "wgsl_workgroup_tiled" || d === "wgsl_coarsened_4x4";
}
function Xe(d, e) {
  return d.nodes.find((s) => s.name === e) ?? d.nodes.find((s) => s.name === d.loginHost) ?? d.nodes[0];
}
function Ye(d, e) {
  let s = null, n = null;
  const t = /* @__PURE__ */ new Map(), g = () => (s || (s = new He({ workerFactory: e.workerFactory, calibrateBandwidth: !1 })), s), p = () => (n || (n = new Ge({ gpu: e.gpu })), n), w = (u) => {
    const h = t.get(u);
    if (h) return h;
    const { a: o, b } = Te(u), S = Oe(o, b, u), c = { a: o, b, refF64: S };
    return t.set(u, c), c;
  };
  return { command: G("__hpc_gemm_bench", async (u, h) => {
    let o = "gcc-13.2", b = "naive_ijk", S, c = 256, m = 32, f = 1, $ = 5, i, r = !1, a = !1;
    for (let T = 0; T < u.length; T++) {
      const E = u[T];
      if (E === "--help" || E === "-h") return { stdout: ["gemm_bench — Freestanding Wasm SIMD128 & WebGPU WGSL dense GEMM micro-benchmark", "Usage: gemm_bench [options]", "", "Options:", "  -k, --kernel <id>        naive_ijk | reordered_ikj | tiled_b32 | simd128 |", "                           wgsl_naive | wgsl_workgroup_tiled | wgsl_coarsened_4x4", "  -n, --n <size>           Matrix dimension N in [16..1024] (default: 256)", "  -b, --tile <B>           CPU cache block size B in {8,16,32,64,128} (default: 32)", "  -p, --precision <prec>   f64 | f32 (default: f64 for CPU, f32 for WGSL)", "      --wgsl <path>        Compile & benchmark a custom .wgsl shader file on GPU", "      --runs <count>       Timed runs >= 5 (default: 5)", "      --warmup <count>     Warmup runs >= 1 (default: 1)", "      --csv-header         Print CSV header row and exit", "      --csv                Emit single verified CSV row for batch sweeps", "      --strict-gpu         Require browser WebGPU hardware (disable fallback)", ""].join(`
`), stderr: "", exitCode: 0 };
      if (E === "--csv-header") return { stdout: `${Je}
`, stderr: "", exitCode: 0 };
      if (E === "--csv") r = !0;
      else if (E === "--strict-gpu") a = !0;
      else if (E === "--toolchain" && u[T + 1]) o = u[++T];
      else if ((E === "-k" || E === "--kernel") && u[T + 1]) b = u[++T];
      else if (E.startsWith("--kernel=")) b = E.slice(9);
      else if ((E === "-n" || E === "--n") && u[T + 1]) c = Number.parseInt(u[++T], 10);
      else if (E.startsWith("--n=")) c = Number.parseInt(E.slice(4), 10);
      else if ((E === "-b" || E === "--tile") && u[T + 1]) m = Number.parseInt(u[++T], 10);
      else if (E.startsWith("--tile=")) m = Number.parseInt(E.slice(7), 10);
      else if ((E === "-p" || E === "--precision") && u[T + 1]) {
        const H = u[++T].toLowerCase();
        if (H !== "f64" && H !== "f32") return { stdout: "", stderr: `gemm_bench: invalid precision "${H}" (expected f64 or f32)
`, exitCode: 1 };
        S = H;
      } else if (E.startsWith("--precision=")) {
        const H = E.slice(12).toLowerCase();
        if (H !== "f64" && H !== "f32") return { stdout: "", stderr: `gemm_bench: invalid precision "${H}" (expected f64 or f32)
`, exitCode: 1 };
        S = H;
      } else if (E === "--wgsl" && u[T + 1]) i = u[++T];
      else if (E.startsWith("--wgsl=")) i = E.slice(7);
      else if (E === "--runs" && u[T + 1]) $ = Math.max(5, Number.parseInt(u[++T], 10) || 5);
      else if (E === "--warmup" && u[T + 1]) f = Math.max(1, Number.parseInt(u[++T], 10) || 1);
      else return { stdout: "", stderr: `gemm_bench: unrecognized option "${E}" (try "gemm_bench --help")
`, exitCode: 1 };
    }
    const l = h.env.get("HOSTNAME") || d.loginHost, x = Xe(d, l);
    if (x.role === "login") return { stdout: "", stderr: [`gemm_bench: refused on shared login node ${l} to protect interactive SSH users.`, 'Hint: Allocate a compute node with "srun -p cpu -c 4 ..." or "srun -p gpu-a30 -G 1 ..." or "sbatch"!', ""].join(`
`), exitCode: 2 };
    const M = ze[b];
    if (!M) return { stdout: "", stderr: `gemm_bench: unknown kernel "${b}". Supported: naive_ijk, reordered_ikj, tiled_b32, simd128, wgsl_naive, wgsl_workgroup_tiled, wgsl_coarsened_4x4
`, exitCode: 1 };
    if (!Number.isFinite(c) || c < 16 || c > 1024) return { stdout: "", stderr: `gemm_bench: --n must be an integer between 16 and 1024
`, exitCode: 1 };
    if (!$e.includes(m)) return { stdout: "", stderr: `gemm_bench: --tile must be one of ${$e.join(", ")}
`, exitCode: 1 };
    const C = Ke(M);
    if (!C && i) return { stdout: "", stderr: `gemm_bench: --wgsl requires a GPU WGSL kernel (e.g. --kernel wgsl_workgroup_tiled)
`, exitCode: 1 };
    if (C) {
      const T = (h.env.get("LOADEDMODULES") ?? "").split(":").filter(Boolean);
      if (!(o.startsWith("cuda-") || T.some((H) => H.startsWith("cuda/")))) return { stdout: "", stderr: `gemm_bench: GPU kernel "${M}" requires a CUDA toolkit module (run "module load cuda/12.8").
`, exitCode: 1 };
      const E = h.env.get("CUDA_VISIBLE_DEVICES") ?? "";
      if (!x.gpu || !E.trim()) return { stdout: "", stderr: `gemm_bench: GPU kernel "${M}" requires an active GPU allocation on ${l} (request --gpus-per-node=1 on gpu-a30 or gpu-4090d).
`, exitCode: 1 };
      if (S === "f64") return { stdout: "", stderr: `gemm_bench: WebGPU WGSL kernel "${M}" supports --precision f32 only.
`, exitCode: 1 };
    }
    const v = C ? "f32" : S ?? "f64", N = w(c);
    let _;
    if (C) if (i) {
      const T = i.replace(/^~(?=\/|$)/, d.homeDir), E = e.fs.resolvePath(h.cwd, T);
      if (!await e.fs.exists(E)) return { stdout: "", stderr: `gemm_bench: cannot read WGSL shader "${i}": No such file or directory
`, exitCode: 1 };
      _ = await e.fs.readFile(E);
    } else _ = Ee[M];
    let y, k, P;
    if (C) {
      const T = p(), E = await T.probe();
      if (E.available) try {
        const H = await T.run({ wgslSource: _, n: c, aF64: N.a, bF64: N.b, warmupRuns: f, timedRuns: $ });
        y = H.cOutput, k = H.samplesMs, P = "webgpu-device";
      } catch (H) {
        return { stdout: "", stderr: `gemm_bench: ${H instanceof De || H instanceof Error ? H.message : String(H)}
`, exitCode: 1 };
      }
      else {
        if (a) return { stdout: "", stderr: `gemm_bench: WebGPU hardware required (--strict-gpu): ${E.reason ?? "navigator.gpu unavailable"}
`, exitCode: 1 };
        if (!/@compute\b/.test(_) || /\bSYNTAX_ERROR\b/.test(_)) return { stdout: "", stderr: `gemm_bench: WGSL compile error: missing @compute entry point or invalid WGSL syntax
`, exitCode: 1 };
        const H = Le(_);
        y = (await g().run({ kernelId: "simd128", precision: "f32", n: c, tileSize: 32, aF64: N.a, bF64: N.b, warmupRuns: 1, timedRuns: 5 })).cOutput;
        const Ne = (x.gpu?.model ?? "").includes("4090") ? 3600 : 1850, Be = /\bvar\s*<\s*workgroup\s*>/.test(_) ? H.threadCoarsening >= 4 ? 0.72 : 0.38 : 0.085, Ie = Ne * Be, Ae = 2 * c * c * c, ee = Math.max(0.02, Ae / (Ie * 1e6));
        k = [ee * 1.02, ee * 0.99, ee, ee * 1.01, ee], P = "webgpu-fallback";
      }
    } else {
      const T = await g().run({ kernelId: M, precision: v, n: c, tileSize: m, aF64: N.a, bF64: N.b, warmupRuns: f, timedRuns: $ });
      y = T.cOutput, k = T.samplesMs, P = "wasm32-simd128";
    }
    const B = Re(k, c, f), I = je(y, N.refF64, v), { layout: A, effectiveBytes: L, arithmeticIntensity: R } = Fe(M, v, c, { tileSize: m, wgslSource: _ }), U = ne(x), j = U.peakCoreGflops / U.bw1SocketGBps, D = (C ? A.localityPattern !== "global-vram-naive" : R >= Math.max(1.5, j * 5) && A.localityPattern !== "l1-spill-to-l2") ? "compute" : "1-socket DRAM", F = Number((B.gflops / Math.max(0.05, R)).toFixed(1)), q = Number((B.medianMs / 1e3).toFixed(6)), O = A.localityPattern === "strided-cache-thrash" ? c * c * c : Math.max(256, Math.round(L / 64)), W = A.totalFootprintBytes > U.llcBytesPerSocket ? Math.round(L / 64) : Math.max(128, Math.round(A.totalFootprintBytes / 64)), J = A.localityPattern === "strided-cache-thrash" ? 71.4 : A.localityPattern === "l1-spill-to-l2" ? 28.6 : A.localityPattern === "unit-stride-stream" ? 14.2 : 2.4, X = Number.parseInt(h.env.get("SLURM_JOB_ID") ?? "", 10), Q = M === "tiled_b32" && m !== 32 ? `tiled_b${m}` : M === "simd128" && m !== 32 ? `simd128_b${m}` : M;
    e.recordBenchmarkRun({ kernel: "gemm", label: `${Q} (${v.toUpperCase()} N=${c})`, host: l, jobId: Number.isFinite(X) ? X : void 0, n: c, threads: 1, procBind: "close", cpuBindNodes: [0], memBindMode: "first-touch", memNodes: [0], arithmeticIntensity: Number(R.toFixed(2)), achievedBandwidthGBps: F, achievedGflops: Number(B.gflops.toFixed(2)), ceilingBandwidthGBps: U.bw1SocketGBps, peakComputeGflops: C ? 1850 : U.peakCoreGflops * (v === "f32" ? 2 : 1), ridgeIntensity: Number(j.toFixed(2)), bottleneck: D, elapsedSeconds: q, llcLoadMisses: W, l1dLoadMisses: O, cacheMissRatePct: J, gemmKernelId: M, precision: v, tileSize: C ? void 0 : m, frobeniusRelError: I.frobeniusRelError, executionBackend: P }, h.env);
    const Pe = C ? `${A.tileShape.split(" ")[0]}` : String(m);
    return r ? { stdout: `${[Q, v, String(c), Pe, l, P, B.medianMs.toFixed(3), B.stdDevMs.toFixed(3), B.gflops.toFixed(2), R.toFixed(2), I.frobeniusRelError.toExponential(3), I.passed ? "PASS" : "FAIL"].join(",")}
`, stderr: "", exitCode: I.passed ? 0 : 1 } : { stdout: [`gemm_bench: kernel=${Q} precision=${v} n=${c} tile=${C ? A.tileShape : `${m}x${m}`} host=${l} backend=${P}`, `timing: warmup=${f} runs=${B.timedRuns} median_ms=${B.medianMs.toFixed(3)} stddev_ms=${B.stdDevMs.toFixed(3)} gflops=${B.gflops.toFixed(2)} intensity=${R.toFixed(2)} FLOP/B`, `locality: pattern=${A.localityPattern} working_set=${A.tileWorkingSetBytes > 0 ? Se(A.tileWorkingSetBytes) : Se(A.totalFootprintBytes)}${A.tileWorkingSetBytes > Ue && !C ? " [L1d SPILL -> L2]" : ""} bottleneck="${D}"`, `verification: frobenius_rel_error=${I.frobeniusRelError.toExponential(3)} threshold=${I.threshold.toExponential(0)} [${I.passed ? "PASS" : "FAIL"}]`, ""].join(`
`), stderr: "", exitCode: I.passed ? 0 : 1 };
  }), dispose() {
    s?.dispose(), s = null, n?.dispose(), n = null, t.clear();
  } };
}
const Ze = { id: "hpc4-sandbox", name: "HPC4 Teaching Sandbox (Simulated)", loginHost: "login01", user: "cadet", homeDir: "/home/cadet", scratchDir: "/scratch/cadet", mounts: [{ path: "/home/cadet", label: "/home/cadet", quotaSummary: "200 GB quota · backed up (14d)", retentionSummary: "Keep source code, configs, and sbatch scripts here." }, { path: "/scratch/cadet", label: "/scratch/cadet", quotaSummary: "500 GB quota · high-speed parallel FS", retentionSummary: "60-day inactivity purge, not backed up. Write job outputs & datasets here." }, { path: "/opt/spack", label: "/opt/spack", quotaSummary: "Read-only shared software stack", retentionSummary: "Pre-built compilers, MPI, and CUDA toolkits activated via Lmod." }], nodes: [{ name: "login01", role: "login", cpuModel: "Intel(R) Xeon(R) Gold 6448Y", sockets: 1, coresPerSocket: 16, memoryMiB: 65536, caches: { l1d: "48 KiB (per core)", l1i: "32 KiB (per core)", l2: "2 MiB (per core)", l3: "60 MiB (per socket)" }, state: "idle" }, { name: "gpu01", role: "compute", partition: "gpu-a30", cpuModel: "Intel(R) Xeon(R) Gold 6448Y", sockets: 2, coresPerSocket: 32, memoryMiB: 524288, caches: { l1d: "48 KiB (per core)", l1i: "32 KiB (per core)", l2: "2 MiB (per core)", l3: "60 MiB (per socket)" }, gpu: { model: "NVIDIA A30", memoryMiB: 24576, count: 4 }, state: "idle" }, { name: "gpu02", role: "compute", partition: "gpu-a30", cpuModel: "Intel(R) Xeon(R) Gold 6448Y", sockets: 2, coresPerSocket: 32, memoryMiB: 524288, caches: { l1d: "48 KiB (per core)", l1i: "32 KiB (per core)", l2: "2 MiB (per core)", l3: "60 MiB (per socket)" }, gpu: { model: "NVIDIA A30", memoryMiB: 24576, count: 4 }, state: "idle" }, { name: "gpu03", role: "compute", partition: "gpu-4090d", cpuModel: "AMD EPYC 9354 32-Core Processor", sockets: 2, coresPerSocket: 32, memoryMiB: 524288, caches: { l1d: "32 KiB (per core)", l1i: "32 KiB (per core)", l2: "1 MiB (per core)", l3: "256 MiB (per socket)" }, gpu: { model: "NVIDIA GeForce RTX 4090 D", memoryMiB: 24576, count: 4 }, state: "idle" }, { name: "cpu01", role: "compute", partition: "cpu", cpuModel: "Intel(R) Xeon(R) Gold 6448Y", sockets: 2, coresPerSocket: 32, memoryMiB: 262144, caches: { l1d: "48 KiB (per core)", l1i: "32 KiB (per core)", l2: "2 MiB (per core)", l3: "60 MiB (per socket)" }, state: "idle" }], partitions: [{ name: "gpu-a30", default: !0, maxTimeMinutes: 1440, nodes: ["gpu01", "gpu02"], summary: "4× NVIDIA A30 (24 GB HBM2) · 64 cores · 512 GiB DDR5" }, { name: "gpu-4090d", maxTimeMinutes: 720, nodes: ["gpu03"], summary: "4× NVIDIA RTX 4090 D (24 GB GDDR6X) · 64 cores · 512 GiB DDR5" }, { name: "cpu", maxTimeMinutes: 2880, nodes: ["cpu01"], summary: "CPU-only compute · 64 cores · 256 GiB DDR5 (0 GPUs)" }], modules: [{ id: "gcc/13.2", family: "compiler", version: "13.2.0", default: !0, summary: "GNU Compiler Collection 13.2.0 + freestanding Wasm SIMD128 gemm_bench", prefix: "/opt/spack/gcc-13.2", prependPath: ["/opt/spack/gcc-13.2/bin"], prependLdLibraryPath: ["/opt/spack/gcc-13.2/lib64"], setenv: { CC: "/opt/spack/gcc-13.2/bin/gcc", CXX: "/opt/spack/gcc-13.2/bin/g++", FC: "/opt/spack/gcc-13.2/bin/gfortran" }, executables: [{ name: "gcc", script: `#!/bin/bash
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
` }, { name: "gemm_bench", script: `#!/bin/bash
__hpc_gemm_bench --toolchain gcc-13.2 "$@"
` }] }, { id: "cuda/11.8", family: "cuda", version: "11.8.89", summary: "NVIDIA CUDA Toolkit 11.8 (legacy build)", prefix: "/opt/spack/cuda-11.8", prependPath: ["/opt/spack/cuda-11.8/bin"], prependLdLibraryPath: ["/opt/spack/cuda-11.8/lib64"], setenv: { CUDA_HOME: "/opt/spack/cuda-11.8" }, executables: [{ name: "nvcc", script: `#!/bin/bash
if [ "$1" = "--version" ] || [ "$1" = "-V" ]; then
  echo "nvcc: NVIDIA (R) Cuda compiler driver"
  echo "Cuda compilation tools, release 11.8, V11.8.89"
  exit 0
fi
__hpc_compiler_stub nvcc 11.8 "$@"
` }, { name: "vec_bench", script: `#!/bin/bash
__hpc_vec_bench --cuda-release 11.8 "$@"
` }, { name: "gemm_bench", script: `#!/bin/bash
__hpc_gemm_bench --toolchain cuda-11.8 "$@"
` }] }, { id: "cuda/12.8", family: "cuda", version: "12.8.61", default: !0, summary: "NVIDIA CUDA Toolkit 12.8 + vec_bench & WebGPU/Wasm gemm_bench", prefix: "/opt/spack/cuda-12.8", prependPath: ["/opt/spack/cuda-12.8/bin"], prependLdLibraryPath: ["/opt/spack/cuda-12.8/lib64"], setenv: { CUDA_HOME: "/opt/spack/cuda-12.8" }, executables: [{ name: "nvcc", script: `#!/bin/bash
if [ "$1" = "--version" ] || [ "$1" = "-V" ]; then
  echo "nvcc: NVIDIA (R) Cuda compiler driver"
  echo "Cuda compilation tools, release 12.8, V12.8.61"
  echo "Build cuda_12.8.r12.8/compiler.35404655_0"
  exit 0
fi
__hpc_compiler_stub nvcc 12.8 "$@"
` }, { name: "vec_bench", script: `#!/bin/bash
__hpc_vec_bench --cuda-release 12.8 "$@"
` }, { name: "gemm_bench", script: `#!/bin/bash
__hpc_gemm_bench --toolchain cuda-12.8 "$@"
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
` }] }], initialProcesses: [{ pid: 1042, user: "cadet", cpu: 0.1, memoryMiB: 14, command: "-bash" }, { pid: 1188, user: "root", cpu: 0.2, memoryMiB: 32, command: " munged" }] }, z = "/usr/local/bin:/usr/bin:/bin";
function Qe(d) {
  return typeof d.get == "function";
}
function ae(d) {
  const e = Qe(d) ? d.get("LOADEDMODULES") : d.LOADEDMODULES;
  return e ? e.split(":").map((s) => s.trim()).filter(Boolean) : [];
}
function Y(d) {
  return `'${d.replace(/'/g, "'\\''")}'`;
}
const et = `# Lmod shell initialization (/etc/profile.d/lmod.sh)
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
function _e(d) {
  const e = ["-- -*- lua -*-", `-- Modulefile for ${d.id}`, `help([[${d.summary}]])`, `whatis("Name: ${d.family}")`, `whatis("Version: ${d.version}")`, `family("${d.family}")`];
  for (const s of d.prependPath ?? []) e.push(`prepend_path("PATH", "${s}")`);
  for (const s of d.prependLdLibraryPath ?? []) e.push(`prepend_path("LD_LIBRARY_PATH", "${s}")`);
  e.push(`prepend_path("CMAKE_PREFIX_PATH", "${d.prefix}")`);
  for (const [s, n] of Object.entries(d.setenv ?? {})) e.push(`setenv("${s}", "${n}")`);
  return `${e.join(`
`)}
`;
}
async function tt(d, e) {
  await d.mkdir("/etc/profile.d", { recursive: !0 }), await d.writeFile("/etc/profile.d/lmod.sh", et);
  for (const s of e.modules) {
    const n = `/etc/modulefiles/${s.id}.lua`, t = n.lastIndexOf("/");
    await d.mkdir(n.slice(0, t), { recursive: !0 }), await d.writeFile(n, _e(s)), await d.mkdir(`${s.prefix}/bin`, { recursive: !0 });
    for (const g of s.executables ?? []) {
      const p = `${s.prefix}/bin/${g.name}`;
      await d.writeFile(p, g.script), await d.chmod(p, 493);
    }
  }
}
function ye(d, e) {
  const s = d.modules.find((t) => t.id === e);
  if (s) return s;
  const n = d.modules.filter((t) => t.id.split("/")[0] === e || t.family === e);
  if (n.length) return n.find((t) => t.default) ?? n.at(-1);
}
function me(d, e, s, n) {
  const t = ye(d, n);
  if (!t) return { ok: !1, stderr: `Lmod has detected the following error: The following module(s) are unknown: "${n}"
Try "module avail" to view available modules.
` };
  const g = e.findIndex((p) => {
    const w = d.modules.find((u) => u.id === p);
    return w && w.family === t.family && w.id !== t.id;
  });
  if (g >= 0) {
    const p = e[g];
    e[g] = t.id, s.push(`Lmod is automatically replacing "${p}" with "${t.id}".`);
  } else e.includes(t.id) || e.push(t.id);
  return { ok: !0 };
}
function se(d, e, s) {
  const n = ae(e).map((r) => d.modules.find((a) => a.id === r)).filter((r) => !!r), t = s.map((r) => d.modules.find((a) => a.id === r)).filter((r) => !!r), g = new Set(d.modules.flatMap((r) => r.prependPath ?? [])), p = new Set(d.modules.flatMap((r) => r.prependLdLibraryPath ?? [])), w = (e.get("PATH") || z).split(":").filter((r) => r && !g.has(r)), u = [...[...t].reverse().flatMap((r) => r.prependPath ?? []), ...w].join(":") || z, h = (e.get("LD_LIBRARY_PATH") || "").split(":").filter((r) => r && !p.has(r)), o = [...[...t].reverse().flatMap((r) => r.prependLdLibraryPath ?? []), ...h].filter(Boolean).join(":"), b = [`export PATH=${Y(u)}`];
  o ? b.push(`export LD_LIBRARY_PATH=${Y(o)}`) : b.push("unset LD_LIBRARY_PATH");
  const S = new Set(n.map((r) => r.prefix)), c = (e.get("CMAKE_PREFIX_PATH") || "").split(":").filter((r) => r && !S.has(r)), m = [...t].reverse().map((r) => r.prefix), f = [.../* @__PURE__ */ new Set([...m, ...c])].filter(Boolean).join(":");
  f ? b.push(`export CMAKE_PREFIX_PATH=${Y(f)}`) : b.push("unset CMAKE_PREFIX_PATH");
  const $ = /* @__PURE__ */ new Set();
  for (const r of n) for (const a of Object.keys(r.setenv ?? {})) $.add(a);
  const i = /* @__PURE__ */ new Map();
  for (const r of t) for (const [a, l] of Object.entries(r.setenv ?? {})) $.delete(a), i.set(a, l);
  for (const r of $) b.push(`unset ${r}`);
  for (const [r, a] of i) b.push(`export ${r}=${Y(a)}`);
  return t.length ? (b.push(`export LOADEDMODULES=${Y(t.map((r) => r.id).join(":"))}`), b.push(`export _LMFILES_=${Y(t.map((r) => `/etc/modulefiles/${r.id}.lua`).join(":"))}`)) : (b.push("unset LOADEDMODULES"), b.push("unset _LMFILES_")), `${b.join(`
`)}
`;
}
function st(d, e) {
  return G("__lmod_eval", async (s, n) => {
    const t = s[0] ?? "avail", g = s.slice(1), p = ae(n.env);
    if (t === "--help" || t === "-h" || t === "help") return { stdout: ["Modules based on Lua: Lmod (HPC4 Sandbox)", "Usage:", "  module avail [pattern]       List available software modules", "  module list                  List currently loaded modules", "  module load <name> [...]     Activate module(s) in current shell", "  module unload <name> [...]   Remove module(s) from current shell", "  module swap <old> <new>      Replace one module version with another", "  module purge                 Unload all modules", "  module show <name>           Display environment changes for a module", "  module spider [pattern]      Search module descriptions", '  ml [subcommand | [-]name...] Shorthand: "ml" lists, "ml av" searches, "ml foo -bar" loads/unloads', ""].join(`
`), stderr: "", exitCode: 0 };
    if (t === "avail" || t === "av") {
      const w = g[0]?.toLowerCase(), u = d.modules.filter((h) => !w || h.id.toLowerCase().includes(w) || h.summary.toLowerCase().includes(w));
      return u.length ? { stdout: ["------------------------- /etc/modulefiles -------------------------", ...u.map((h) => {
        const o = [h.default ? "D" : "", p.includes(h.id) ? "L" : ""].filter(Boolean).join(","), b = o ? ` (${o})` : "";
        return `   ${(h.id + b).padEnd(22)} ${h.summary}`;
      }), "", "  Where: D = Default module, L = Currently loaded", ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: "", stderr: `No modules matching "${g[0]}" found in /etc/modulefiles.
`, exitCode: 1 };
    }
    if (t === "spider") {
      const w = g[0]?.toLowerCase();
      return { stdout: ["----------------------------------------------------------------------------", "  Spack / Lmod Software Stack:", "----------------------------------------------------------------------------", ...d.modules.filter((u) => !w || u.id.toLowerCase().includes(w) || u.summary.toLowerCase().includes(w)).map((u) => `  ${u.id.padEnd(16)} : ${u.summary} (${u.prefix})`), ""].join(`
`), stderr: "", exitCode: 0 };
    }
    if (t === "list") return p.length ? { stdout: ["Currently Loaded Modules:", ...p.map((w, u) => `  ${u + 1}) ${w}`), ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: `No modules loaded
`, stderr: "", exitCode: 0 };
    if (t === "show" || t === "display") {
      const w = g[0];
      if (!w) return { stdout: "", stderr: `Lmod error: module show requires a module name.
`, exitCode: 1 };
      const u = ye(d, w);
      return u ? { stdout: ["-------------------------------------------------------------------", `   /etc/modulefiles/${u.id}.lua:`, "-------------------------------------------------------------------", _e(u).trimEnd(), ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: "", stderr: `Lmod has detected the following error: Unable to find module "${w}".
`, exitCode: 1 };
    }
    if (t === "purge" || t === "reset") return { stdout: se(d, n.env, []), stderr: "", exitCode: 0 };
    if (t === "unload" || t === "rm" || t === "del") {
      if (!g.length) return { stdout: "", stderr: `Lmod error: specify at least one module to unload.
`, exitCode: 1 };
      const w = p.filter((u) => !g.some((h) => u === h || u.startsWith(`${h}/`)));
      return { stdout: se(d, n.env, w), stderr: "", exitCode: 0 };
    }
    if (t === "swap" || t === "switch") {
      if (g.length < 2) return { stdout: "", stderr: `Usage: module swap <old-module> <new-module>
`, exitCode: 1 };
      const [w, u] = g, h = (c) => {
        if (c === w || c.startsWith(`${w}/`)) return !0;
        const m = d.modules.find((f) => f.id === c);
        return !!(m && m.family === w);
      };
      if (!p.some(h)) return { stdout: "", stderr: `Lmod has detected the following error: Unable to swap "${w}": module is not currently loaded.
`, exitCode: 1 };
      const o = p.filter((c) => !h(c)), b = [], S = me(d, o, b, u);
      return S.ok ? { stdout: se(d, n.env, o), stderr: b.length ? `${b.join(`
`)}
` : "", exitCode: 0 } : { stdout: "", stderr: S.stderr, exitCode: 1 };
    }
    if (t === "load" || t === "add") {
      if (!g.length) return { stdout: "", stderr: `Lmod error: module load requires at least one module name.
`, exitCode: 1 };
      const w = [...p], u = [];
      for (const h of g) {
        const o = me(d, w, u, h);
        if (!o.ok) return { stdout: "", stderr: o.stderr, exitCode: 1 };
      }
      return { stdout: se(d, n.env, w), stderr: u.length ? `${u.join(`
`)}
` : "", exitCode: 0 };
    }
    if (t === "ml") {
      let w = [...p];
      const u = [];
      for (const h of g) {
        if (h === "-" || h.startsWith("--")) return { stdout: "", stderr: `Lmod error: unknown option "${h}". Try "ml --help".
`, exitCode: 1 };
        if (h.startsWith("-")) {
          const b = h.slice(1);
          w = w.filter((S) => S !== b && !S.startsWith(`${b}/`));
          continue;
        }
        const o = me(d, w, u, h);
        if (!o.ok) return { stdout: "", stderr: o.stderr, exitCode: 1 };
      }
      return { stdout: se(d, n.env, w), stderr: u.length ? `${u.join(`
`)}
` : "", exitCode: 0 };
    }
    return { stdout: "", stderr: `Lmod error: unknown subcommand "${t}". Try "module --help".
`, exitCode: 1 };
  });
}
function we(d) {
  const e = /^(\d+)\s*([kmgKMG]?)[bB]?$/.exec(d.trim());
  if (!e) return null;
  const s = Number.parseInt(e[1], 10), n = (e[2] || "M").toUpperCase();
  return n === "K" ? Math.max(1, Math.round(s / 1024)) : n === "G" ? s * 1024 : s;
}
function Me(d) {
  const e = d.split(":");
  if (e[0] !== "gpu") return null;
  const s = e.at(-1);
  if (s === "gpu") return 1;
  const n = Number.parseInt(s, 10);
  return Number.isFinite(n) && n >= 0 ? n : null;
}
function ce(d, e) {
  const s = [];
  for (let n = 0; n < d.length; n++) {
    const t = d[n], g = () => d[++n];
    if (t === "--") {
      s.push(...d.slice(n + 1));
      break;
    }
    if (t === "-p" || t === "--partition") {
      const p = g();
      if (!p) return { rest: s, error: `${t} requires a partition name` };
      e.partition = p, e.explicitPartition = !0;
    } else if (t.startsWith("--partition=")) e.partition = t.slice(12), e.explicitPartition = !0;
    else if (t === "-N" || t === "--nodes") {
      const p = Number.parseInt(g() ?? "", 10);
      if (!Number.isFinite(p) || p < 1) return { rest: s, error: "invalid --nodes count" };
      e.nodes = p;
    } else if (t.startsWith("--nodes=")) {
      const p = Number.parseInt(t.slice(8), 10);
      if (!Number.isFinite(p) || p < 1) return { rest: s, error: "invalid --nodes count" };
      e.nodes = p;
    } else if (t === "-c" || t === "--cpus-per-task") {
      const p = Number.parseInt(g() ?? "", 10);
      if (!Number.isFinite(p) || p < 1) return { rest: s, error: "invalid --cpus-per-task count" };
      e.cpusPerTask = p, e.explicitCpusPerTask = !0;
    } else if (t.startsWith("--cpus-per-task=")) {
      const p = Number.parseInt(t.slice(16), 10);
      if (!Number.isFinite(p) || p < 1) return { rest: s, error: "invalid --cpus-per-task count" };
      e.cpusPerTask = p, e.explicitCpusPerTask = !0;
    } else if (t === "-G" || t === "--gpus" || t === "--gpus-per-node") {
      const p = Number.parseInt(g() ?? "", 10);
      if (!Number.isFinite(p) || p < 0) return { rest: s, error: `invalid ${t} count` };
      e.gpusPerNode = p, e.explicitGpus = !0;
    } else if (t.startsWith("--gpus-per-node=")) {
      const p = Number.parseInt(t.slice(16), 10);
      if (!Number.isFinite(p) || p < 0) return { rest: s, error: "invalid --gpus-per-node count" };
      e.gpusPerNode = p, e.explicitGpus = !0;
    } else if (t.startsWith("--gpus=")) {
      const p = Number.parseInt(t.slice(7), 10);
      if (!Number.isFinite(p) || p < 0) return { rest: s, error: "invalid --gpus count" };
      e.gpusPerNode = p, e.explicitGpus = !0;
    } else if (t.startsWith("--gres=")) {
      const p = Me(t.slice(7));
      if (p === null) return { rest: s, error: `unsupported --gres specification "${t}"` };
      e.gpusPerNode = p, e.explicitGpus = !0;
    } else if (t === "--gres") {
      const p = Me(g() ?? "");
      if (p === null) return { rest: s, error: "unsupported --gres specification" };
      e.gpusPerNode = p, e.explicitGpus = !0;
    } else if (t === "--mem") {
      const p = we(g() ?? "");
      if (p === null) return { rest: s, error: "invalid --mem specification" };
      e.memoryMiB = p;
    } else if (t.startsWith("--mem=")) {
      const p = we(t.slice(6));
      if (p === null) return { rest: s, error: "invalid --mem specification" };
      e.memoryMiB = p;
    } else if (t === "-t" || t === "--time") {
      const p = g();
      if (!p) return { rest: s, error: "--time requires a value" };
      e.timeLimit = p;
    } else if (t.startsWith("--time=")) e.timeLimit = t.slice(7);
    else if (t === "-J" || t === "--job-name") {
      const p = g();
      if (!p) return { rest: s, error: "--job-name requires a value" };
      e.jobName = p;
    } else if (t.startsWith("--job-name=")) e.jobName = t.slice(11);
    else if (t === "-o" || t === "--output") {
      const p = g();
      if (!p) return { rest: s, error: "--output requires a path" };
      e.outputPattern = p;
    } else if (t.startsWith("--output=")) e.outputPattern = t.slice(9);
    else if (t === "-e" || t === "--error") {
      const p = g();
      if (!p) return { rest: s, error: "--error requires a path" };
      e.errorPattern = p;
    } else if (t.startsWith("--error=")) e.errorPattern = t.slice(8);
    else if (t === "-D" || t === "--chdir") {
      const p = g();
      if (!p) return { rest: s, error: "--chdir requires a directory" };
      e.chdir = p;
    } else if (t.startsWith("--chdir=")) e.chdir = t.slice(8);
    else if (t === "--cpu-bind") {
      const p = g();
      if (!p) return { rest: s, error: "--cpu-bind requires a policy" };
      e.cpuBind = p;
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
function it(d) {
  return (d.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) ?? []).map((e) => e.replace(/^['"]|['"]$/g, ""));
}
function ot(d) {
  const e = d.split(/\r?\n/), s = !!e[0]?.startsWith("#!"), n = [];
  for (let t = 0; t < e.length; t++) {
    const g = e[t].trim();
    if (!(t === 0 && g.startsWith("#!")) && g) {
      if (g.startsWith("#SBATCH")) {
        const p = g.slice(7).trim();
        p && n.push(it(p));
        continue;
      }
      if (!g.startsWith("#")) break;
    }
  }
  return { directives: n, hasShebang: s };
}
function ie(d, e, s, n) {
  const t = d.replace(/%j/g, String(n.jobId)).replace(/%x/g, n.jobName).replace(/%N/g, n.node).replace(/%u/g, n.user);
  return s.resolvePath(e, t);
}
function fe(d) {
  const e = d.lastIndexOf("/");
  return e >= 0 ? d.slice(e + 1) : d;
}
function ge(d) {
  const e = d.lastIndexOf("/");
  return e <= 0 ? "/" : d.slice(0, e);
}
const rt = ["down", "alloc", "mix", "idle"], nt = { idle: "IDLE", mix: "MIXED", alloc: "ALLOCATED", down: "DOWN" };
function oe(d) {
  if (d.length === 0) return "";
  if (d.length === 1) return d[0];
  const e = d.map((n) => /^([a-zA-Z0-9_-]*?)(\d+)$/.exec(n)), s = e[0]?.[1];
  return s !== void 0 && e.every((n) => n && n[1] === s) ? `${s}[${e.map((n) => n[2]).join(",")}]` : d.join(",");
}
function K(d) {
  const e = d.trim();
  if (!e) return [];
  const s = [];
  let n = 0, t = 0;
  for (let p = 0; p < e.length; p++) {
    const w = e[p];
    w === "[" ? n++ : w === "]" ? n = Math.max(0, n - 1) : w === "," && n === 0 && (s.push(e.slice(t, p).trim()), t = p + 1);
  }
  s.push(e.slice(t).trim());
  const g = [];
  for (const p of s) {
    if (!p) continue;
    const w = /^([a-zA-Z0-9_-]*?)\[([^\]]+)\]$/.exec(p);
    if (!w) {
      g.push(p);
      continue;
    }
    const u = w[1], h = w[2];
    for (const o of h.split(",")) {
      const b = o.trim();
      if (!b) continue;
      const S = /^(\d+)-(\d+)$/.exec(b);
      if (S) {
        const c = Number.parseInt(S[1], 10), m = Number.parseInt(S[2], 10), f = S[1].length;
        if (c <= m && m - c <= 1024) {
          for (let $ = c; $ <= m; $++) g.push(`${u}${String($).padStart(f, "0")}`);
          continue;
        }
      }
      g.push(`${u}${b}`);
    }
  }
  return g;
}
class at {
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
      const g = /* @__PURE__ */ new Set();
      for (const u of this.jobs) {
        if (u.id === e || u.state !== "R" || !K(u.nodelist).includes(t.name)) continue;
        const h = this.jobGpuIndices.get(`${u.id}:${t.name}`);
        if (h) for (const o of h) g.add(o);
        else for (let o = 0; o < u.gpusPerNode; o++) g.add(o);
      }
      const p = t.gpu?.count ?? n, w = [];
      for (let u = 0; u < p && w.length < n; u++) g.has(u) || w.push(u);
      for (let u = 0; w.length < n; u++) w.includes(u) || w.push(u);
      this.jobGpuIndices.set(`${e}:${t.name}`, w);
    }
  }
  getJobVisibleGpus(e, s) {
    const n = this.jobGpuIndices.get(`${e}:${s}`);
    if (n) return n.join(",");
    const t = this.jobs.find((g) => g.id === e);
    return !t || t.gpusPerNode <= 0 ? "" : Array.from({ length: t.gpusPerNode }, (g, p) => String(p)).join(",");
  }
  getNodeUsage(e, s) {
    let n = 0, t = 0, g = 0, p = 0;
    for (const w of this.jobs) w.state === "R" && (s !== void 0 && w.id === s || K(w.nodelist).includes(e) && (n += 1, t += w.cpusPerTask, g += w.gpusPerNode, p += w.memoryMiB));
    return { runningJobs: n, cpus: t, gpus: g, memoryMiB: p };
  }
  getNodeAllocatedMemoryMiB(e) {
    return this.getNodeUsage(e).memoryMiB;
  }
  effectiveNodeState(e) {
    const s = e.state ?? "idle";
    if (s === "down") return "down";
    if (s === "alloc") return "alloc";
    const n = this.getNodeUsage(e.name), t = e.sockets * e.coresPerSocket, g = e.gpu?.count ?? 0;
    return n.cpus >= t || g > 0 && n.gpus >= g || n.memoryMiB >= e.memoryMiB ? "alloc" : n.runningJobs > 0 || s === "mix" ? "mix" : "idle";
  }
  resolveAllocation(e, s, n, t, g, p = !1, w) {
    const u = this.opts.profile.partitions.find((i) => i.name === e);
    if (!u) return { error: `invalid partition specified: ${e} (available: ${this.opts.profile.partitions.map((i) => i.name).join(", ")})` };
    if (s > u.nodes.length) return { error: `Requested node count (${s}) exceeds partition "${u.name}" capacity (${u.nodes.length})` };
    const h = u.nodes.map((i) => this.opts.profile.nodes.find((r) => r.name === i)).filter((i) => i !== void 0 && i.state !== "down"), o = h[0];
    if (!o) return { error: `No nodes available in partition "${u.name}"` };
    if (s > h.length) return { error: `Requested node count (${s}) exceeds available up nodes in partition "${u.name}" (${h.length})` };
    const b = h.filter((i) => n <= i.sockets * i.coresPerSocket);
    if (b.length < s) {
      const i = o.sockets * o.coresPerSocket;
      return { error: `Requested --cpus-per-task=${n} exceeds ${o.name} capacity (${i} CPUs)` };
    }
    const S = b.filter((i) => t <= (i.gpu?.count ?? 0));
    if (S.length < s) {
      const i = o.gpu?.count ?? 0;
      return { error: `Requested --gpus-per-node=${t} unavailable in partition "${u.name}" (${o.name} has ${i} GPUs)` };
    }
    const c = S.filter((i) => (g ?? Math.min(16384, i.memoryMiB)) <= i.memoryMiB);
    if (c.length < s) return { error: `Requested --mem=${g ?? Math.min(16384, o.memoryMiB)}M exceeds ${o.name} memory (${o.memoryMiB}M)` };
    const m = c.filter((i) => {
      const r = this.getNodeUsage(i.name, w);
      if (w === void 0 && this.effectiveNodeState(i) === "alloc") return !1;
      const a = i.sockets * i.coresPerSocket - r.cpus, l = (i.gpu?.count ?? 0) - r.gpus, x = g ?? Math.min(16384, i.memoryMiB), M = i.memoryMiB - r.memoryMiB;
      return a >= n && l >= t && M >= x;
    });
    if (m.sort((i, r) => {
      const a = this.effectiveNodeState(i) === "idle" ? 0 : 1, l = this.effectiveNodeState(r) === "idle" ? 0 : 1;
      return a - l;
    }), m.length < s) {
      if (p) return { error: `Requested resources are currently busy in partition "${u.name}" (${m.length}/${s} eligible node${s === 1 ? "" : "s"} free)` };
      const i = c.slice(0, s), r = g ?? Math.min(16384, i[0].memoryMiB);
      return { partition: u, nodes: i, memMiB: r };
    }
    const f = m.slice(0, s), $ = g ?? Math.min(16384, f[0].memoryMiB);
    return { partition: u, nodes: f, memMiB: $ };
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
  scheduleJobExecution(e, s, n, t, g, p, w) {
    const u = (async () => {
      const h = this.opts.pendingDelayMs ?? 350, o = this.opts.runDelayMs ?? 550;
      if (await this.waitDelay(h), this.cancelledIds.has(e.id)) return;
      const b = this.resolveAllocation(e.partition, e.nodes, e.cpusPerTask, e.gpusPerNode, e.memoryMiB, !1), S = "error" in b ? K(e.nodelist).map((v) => this.opts.profile.nodes.find((N) => N.name === v)).filter((v) => !!v) : b.nodes, c = S[0]?.name ?? K(e.nodelist)[0] ?? e.nodelist;
      e.nodelist = S.length ? oe(S.map((v) => v.name)) : e.nodelist;
      const m = { jobId: e.id, jobName: e.name, node: c, user: this.opts.profile.user }, f = ie(p, e.workDir, this.opts.fs, m), $ = w ? ie(w, e.workDir, this.opts.fs, m) : f;
      e.stdoutPath = f, e.stderrPath = $, this.assignJobResources(e.id, S, e.gpusPerNode), e.state = "R", e.reason = "None", this.opts.onStateChange?.();
      const i = this.getJobVisibleGpus(e.id, c), r = { HOME: this.opts.profile.homeDir, USER: this.opts.profile.user, LOGNAME: this.opts.profile.user, SHELL: "/bin/bash", PATH: z, HOSTNAME: c, PWD: e.workDir, SCRATCH: this.opts.profile.scratchDir, SLURM_CLUSTER_NAME: this.opts.profile.id, SLURM_JOB_ID: String(e.id), SLURM_JOBID: String(e.id), SLURM_JOB_NAME: e.name, SLURM_JOB_PARTITION: e.partition, SLURM_JOB_NODELIST: e.nodelist, SLURM_NODELIST: e.nodelist, SLURM_NNODES: String(e.nodes), SLURM_CPUS_PER_TASK: String(e.cpusPerTask), SLURM_MEM_PER_NODE: String(e.memoryMiB), SLURM_SUBMIT_DIR: e.workDir, SLURM_GPUS_ON_NODE: String(e.gpusPerNode), CUDA_VISIBLE_DEVICES: i };
      if (g) {
        for (const [v, N] of t.entries()) v !== "?" && !(v in r) && (r[v] = N);
        t.has("PATH") && (r.PATH = t.get("PATH"));
      }
      const a = ge(e.stdoutPath), l = ge(e.stderrPath), x = await this.opts.fs.exists(a), M = await this.opts.fs.exists(l);
      if (!x || !M) {
        const v = x ? l : a;
        this.clearJobResources(e.id), e.state = "F", e.exitCode = 1, e.elapsedSeconds = 1, e.reason = `MissingOutputDir(${v})`, this.opts.onStateChange?.();
        return;
      }
      if (await this.waitDelay(o), this.cancelledIds.has(e.id)) {
        this.clearJobResources(e.id);
        return;
      }
      const C = await this.opts.executeOnCompute({ scriptBody: s, scriptArgs: n, cwd: e.workDir, env: r });
      this.clearJobResources(e.id), !this.cancelledIds.has(e.id) && (e.stdoutPath === e.stderrPath ? await this.opts.fs.writeFile(e.stdoutPath, `${C.stdout}${C.stderr}`) : (await this.opts.fs.writeFile(e.stdoutPath, C.stdout), await this.opts.fs.writeFile(e.stderrPath, C.stderr)), e.exitCode = C.exitCode, e.elapsedSeconds = Math.max(1, Math.round((h + o) / 1e3) || 2), e.loadedModulesAtFinish = ae(C.env), e.state = C.exitCode === 0 ? "CD" : "F", e.reason = C.exitCode === 0 ? "None" : "NonZeroExitCode", this.opts.onStateChange?.());
    })();
    this.inFlight.add(u), u.finally(() => {
      this.inFlight.delete(u);
    });
  }
  createCommands() {
    const e = G("sinfo", async (u) => {
      if (this.opts.onCommandInspect?.("sinfo"), u.includes("-h") || u.includes("--help")) return { stdout: ["Usage: sinfo [-N] [-l] [-p <partition>] [-n <nodelist>]", "  -N, --Node               Node-centric format (one line per compute node)", "  -l, --long               Include CPU, memory, and GPU GRES columns", "  -p, --partition=<list>   Filter by partition name(s)", "  -n, --nodes=<nodelist>   Filter by node name(s) or hostlist (e.g. gpu[01,02])", ""].join(`
`), stderr: "", exitCode: 0 };
      let h = !1, o = null, b = null;
      for (let c = 0; c < u.length; c++) {
        const m = u[c];
        if (m === "--Node" || m === "--long" || /^-[Nl]+$/.test(m)) h = !0;
        else if (m === "-p" || m === "--partition") {
          const f = u[++c];
          if (!f) return { stdout: "", stderr: `sinfo: error: ${m} requires a partition name
`, exitCode: 1 };
          o = new Set(f.split(",").map(($) => $.replace(/\*$/, "").trim()).filter(Boolean));
        } else if (m.startsWith("--partition=")) {
          const f = m.slice(12);
          o = new Set(f.split(",").map(($) => $.replace(/\*$/, "").trim()).filter(Boolean));
        } else if (m === "-n" || m === "--nodes") {
          const f = u[++c];
          if (!f) return { stdout: "", stderr: `sinfo: error: ${m} requires a nodelist
`, exitCode: 1 };
          b = new Set(K(f));
        } else m.startsWith("--nodes=") && (b = new Set(K(m.slice(8))));
      }
      if (h) return { stdout: ["NODELIST   NODES PARTITION       STATE CPUS    MEMORY GRES", ...this.opts.profile.nodes.filter((c) => !(c.role !== "compute" || o && (!c.partition || !o.has(c.partition)) || b && !b.has(c.name))).map((c) => {
        const m = c.sockets * c.coresPerSocket, f = this.effectiveNodeState(c), $ = c.gpu ? `gpu:${c.gpu.model.includes("4090") ? "4090d" : "a30"}:${c.gpu.count}` : "(null)";
        return `${c.name.padEnd(10)} ${"1".padStart(5)} ${(c.partition ?? "-").padEnd(15)} ${f.padEnd(5)} ${String(m).padStart(4)} ${String(c.memoryMiB).padStart(9)} ${$}`;
      }), ""].join(`
`), stderr: "", exitCode: 0 };
      const S = ["PARTITION  AVAIL   TIMELIMIT  NODES  STATE NODELIST"];
      for (const c of this.opts.profile.partitions) {
        if (o && !o.has(c.name)) continue;
        const m = c.nodes.filter((a) => !b || b.has(a)).map((a) => this.opts.profile.nodes.find((l) => l.name === a)).filter((a) => !!a);
        if (!m.length) continue;
        const f = c.default ? `${c.name}*` : c.name, $ = Math.floor(c.maxTimeMinutes / 60), i = $ >= 24 ? `${Math.floor($ / 24)}-${String($ % 24).padStart(2, "0")}:00:00` : `${String($).padStart(2, "0")}:00:00`, r = /* @__PURE__ */ new Map();
        for (const a of m) {
          const l = this.effectiveNodeState(a), x = r.get(l) ?? [];
          x.push(a.name), r.set(l, x);
        }
        for (const a of rt) {
          const l = r.get(a);
          if (!l?.length) continue;
          const x = oe(l);
          S.push(`${f.padEnd(10)} ${"up".padEnd(6)} ${i.padStart(10)}  ${String(l.length).padStart(5)}  ${a.padStart(5)} ${x}`);
        }
      }
      return S.push(""), { stdout: S.join(`
`), stderr: "", exitCode: 0 };
    }), s = G("squeue", async (u) => (this.opts.onCommandInspect?.("squeue"), u.includes("--help") || u.includes("-h") ? { stdout: `Usage: squeue [-u user] [-j jobid]
Shows queued (PD) and running (R) jobs. Use "sacct" for completed jobs.
`, stderr: "", exitCode: 0 } : { stdout: ["             JOBID PARTITION     NAME     USER ST       TIME  NODES NODELIST(REASON)", ...this.jobs.filter((h) => h.state === "PD" || h.state === "R").map((h) => {
      const o = h.state === "PD" ? "0:00" : `0:${String(Math.max(1, h.elapsedSeconds)).padStart(2, "0")}`, b = h.state === "PD" ? `(${h.reason})` : h.nodelist;
      return `${String(h.id).padStart(18)} ${h.partition.padStart(9)} ${h.name.slice(0, 8).padStart(8)} ${h.user.padStart(8)} ${h.state.padStart(2)} ${o.padStart(10)} ${String(h.nodes).padStart(6)} ${b}`;
    }), ""].join(`
`), stderr: "", exitCode: 0 })), n = G("sacct", async () => {
      this.opts.onCommandInspect?.("sacct");
      const u = { PD: "PENDING", R: "RUNNING", CD: "COMPLETED", F: "FAILED", CA: "CANCELLED" };
      return { stdout: ["JobID           JobName  Partition  AllocGPUS      State ExitCode", "------------ ---------- ---------- ---------- ---------- --------", ...this.jobs.map((h) => `${String(h.id).padEnd(12)} ${h.name.slice(0, 10).padEnd(10)} ${h.partition.padEnd(10)} ${String(h.gpusPerNode * h.nodes).padStart(10)} ${u[h.state].padEnd(10)} ${`${h.exitCode}:0`.padStart(8)}`), ""].join(`
`), stderr: "", exitCode: 0 };
    }), t = G("scancel", async (u) => {
      if (!u.length) return { stdout: "", stderr: `scancel: error: Specify a job ID or -u <user>
`, exitCode: 1 };
      if (u.includes("-u") || u.includes("--me")) {
        for (const h of this.jobs) (h.state === "PD" || h.state === "R") && (this.cancelledIds.add(h.id), this.clearJobResources(h.id), h.state = "CA", h.reason = "CancelledByUser", this.opts.onCancelInteractiveJob?.(h.id));
        return this.opts.onStateChange?.(), { stdout: "", stderr: "", exitCode: 0 };
      }
      for (const h of u) {
        const o = Number.parseInt(h, 10), b = this.jobs.find((S) => S.id === o);
        if (!b) return { stdout: "", stderr: `scancel: error: Kill job error on job id ${h}: Invalid job id specified
`, exitCode: 1 };
        (b.state === "PD" || b.state === "R") && (this.cancelledIds.add(b.id), this.clearJobResources(b.id), b.state = "CA", b.reason = "CancelledByUser", this.opts.onCancelInteractiveJob?.(b.id));
      }
      return this.opts.onStateChange?.(), { stdout: "", stderr: "", exitCode: 0 };
    }), g = G("scontrol", async (u) => {
      this.opts.onCommandInspect?.("scontrol");
      const h = u[0], o = u[1], b = u[2];
      if (h === "show" && (o === "job" || o === "jobs")) {
        const S = b ? Number.parseInt(b, 10) : void 0, c = S !== void 0 ? this.jobs.filter((m) => m.id === S) : this.jobs;
        return c.length ? { stdout: `${c.map((m) => [`JobId=${m.id} JobName=${m.name}`, `   UserId=${m.user}(1000) JobState=${m.state} Reason=${m.reason}`, `   Partition=${m.partition} NodeList=${m.nodelist}`, `   NumNodes=${m.nodes} NumCPUs=${m.cpusPerTask} TresPerNode=${m.gpusPerNode > 0 ? `gres:gpu:${m.gpusPerNode}` : "cpu"}`, `   WorkDir=${m.workDir}`, `   Command=${m.scriptPath}`, `   StdOut=${m.stdoutPath}`, `   StdErr=${m.stderrPath}`, `   ExitCode=${m.exitCode}:0`].join(`
`)).join(`

`)}
`, stderr: "", exitCode: 0 } : { stdout: "", stderr: `slurm_load_jobs error: Invalid job id specified
`, exitCode: 1 };
      }
      if (h === "show" && (o === "node" || o === "nodes")) {
        const S = b ? new Set(K(b)) : null, c = S ? this.opts.profile.nodes.filter((m) => S.has(m.name)) : this.opts.profile.nodes;
        return c.length ? { stdout: `${c.map((m) => {
          const f = m.sockets * m.coresPerSocket, $ = this.getNodeUsage(m.name), i = nt[this.effectiveNodeState(m)], r = [];
          return $.cpus > 0 && r.push(`cpu=${$.cpus}`), $.memoryMiB > 0 && r.push(`mem=${$.memoryMiB}M`), $.gpus > 0 && r.push(`gres/gpu=${$.gpus}`), [`NodeName=${m.name} Arch=x86_64 CoresPerSocket=${m.coresPerSocket} Sockets=${m.sockets}`, `   CPUAlloc=${$.cpus} CPUTot=${f} RealMemory=${m.memoryMiB} AllocMem=${$.memoryMiB} State=${i}`, `   Partitions=${m.partition ?? "(login-only)"} Gres=${m.gpu ? `gpu:${m.gpu.count}(${m.gpu.model})` : "(null)"}${r.length ? ` AllocTRES=${r.join(",")}` : ""}`].join(`
`);
        }).join(`

`)}
`, stderr: "", exitCode: 0 } : { stdout: "", stderr: `Node ${b} not found
`, exitCode: 1 };
      }
      if (h === "show" && (o === "partition" || o === "partitions")) {
        const S = b ? this.opts.profile.partitions.filter((c) => c.name === b.replace(/\*$/, "")) : this.opts.profile.partitions;
        return S.length ? { stdout: `${S.map((c) => {
          const m = c.nodes.map((x) => this.opts.profile.nodes.find((M) => M.name === x)).filter((x) => x !== void 0), f = m.reduce((x, M) => x + M.sockets * M.coresPerSocket, 0), $ = Math.round(m.reduce((x, M) => x + M.memoryMiB, 0) / 1024), i = m.reduce((x, M) => x + (M.gpu?.count ?? 0), 0), r = Math.floor(c.maxTimeMinutes / 60), a = r >= 24 ? `${Math.floor(r / 24)}-${String(r % 24).padStart(2, "0")}:00:00` : `${String(r).padStart(2, "0")}:00:00`, l = [`cpu=${f}`, `mem=${$}G`, `node=${m.length}`, ...i > 0 ? [`gres/gpu=${i}`] : []].join(",");
          return [`PartitionName=${c.name}`, `   AllowGroups=ALL Default=${c.default ? "YES" : "NO"} State=UP`, `   MaxNodes=${m.length} MaxTime=${a} TotalCPUs=${f} TotalNodes=${m.length}`, `   Nodes=${oe(c.nodes)}`, `   TRES=${l}`].join(`
`);
        }).join(`

`)}
`, stderr: "", exitCode: 0 } : { stdout: "", stderr: `Partition ${b} not found
`, exitCode: 1 };
      }
      return { stdout: `Usage: scontrol show job [jobid] | scontrol show node [nodename] | scontrol show partition [name]
`, stderr: "", exitCode: 0 };
    }), p = G("sbatch", async (u, h) => {
      if (!u.length || u.includes("--help") || u.includes("-h")) return { stdout: ["Usage: sbatch [options] <script.sh> [script-args...]", "Common options:", "  -p, --partition=<name>       Target partition (default: gpu-a30)", "  --gpus-per-node=<count>      GPUs requested per node", "  -c, --cpus-per-task=<count>  CPUs per task (default: 1)", "  --mem=<MB|GB>                Memory limit (e.g. 16G)", "  -t, --time=<HH:MM:SS>        Walltime limit", "  -J, --job-name=<name>        Job label in queue", "  -o, --output=<path>          Stdout file (%j = jobid, %x = name)", "  -e, --error=<path>           Stderr file (defaults to --output)", ""].join(`
`), stderr: "", exitCode: u.length ? 0 : 1 };
      const o = ce(u, { nodes: 1, cpusPerTask: 1, gpusPerNode: 0, timeLimit: "00:15:00", exportAll: !1 });
      if (o.error) return { stdout: "", stderr: `sbatch: error: ${o.error}
`, exitCode: 1 };
      const b = o.rest[0], S = o.rest.slice(1);
      if (!b) return { stdout: "", stderr: `sbatch: error: No batch script specified
`, exitCode: 1 };
      const c = this.opts.fs.resolvePath(h.cwd, b);
      if (!await this.opts.fs.exists(c)) return { stdout: "", stderr: `sbatch: error: Unable to open file ${b}: No such file or directory
`, exitCode: 1 };
      const m = await this.opts.fs.readFile(c), { directives: f, hasShebang: $ } = ot(m);
      if (!$) return { stdout: "", stderr: `sbatch: error: This does not look like a batch script. The first line must start with #! followed by the path to an interpreter (e.g. #!/bin/bash).
`, exitCode: 1 };
      const i = { nodes: 1, cpusPerTask: 1, gpusPerNode: 0, timeLimit: "00:15:00", exportAll: !1 };
      for (const A of f) {
        const L = ce(A, i);
        if (L.error) return { stdout: "", stderr: `sbatch: error: in #SBATCH directive: ${L.error}
`, exitCode: 1 };
      }
      ce(u, i);
      const r = i.partition ?? this.defaultPartition().name, a = this.resolveAllocation(r, i.nodes, i.cpusPerTask, i.gpusPerNode, i.memoryMiB);
      if ("error" in a) return { stdout: "", stderr: `sbatch: error: Batch job submission failed: ${a.error}
`, exitCode: 1 };
      const l = a.nodes[0].name, x = oe(a.nodes.map((A) => A.name)), M = i.outputPattern ?? "slurm-%j.out", C = i.chdir ? this.opts.fs.resolvePath(h.cwd, i.chdir) : h.cwd, v = i.outputPattern ? ge(ie(i.outputPattern, C, this.opts.fs, { jobId: this.nextJobId, jobName: i.jobName ?? fe(c), node: l, user: this.opts.profile.user })) : C, N = this.nextJobId++, _ = i.jobName ?? fe(c), y = { jobId: N, jobName: _, node: l, user: this.opts.profile.user }, k = ie(M, C, this.opts.fs, y), P = i.errorPattern ? ie(i.errorPattern, C, this.opts.fs, y) : k, B = { id: N, name: _, user: this.opts.profile.user, partition: a.partition.name, nodes: i.nodes, cpusPerTask: i.cpusPerTask, gpusPerNode: i.gpusPerNode, memoryMiB: a.memMiB, timeLimit: i.timeLimit, scriptPath: c, workDir: C, stdoutPath: k, stderrPath: P, submittedAtMs: Date.now(), state: "PD", reason: "Priority", nodelist: x, exitCode: 0, elapsedSeconds: 0 };
      this.jobs.push(B), this.opts.onStateChange?.(), this.scheduleJobExecution(B, m, S, h.env, i.exportAll, M, i.errorPattern);
      const I = await this.opts.fs.exists(v) ? "" : `sbatch: warning: Output directory "${v}" does not exist yet — create it with "mkdir -p ${v}" or the job will fail to write logs.
`;
      return { stdout: `Submitted batch job ${N}
`, stderr: I, exitCode: 0 };
    }), w = G("srun", async (u, h) => {
      if (this.opts.onCommandInspect?.("srun"), !u.length || u.includes("--help") || u.includes("-h")) return { stdout: ["Usage: srun [options] <command> [args...]", "Examples:", "  srun --partition=gpu-a30 --gpus-per-node=1 nvidia-smi", "  srun --partition=gpu-a30 --gpus-per-node=1 --pty /bin/bash", ""].join(`
`), stderr: "", exitCode: u.length ? 0 : 1 };
      const o = { nodes: 1, cpusPerTask: 1, gpusPerNode: 0, timeLimit: "00:30:00", exportAll: !0 }, b = u.includes("--pty"), S = u.filter((I) => I !== "--pty"), c = ce(S, o);
      if (c.error) return { stdout: "", stderr: `srun: error: ${c.error}
`, exitCode: 1 };
      if (!c.rest.length) return { stdout: "", stderr: `srun: error: Missing command to execute on compute node
`, exitCode: 1 };
      const m = Number.parseInt(h.env.get("SLURM_JOB_ID") ?? "", 10), f = !b && !o.explicitPartition && !o.explicitGpus && Number.isFinite(m) ? this.jobs.find((I) => I.id === m && I.state === "R") : void 0;
      !o.explicitCpusPerTask && f && (o.cpusPerTask = f.cpusPerTask);
      const $ = o.partition ?? f?.partition ?? this.defaultPartition().name, i = this.resolveAllocation($, o.nodes, o.cpusPerTask, o.gpusPerNode, o.memoryMiB, !0, f?.id);
      if ("error" in i) return { stdout: "", stderr: `srun: error: Unable to allocate resources: ${i.error}
`, exitCode: 1 };
      const r = i.nodes[0].name, a = oe(i.nodes.map((I) => I.name)), l = this.nextJobId++;
      this.assignJobResources(l, i.nodes, o.gpusPerNode);
      const x = this.getJobVisibleGpus(l, r), M = o.chdir ? this.opts.fs.resolvePath(h.cwd, o.chdir) : h.cwd, C = {};
      if (o.exportAll) for (const [I, A] of h.env.entries()) I !== "?" && (C[I] = A);
      else C.HOME = this.opts.profile.homeDir, C.USER = this.opts.profile.user, C.LOGNAME = this.opts.profile.user, C.SHELL = "/bin/bash", C.PATH = z, C.SCRATCH = this.opts.profile.scratchDir;
      C.HOSTNAME = r, C.PWD = M, C.SLURM_CLUSTER_NAME = this.opts.profile.id, C.SLURM_JOB_ID = String(l), C.SLURM_JOBID = String(l), C.SLURM_JOB_PARTITION = i.partition.name, C.SLURM_JOB_NODELIST = a, C.SLURM_NODELIST = a, C.SLURM_NNODES = String(o.nodes), C.SLURM_CPUS_PER_TASK = String(o.cpusPerTask), C.SLURM_GPUS_ON_NODE = String(o.gpusPerNode), C.CUDA_VISIBLE_DEVICES = x, o.cpuBind && (C.SLURM_CPU_BIND = o.cpuBind);
      const v = fe(c.rest[0]), N = /* @__PURE__ */ new Set(["bash", "sh", "zsh"]), _ = c.rest.slice(1).every((I) => I === "-i" || I === "-l" || I === "--login");
      if (b && N.has(v) && _ && this.opts.onEnterInteractiveShell) {
        const I = { id: l, name: o.jobName ?? "interactive", user: this.opts.profile.user, partition: i.partition.name, nodes: o.nodes, cpusPerTask: o.cpusPerTask, gpusPerNode: o.gpusPerNode, memoryMiB: i.memMiB, timeLimit: o.timeLimit, scriptPath: c.rest.join(" "), workDir: M, stdoutPath: "(interactive pty)", stderrPath: "(interactive pty)", submittedAtMs: Date.now(), state: "R", reason: "None", nodelist: a, exitCode: 0, elapsedSeconds: 1 };
        return this.jobs.push(I), this.opts.onEnterInteractiveShell({ job: I, cwd: M, env: C }), this.opts.onStateChange?.(), { stdout: [`srun: job ${l} queued and waiting for resources`, `srun: job ${l} has been allocated resources (${a}, ${o.gpusPerNode} GPU${o.gpusPerNode === 1 ? "" : "s"})`, ""].join(`
`), stderr: "", exitCode: 0 };
      }
      const y = { id: l, name: o.jobName ?? v, user: this.opts.profile.user, partition: i.partition.name, nodes: o.nodes, cpusPerTask: o.cpusPerTask, gpusPerNode: o.gpusPerNode, memoryMiB: i.memMiB, timeLimit: o.timeLimit, scriptPath: c.rest.join(" "), workDir: M, stdoutPath: "(srun)", stderrPath: "(srun)", submittedAtMs: Date.now(), state: "R", reason: "None", nodelist: a, exitCode: 0, elapsedSeconds: 1 };
      this.jobs.push(y), this.opts.onStateChange?.();
      const k = (c.rest[0] === "bash" || c.rest[0] === "/bin/bash" || c.rest[0] === "sh" || c.rest[0] === "/bin/sh") && c.rest[1] === "-c" && typeof c.rest[2] == "string", P = c.rest.map((I) => `'${I.replace(/'/g, "'\\''")}'`).join(" "), B = await this.opts.executeOnCompute({ scriptBody: k ? c.rest[2] : P, scriptArgs: k ? c.rest.slice(4) : [], cwd: M, env: C });
      return this.clearJobResources(l), y.exitCode = B.exitCode, y.loadedModulesAtFinish = ae(B.env), y.state = B.exitCode === 0 ? "CD" : "F", y.reason = B.exitCode === 0 ? "None" : "NonZeroExitCode", this.opts.onStateChange?.(), { stdout: B.stdout, stderr: B.stderr, exitCode: B.exitCode };
    });
    return [e, s, n, t, g, p, w];
  }
}
function le(d, e) {
  return d.nodes.find((s) => s.name === e) ?? d.nodes.find((s) => s.name === d.loginHost) ?? d.nodes[0];
}
const ue = { sinfo: ["sinfo — View Slurm partitions and compute-node availability.", "  sinfo                  Show partitions, state, time limits, and nodelist", "  sinfo -N -l            List individual nodes with CPU, memory, and GPU GRES"].join(`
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
`), ...We };
function dt(d, e) {
  const s = G("hostname", async (i, r) => ({ stdout: `${r.env.get("HOSTNAME") || d.loginHost}
`, stderr: "", exitCode: 0 })), n = G("lscpu", async (i, r) => {
    e.onHardwareInspect?.("lscpu");
    const a = r.env.get("HOSTNAME") || d.loginHost, l = le(d, a), x = l.sockets * l.coresPerSocket, M = [];
    for (let v = 0; v < l.sockets; v++) {
      const N = v * l.coresPerSocket, _ = N + l.coresPerSocket - 1;
      M.push(`NUMA node${v} CPU(s):       ${N}-${_}`);
    }
    const C = l.caches ? [`L1d cache:               ${l.caches.l1d}`, `L1i cache:               ${l.caches.l1i}`, `L2 cache:                ${l.caches.l2}`, `L3 cache:                ${l.caches.l3}`] : [];
    return { stdout: ["Architecture:            x86_64", "CPU op-mode(s):          32-bit, 64-bit", `CPU(s):                  ${x}`, "Thread(s) per core:      1", `Core(s) per socket:      ${l.coresPerSocket}`, `Socket(s):               ${l.sockets}`, `NUMA node(s):            ${l.sockets}`, `Model name:              ${l.cpuModel}`, ...C, ...M, `Host role:               ${l.role === "login" ? "shared login node (no heavy compute)" : `compute node (${l.partition})`}`, ""].join(`
`), stderr: "", exitCode: 0 };
  }), t = G("free", async (i, r) => {
    e.onHardwareInspect?.("free");
    const a = i.includes("-h") || i.includes("--human"), l = r.env.get("HOSTNAME") || d.loginHost, x = le(d, l), M = x.memoryMiB, C = Math.round(M * 0.08), v = l === d.loginHost ? e.processes.reduce((P, B) => P + B.memoryMiB, 0) : 0, N = e.getNodeAllocatedMemMiB?.(x.name) ?? 0, _ = Math.min(M - 1024, C + v + N), y = Math.max(0, M - _), k = (P) => a ? `${Math.round(P / 1024)}Gi` : String(P);
    return { stdout: ["               total        used        free      shared  buff/cache   available", `Mem:       ${k(M).padStart(9)}   ${k(_).padStart(9)}   ${k(y).padStart(9)}   ${k(64).padStart(9)}   ${k(1024).padStart(9)}   ${k(y).padStart(9)}`, ""].join(`
`), stderr: "", exitCode: 0 };
  }), g = G("nvidia-smi", async (i, r) => {
    e.onHardwareInspect?.("nvidia-smi");
    const a = r.env.get("HOSTNAME") || d.loginHost, l = le(d, a);
    if (!l.gpu) return { stdout: "", stderr: ["NVIDIA-SMI has failed because it couldn't communicate with the NVIDIA driver.", `Hint: ${a} is a ${l.role} node with 0 GPUs. Submit GPU work to gpu-a30 or gpu-4090d via sbatch or srun.`, ""].join(`
`), exitCode: 9 };
    const x = r.env.get("CUDA_VISIBLE_DEVICES"), M = x !== void 0 && x !== "" ? x.split(",").map((C) => Number.parseInt(C.trim(), 10)).filter(Number.isFinite) : [];
    return M.length ? i.includes("-L") || i.includes("--list-gpus") ? { stdout: `${M.map((C, v) => `GPU ${v}: ${l.gpu.model} (UUID: GPU-${a}-0${C})`).join(`
`)}
`, stderr: "", exitCode: 0 } : { stdout: ["+-----------------------------------------------------------------------------------------+", "| NVIDIA-SMI 570.86.15              Driver Version: 570.86.15      CUDA Version: 12.8     |", "|-----------------------------------------+------------------------+----------------------+", "| GPU  Name                 Persistence-M | Bus-Id          Disp.A | Volatile Uncorr. ECC |", "| Fan  Temp   Perf          Pwr:Usage/Cap |           Memory-Usage | GPU-Util  Compute M. |", "|=========================================+========================+======================|", ...M.map((C, v) => [`|   ${String(v).padStart(1)}  ${l.gpu.model.padEnd(26)} On  |   00000000:${String(17 + v).padStart(2, "0")}:00.0 Off |                    0 |`, `| N/A   38C    P0              34W / 165W |       0MiB / ${String(l.gpu.memoryMiB).padStart(5)}MiB |      0%      Default |`, "+-----------------------------------------+------------------------+----------------------+"].join(`
`)), ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: "", stderr: `No GPU devices allocated to this job on ${a} (CUDA_VISIBLE_DEVICES is empty). Request --gpus-per-node=1 or more.
`, exitCode: 6 };
  }), p = G("ps", async () => (e.onProcessSeen?.(e.processes.map((i) => i.pid)), { stdout: ["USER         PID  %CPU   MEM COMMAND", ...e.processes.map((i) => `${i.user.padEnd(10)} ${String(i.pid).padStart(5)} ${i.cpu.toFixed(1).padStart(5)} ${String(i.memoryMiB).padStart(5)}M ${i.command}`), ""].join(`
`), stderr: "", exitCode: 0 })), w = G("kill", async (i) => {
    const r = i.filter((a) => !a.startsWith("-"));
    if (!r.length) return { stdout: "", stderr: `kill: usage: kill [-9] <pid>
`, exitCode: 1 };
    for (const a of r) {
      const l = Number.parseInt(a, 10), x = e.processes.findIndex((M) => M.pid === l);
      if (x < 0) return { stdout: "", stderr: `bash: kill: (${a}) - No such process
`, exitCode: 1 };
      if (e.processes[x].user === "root") return { stdout: "", stderr: `bash: kill: (${l}) - Operation not permitted
`, exitCode: 1 };
      e.processes.splice(x, 1), e.onProcessKilled?.(l);
    }
    return { stdout: "", stderr: "", exitCode: 0 };
  }), u = G("tldr", async (i) => {
    const r = i[0];
    if (!r) return { stdout: `Available quick references: ${Object.keys(ue).join(", ")}
Usage: tldr <command>
`, stderr: "", exitCode: 0 };
    const a = ue[r];
    return a ? { stdout: `${a}
`, stderr: "", exitCode: 0 } : { stdout: "", stderr: `No tldr entry for "${r}". Try "${r} --help" or one of: ${Object.keys(ue).join(", ")}
`, exitCode: 1 };
  }), h = G("__hpc_vec_bench", async (i, r) => {
    let a = "12.8", l = 1024;
    for (let y = 0; y < i.length; y++) {
      const k = i[y];
      if (k === "--cuda-release" && i[y + 1]) a = i[++y];
      else if ((k === "--n" || k === "-n") && i[y + 1]) l = Number.parseInt(i[++y], 10);
      else if (k.startsWith("--n=")) l = Number.parseInt(k.slice(4), 10);
      else if (k === "--help" || k === "-h") return { stdout: ["vec_bench — Simulated CUDA triad vector-bandwidth benchmark", "Usage: vec_bench --n <elements>", 'Output: CSV line "n,host,gpu,cuda,bandwidth_gbps"', "Requires an allocated GPU node (sbatch / srun with --gpus-per-node >= 1).", ""].join(`
`), stderr: "", exitCode: 0 };
    }
    const x = r.env.get("HOSTNAME") || d.loginHost, M = le(d, x);
    if (M.role === "login" || !M.gpu) return { stdout: "", stderr: `vec_bench: FATAL: cannot initialize CUDA device on ${x} (${M.role} node has no GPUs). Submit via sbatch to gpu-a30!
`, exitCode: 2 };
    if (!(r.env.get("CUDA_VISIBLE_DEVICES") ?? "").trim()) return { stdout: "", stderr: `vec_bench: FATAL: CUDA_VISIBLE_DEVICES is unset on ${x}. Did you request --gpus-per-node=1 in #SBATCH?
`, exitCode: 3 };
    if (!Number.isFinite(l) || l <= 0) return { stdout: "", stderr: `vec_bench: invalid --n value (expected positive integer).
`, exitCode: 1 };
    const C = M.gpu.model.includes("4090") ? 915 : 842, v = l / (l + 2048), N = (C * (0.22 + 0.78 * v)).toFixed(1), _ = M.gpu.model.replace(/\s+/g, "_");
    return { stdout: `${l},${x},${_},cuda-${a},${N}
`, stderr: "", exitCode: 0 };
  }), o = (i, r) => G(i, async (a, l) => {
    if (a.includes("--help") || a.includes("-h")) return { stdout: `${ue[r]}
`, stderr: "", exitCode: 0 };
    const x = a.find((C) => !C.startsWith("-") && !C.startsWith("+"));
    if (!x) return { stdout: "", stderr: `${i}: missing file operand (example: ${i} job.sh)
`, exitCode: 1 };
    if (!e.onOpenEditor) return { stdout: "", stderr: `${i}: interactive terminal editor requires an attached UI session.
`, exitCode: 1 };
    const M = await e.onOpenEditor(r, x, l.cwd);
    return M.ok ? { stdout: "", stderr: "", exitCode: 0 } : { stdout: "", stderr: `${i}: ${M.message}
`, exitCode: 1 };
  }), b = o("nano", "nano"), S = o("vim", "vim"), c = o("vi", "vim"), m = G("ssh", async (i, r) => {
    const a = i.filter((M) => !M.startsWith("-"))[0];
    if (!a || i.includes("--help")) return { stdout: `Usage: ssh [user@]<hostname>
Compute nodes only accept SSH when you hold an active Slurm allocation (pam_slurm_adopt).
`, stderr: "", exitCode: a ? 0 : 255 };
    const l = a.includes("@") ? a.split("@").at(-1) : a;
    if (!e.onAttachSshNode) return { stdout: "", stderr: `ssh: Could not resolve hostname ${l}
`, exitCode: 255 };
    const x = await e.onAttachSshNode(l, r.cwd, r.env);
    return x.ok ? { stdout: x.message ? `${x.message}
` : "", stderr: "", exitCode: 0 } : { stdout: "", stderr: `${x.message}
`, exitCode: x.exitCode ?? 255 };
  }), f = G("__hpc_compiler_stub", async (i, r) => {
    const a = i[0] ?? "gcc", l = i[1] ?? "13.2.0", x = i.slice(2);
    if (x.includes("--help") || x.includes("-h")) return { stdout: `Usage: ${a} [options] <source-file...> [-o <output>]
`, stderr: "", exitCode: 0 };
    let M, C = !1;
    const v = [], N = /* @__PURE__ */ new Set(["-I", "-L", "-l", "-D", "-U", "-arch", "-gencode", "-Xcompiler", "-std"]);
    for (let D = 0; D < x.length; D++) {
      const F = x[D];
      if (F === "-o") {
        const q = x[++D];
        if (!q) return { stdout: "", stderr: `${a}: error: missing filename after '-o'
`, exitCode: 1 };
        M = q;
      } else if (F.startsWith("-o") && F.length > 2) M = F.slice(2);
      else if (F === "-c") C = !0;
      else if (N.has(F)) D++;
      else {
        if (F.startsWith("-")) continue;
        v.push(F);
      }
    }
    if (!v.length) return { stdout: "", stderr: `${a}: fatal error: no input files
compilation terminated.
`, exitCode: 1 };
    for (const D of v) {
      const F = e.fs.resolvePath(r.cwd, D);
      if (!await e.fs.exists(F)) return { stdout: "", stderr: `${a}: error: ${D}: No such file or directory
${a}: fatal error: no input files
compilation terminated.
`, exitCode: 1 };
    }
    const _ = v[0], y = C ? `${_.replace(/\.[^./]+$/, "").split("/").at(-1) ?? "out"}.o` : "a.out", k = e.fs.resolvePath(r.cwd, M ?? y), P = k.lastIndexOf("/");
    if (P > 0 && await e.fs.mkdir(k.slice(0, P), { recursive: !0 }), C) return await e.fs.writeFile(k, `# simulated object (${a} ${l}): ${v.join(" ")}
`), { stdout: "", stderr: "", exitCode: 0 };
    const B = (await Promise.all(v.map(async (D) => e.fs.readFile(e.fs.resolvePath(r.cwd, D))))).join(`
`), I = [...B.matchAll(/printf\s*\(\s*"([^"\\]*(?:\\.[^"\\]*)*)"/g)], A = [...B.matchAll(/<<\s*"([^"\\]*(?:\\.[^"\\]*)*)"/g)], L = [...I.map((D) => D[1].replace(/\\n/g, `
`).replace(/\\t/g, "	")), ...A.map((D) => D[1].replace(/\\n/g, `
`).replace(/\\t/g, "	"))], R = a === "nvcc" || v.some((D) => D.endsWith(".cu")), U = a === "mpicc" || a === "mpicxx" || /\bMPI_Init\b/.test(B), j = ["#!/bin/bash"];
    if (R && j.push('if [ "${HOSTNAME:-login01}" = "login01" ] || [ -z "${CUDA_VISIBLE_DEVICES:-}" ]; then', '  echo "CUDA runtime error: no CUDA-capable device is detected (allocate a GPU node via srun or sbatch)" >&2', "  exit 1", "fi"), L.length) {
      const D = L.join(""), F = D.endsWith(`
`) ? D.slice(0, -1) : D;
      for (const q of F.split(`
`)) j.push(`echo ${JSON.stringify(q)}`);
    } else U ? j.push(`echo "[rank \${OMPI_COMM_WORLD_RANK:-0}/\${OMPI_COMM_WORLD_SIZE:-1} on $(hostname)] MPI binary built with ${a} (${v.join(", ")})"`) : j.push(`echo "[$(hostname)] Executed ${M ?? y} (built from ${v.join(", ")} with ${a} ${l})"`);
    return j.push(""), await e.fs.writeFile(k, j.join(`
`)), await e.fs.chmod(k, 493), { stdout: "", stderr: "", exitCode: 0 };
  }), $ = G("__hpc_mpirun", async (i, r) => {
    if (!i.length || i.includes("--help") || i.includes("-h")) return { stdout: ["mpirun (Open MPI 5.0.5) — Launch distributed MPI ranks", "Usage: mpirun [-np <ranks> | -n <ranks>] <program> [args...]", ""].join(`
`), stderr: "", exitCode: i.length ? 0 : 1 };
    let a;
    const l = [];
    for (let _ = 0; _ < i.length; _++) {
      const y = i[_];
      if (y === "--") {
        l.push(...i.slice(_ + 1));
        break;
      }
      if (!y.startsWith("-")) {
        l.push(...i.slice(_));
        break;
      }
      if ((y === "-np" || y === "-n" || y === "-c") && i[_ + 1]) a = Number.parseInt(i[++_], 10);
      else if (y.startsWith("--np=")) a = Number.parseInt(y.slice(5), 10);
      else if (y === "--oversubscribe" || y === "--bind-to" || y === "--map-by") (y === "--bind-to" || y === "--map-by") && i[_ + 1] && _++;
      else return { stdout: "", stderr: `mpirun: Error: unknown option "${y}"
`, exitCode: 1 };
    }
    if (!l.length) return { stdout: "", stderr: `mpirun: Error: no executable was specified on the command line.
`, exitCode: 1 };
    if (a !== void 0 && (!Number.isFinite(a) || a < 1 || a > 64)) return { stdout: "", stderr: `mpirun: Error: -np must be between 1 and 64.
`, exitCode: 1 };
    if (!e.execSubcommand) return { stdout: "", stderr: `mpirun: subcommand execution unavailable
`, exitCode: 1 };
    const x = Number.parseInt(r.env.get("SLURM_CPUS_PER_TASK") ?? "", 10), M = a ?? (Number.isFinite(x) && x > 0 ? Math.min(x, 8) : 2), C = {};
    for (const [_, y] of r.env.entries()) _ !== "?" && (C[_] = y);
    let v = "", N = "";
    for (let _ = 0; _ < M; _++) {
      const y = { ...C, OMPI_COMM_WORLD_SIZE: String(M), OMPI_COMM_WORLD_RANK: String(_), OMPI_COMM_WORLD_LOCAL_RANK: String(_), PMI_SIZE: String(M), PMI_RANK: String(_) }, k = await e.execSubcommand(l, r.cwd, y);
      if (v += k.stdout, N += k.stderr, k.exitCode !== 0) return { stdout: v, stderr: `${N}mpirun noticed that process rank ${_} exited on signal/code ${k.exitCode}.
`, exitCode: k.exitCode };
    }
    return { stdout: v, stderr: N, exitCode: 0 };
  });
  return [s, n, t, g, p, w, u, h, f, $, b, S, c, m];
}
const ct = "source /etc/profile.d/lmod.sh; (exit ${__HPC_PREV_EXIT:-0})", lt = 18e4;
function ke(d) {
  return `'${d.replace(/'/g, "'\\''")}'`;
}
const ut = { "/home/cadet/README.txt": ["HPC4 Cluster Playground (Simulated · Offline)", "=============================================", "", "You are on login01. Try exploring the simulated cluster:", "  sinfo                                  # View partitions (gpu-a30, gpu-4090d, cpu)", "  lscpu                                  # Check sockets, NUMA nodes, and L1d/L2/L3 caches", "  module avail                           # Inspect pre-installed Spack modules", "  sbatch examples/gpu_probe.sbatch       # Submit a batch job to gpu-a30", "  sbatch examples/gemm_roofline.sbatch   # Sweep real Wasm SIMD128 GEMM kernels onto Roofline", "  srun -p gpu-a30 -G 1 --pty /bin/bash   # Open an interactive shell on gpu01!", "  vim examples/gpu_probe.sbatch          # Edit any file with vim or nano", ""].join(`
`), "/home/cadet/examples/gpu_probe.sbatch": ["#!/bin/bash", "#SBATCH --job-name=gpu-probe", "#SBATCH --partition=gpu-a30", "#SBATCH --gpus-per-node=1", "#SBATCH --cpus-per-task=4", "#SBATCH --output=/scratch/cadet/probe-%j.out", "", "module load cuda/12.8", 'echo "Running on $(hostname) with GPUs: $CUDA_VISIBLE_DEVICES"', "nvidia-smi -L", "vec_bench --n 4096", ""].join(`
`), "/home/cadet/examples/gemm_roofline.sbatch": ["#!/bin/bash", "#SBATCH --job-name=gemm-roofline", "#SBATCH --partition=cpu", "#SBATCH --cpus-per-task=4", "#SBATCH --output=/scratch/cadet/gemm-%j.out", "", "module load gcc/13.2", 'OUT_CSV="/scratch/cadet/gemm_roofline.csv"', 'gemm_bench --csv-header > "$OUT_CSV"', "", "for k in naive_ijk reordered_ikj tiled_b32 simd128; do", '  gemm_bench --csv --kernel "$k" --n 256 --tile 32 >> "$OUT_CSV"', "done", 'cat "$OUT_CSV"', ""].join(`
`) }, pt = ["module", "ml", "sinfo", "sbatch", "squeue", "sacct", "scancel", "scontrol", "srun", "ssh", "nano", "vim", "vi", "nvidia-smi", "numactl", "perf", "stream", "stencil", "gemm_bench", "lscpu", "free", "hostname", "tldr", "ls", "cd", "pwd", "cat", "head", "tail", "grep", "awk", "sed", "sort", "uniq", "wc", "cut", "column", "diff", "mkdir", "cp", "mv", "rm", "chmod", "touch", "find", "which", "env", "export", "source", "bash", "ps", "kill", "exit", "clear"];
class mt {
  profile;
  mission;
  extraSeedFiles;
  explicitInitialCwd;
  interactiveEditors;
  fs;
  bash;
  slurm;
  gemmBridge = null;
  frames = [];
  activeEditorState = null;
  customCommands;
  slurmDelaysMs;
  storagePrefix;
  gpuOverride;
  kernelWorkerFactory;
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
    this.profile = e.profile ?? Ze, this.mission = e.mission, this.extraSeedFiles = e.seedFiles ?? {}, this.explicitInitialCwd = e.initialCwd, this.customCommands = e.customCommands ?? [], this.slurmDelaysMs = e.slurmDelaysMs ?? {}, this.storagePrefix = e.storageKeyPrefix ?? null, this.interactiveEditors = e.interactiveEditors ?? !0, this.gpuOverride = e.gpu, this.kernelWorkerFactory = e.kernelWorkerFactory, this.readyPromise = this.initialize(!0);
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
      for (const [t, g] of Object.entries(s)) t.startsWith(`${this.profile.homeDir}/`) && typeof g == "string" && (n[t] = g);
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
        const g = await this.fs.readFile(t.path);
        if (n += g.length, n > lt) break;
        s[t.path] = g;
      }
      localStorage.setItem(`${this.storagePrefix}:playground-files`, JSON.stringify(s));
    } catch {
    }
  }
  async writeSeedMap(e) {
    for (const [s, n] of Object.entries(e)) {
      const t = s.lastIndexOf("/");
      t > 0 && await this.fs.mkdir(s.slice(0, t), { recursive: !0 });
      const g = typeof n == "string" ? n : n.content;
      await this.fs.writeFile(s, g), typeof n == "object" && n.mode !== void 0 && await this.fs.chmod(s, n.mode);
    }
  }
  async initialize(e) {
    const { Bash: s, InMemoryFs: n } = await import("./bash-runtime.js");
    if (this.slurm?.reset(), this.gemmBridge?.dispose(), this.gemmBridge = null, this.activeEditorState = null, this.fs = new n(), this.processes = (this.profile.initialProcesses ?? []).map(($) => ({ ...$ })), await this.fs.mkdir(this.profile.homeDir, { recursive: !0 }), await this.fs.mkdir(this.profile.scratchDir, { recursive: !0 }), await this.fs.mkdir("/tmp", { recursive: !0 }), await tt(this.fs, this.profile), await this.fs.writeFile(`${this.profile.homeDir}/.bashrc`, ["# ~/.bashrc — sourced for interactive login shells on login01", "export EDITOR=nano", `export SCRATCH=${this.profile.scratchDir}`, ""].join(`
`)), this.mission) {
      await this.writeSeedMap(this.mission.seedFiles), await this.writeSeedMap(this.extraSeedFiles);
      const $ = this.mission.editableFile.path, i = $.slice(0, $.lastIndexOf("/"));
      i && await this.fs.mkdir(i, { recursive: !0 });
      const r = e ? this.readDraftStorage() : null;
      await this.fs.writeFile($, r ?? this.mission.editableFile.initialContent);
    } else if (await this.writeSeedMap(ut), await this.writeSeedMap(this.extraSeedFiles), e) {
      const $ = this.readPlaygroundStorage();
      $ && await this.writeSeedMap($);
    }
    let t = null;
    const g = /* @__PURE__ */ new Set();
    this.slurm = new at({ profile: this.profile, fs: this.fs, pendingDelayMs: this.slurmDelaysMs.pending, runDelayMs: this.slurmDelaysMs.run, executeOnCompute: async ({ scriptBody: $, scriptArgs: i, cwd: r, env: a }) => {
      const l = `source /etc/profile.d/lmod.sh
${i.length ? `set -- ${i.map(ke).join(" ")}` : "set --"}
${$}`;
      return this.bash.exec(l, { cwd: r, env: a, replaceEnv: !0, rawScript: !0 });
    }, onEnterInteractiveShell: ({ job: $, cwd: i, env: r }) => {
      t = { cwd: i, env: r, lastExitCode: 0, jobId: $.id, origin: "srun", partition: $.partition, gpusPerNode: $.gpusPerNode };
    }, onCancelInteractiveJob: ($) => {
      g.add($), this.frames.some((i) => i.jobId === $) && (this.frames = this.frames.filter((i, r) => r === 0 || i.jobId !== $));
    }, onStateChange: () => {
      this.notify();
    } });
    const p = async ($, i, r) => {
      const a = $.map(ke).join(" "), l = await this.bash.exec(`source /etc/profile.d/lmod.sh
${a}`, { cwd: i, env: r, replaceEnv: !0, rawScript: !0 });
      return { stdout: l.stdout, stderr: l.stderr, exitCode: l.exitCode };
    }, w = st(this.profile), u = dt(this.profile, { fs: this.fs, processes: this.processes, getNodeAllocatedMemMiB: ($) => this.slurm.getNodeAllocatedMemoryMiB($), execSubcommand: p, onOpenEditor: async ($, i, r) => {
      if (!this.interactiveEditors) return { ok: !1, message: "interactive editors are disabled in this session" };
      const a = i.replace(/^~(?=\/|$)/, this.profile.homeDir), l = this.fs.resolvePath(r, a), x = l.lastIndexOf("/"), M = x <= 0 ? "/" : l.slice(0, x);
      if (!await this.fs.exists(M)) return { ok: !1, message: `cannot open "${i}": parent directory "${M}" does not exist` };
      if (await this.fs.exists(l)) {
        if ((await this.fs.stat(l)).isDirectory) return { ok: !1, message: `"${i}" is a directory` };
        const C = await this.fs.readFile(l);
        this.activeEditorState = { kind: $, path: l, displayPath: this.formatDisplayPath(l), initialContent: C, isNewFile: !1 };
      } else this.activeEditorState = { kind: $, path: l, displayPath: this.formatDisplayPath(l), initialContent: "", isNewFile: !0 };
      return { ok: !0 };
    }, onAttachSshNode: async ($, i, r) => {
      const a = this.profile.nodes.find((v) => v.name === $);
      if (!a) return { ok: !1, exitCode: 255, message: `ssh: Could not resolve hostname ${$}: Name or service not known` };
      const l = r.get("HOSTNAME") || this.profile.loginHost;
      if ($ === l) return { ok: !0, message: `Already connected to ${$}.` };
      if (a.role === "login") {
        const v = { HOME: this.profile.homeDir, USER: this.profile.user, LOGNAME: this.profile.user, SHELL: "/bin/bash", TERM: "xterm-256color", HOSTNAME: a.name, SCRATCH: this.profile.scratchDir, PATH: z, PWD: i };
        return t = { cwd: i, env: v, lastExitCode: 0, origin: "ssh" }, { ok: !0, message: `Connected to ${a.name}. Type "exit" to return.` };
      }
      const x = this.slurm.jobs.find((v) => v.state === "R" && K(v.nodelist).includes($));
      if (!x) return { ok: !1, exitCode: 255, message: [`Access denied by pam_slurm_adopt: user ${this.profile.user} has no active jobs on node ${$}.`, `Hint: Allocate resources first with "srun --partition=${a.partition ?? "gpu-a30"} --gpus-per-node=${a.gpu ? 1 : 0} --pty /bin/bash" or "sbatch".`].join(`
`) };
      const M = this.slurm.getJobVisibleGpus(x.id, $), C = { HOME: this.profile.homeDir, USER: this.profile.user, LOGNAME: this.profile.user, SHELL: "/bin/bash", TERM: "xterm-256color", HOSTNAME: $, SCRATCH: this.profile.scratchDir, PATH: z, PWD: i, SLURM_JOB_ID: String(x.id), SLURM_JOBID: String(x.id), SLURM_JOB_PARTITION: x.partition, SLURM_JOB_NODELIST: $, SLURM_GPUS_ON_NODE: String(x.gpusPerNode), CUDA_VISIBLE_DEVICES: M };
      return t = { cwd: i, env: C, lastExitCode: 0, jobId: x.id, origin: "ssh", partition: x.partition, gpusPerNode: x.gpusPerNode }, { ok: !0, message: `Attached to ${$} via Slurm job ${x.id} (pam_slurm_adopt). Type "exit" to detach.` };
    } }), h = this.slurm.createCommands(), o = Ve(this.profile, { fs: this.fs, benchmarkRuns: this.benchmarkRuns, getNodeUsedMemoryMiB: ($) => ($ === this.profile.loginHost ? this.processes.reduce((i, r) => i + r.memoryMiB, 0) : 0) + this.slurm.getNodeAllocatedMemoryMiB($), execSubcommand: p, onBenchmarkRecorded: () => {
      this.notify();
    } });
    this.gemmBridge = Ye(this.profile, { fs: this.fs, workerFactory: this.kernelWorkerFactory, gpu: this.gpuOverride, recordBenchmarkRun: o.recordBenchmarkRun });
    const b = this.explicitInitialCwd ?? this.mission?.initialCwd ?? this.profile.homeDir;
    await this.fs.mkdir(b, { recursive: !0 });
    const S = { HOME: this.profile.homeDir, USER: this.profile.user, LOGNAME: this.profile.user, SHELL: "/bin/bash", TERM: "xterm-256color", HOSTNAME: this.profile.loginHost, SCRATCH: this.profile.scratchDir, PATH: z, PWD: b };
    this.frames = [{ cwd: b, env: S, lastExitCode: 0, origin: "login" }];
    let c = !1;
    this.markTurnStart = () => {
      c = !1;
    }, this.didTurnSurvive = () => c;
    const m = G("__hpc_turn_done", async ($) => {
      c = !0;
      const i = Number.parseInt($[0] ?? "0", 10);
      return { stdout: "", stderr: "", exitCode: Number.isFinite(i) ? i : 0 };
    });
    this.consumeFrameTransitions = () => {
      const $ = t;
      t = null;
      const i = [...g];
      return g.clear(), { pushed: $, cancelled: i };
    };
    const f = this.customCommands.map(($) => G($.name, (i, r) => $.execute(i, { cwd: r.cwd, env: r.env, stdin: String(r.stdin) })));
    this.bash = new s({ fs: this.fs, cwd: b, env: S, customCommands: [w, ...u, ...h, ...o.commands, this.gemmBridge.command, m, ...f] });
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
    return ae(this.topFrame.env);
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
    const n = s.replace(/^~(?=\/|$)/, this.profile.homeDir), t = this.fs.resolvePath(this.cwd, n), g = await this.fs.exists(t), p = g ? await this.fs.readFile(t) : "", w = { kind: e, path: t, displayPath: this.formatDisplayPath(t), initialContent: p, isNewFile: !g };
    return this.activeEditorState = w, this.notify(), w;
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
    const n = this.topFrame, t = n.env.HOSTNAME || this.profile.loginHost, g = n.cwd, p = /^(?:exit|logout)(?:\s+(\d+))?$/.exec(s);
    if (p) {
      const r = p[1] ? Number.parseInt(p[1], 10) : 0, a = await this.exitInteractiveShell(r);
      return this.commandLog.push({ command: s, host: t, cwd: g, exitCode: a.exitCode }), a;
    }
    const w = this.activeEditorState;
    this.markTurnStart();
    const u = { ...n.env, PWD: n.cwd, __HPC_PREV_EXIT: String(n.lastExitCode), BASH_HISTORY: JSON.stringify(this.history) }, h = `${ct}
${e}
__hpc_turn_done "$?"`, o = await this.bash.exec(h, { cwd: n.cwd, env: u, replaceEnv: !0, rawScript: !0 }), b = {};
    for (const [r, a] of Object.entries(o.env)) r === "?" || r === "__HPC_PREV_EXIT" || r === "BASH_HISTORY" || (b[r] = a);
    b.HOSTNAME || (b.HOSTNAME = t), b.HOME || (b.HOME = this.profile.homeDir), b.USER || (b.USER = this.profile.user), b.PATH || (b.PATH = z), n.cwd = b.PWD || n.cwd, n.env = b, n.lastExitCode = o.exitCode;
    const { pushed: S, cancelled: c } = this.consumeFrameTransitions();
    S && this.frames.push(S);
    let m = o.stdout, f = "";
    n.jobId !== void 0 && c.includes(n.jobId) && (f = `srun: Job step aborted: allocation ${n.jobId} cancelled.
`);
    const $ = /^bash: (?:syntax error:|line \d+:|execution limit|security violation)/m.test(o.stderr) || o.exitCode === 124 || o.exitCode === 126;
    if (!this.didTurnSurvive() && !$ && !S) if (this.frames.length > 1) {
      const r = await this.exitInteractiveShell(o.exitCode);
      m = `${m}${r.stdout}`;
    } else f = `${f}logout: primary ${this.profile.loginHost} session stays open (use Reset to start fresh).
`;
    if (this.commandLog.push({ command: s, host: t, cwd: g, exitCode: o.exitCode }), this.mission) {
      const r = await this.readFile(this.mission.editableFile.path);
      r !== null && this.writeDraftStorage(r);
    } else await this.persistPlaygroundStorage();
    const i = this.activeEditorState && this.activeEditorState !== w ? this.activeEditorState : void 0;
    return this.notify(), { command: e, stdout: m, stderr: `${o.stderr}${f}`, exitCode: o.exitCode, cwd: this.cwd, host: this.host, env: { ...this.env }, openedEditor: i };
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
    await this.ready(), this.mission && (this.activeEditorState?.path === this.mission.editableFile.path && (this.activeEditorState = null), await this.writeFile(this.mission.editableFile.path, this.mission.editableFile.initialContent), this.writeDraftStorage(this.mission.editableFile.initialContent), this.notify());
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
    const n = this.fs.resolvePath(this.cwd, e), t = [], g = async (p) => {
      if (t.length >= s) return;
      let w;
      try {
        w = [...await this.fs.readdir(p)].sort();
      } catch {
        return;
      }
      for (const u of w) {
        if (t.length >= s) return;
        if (u.startsWith(".")) continue;
        const h = p === "/" ? `/${u}` : `${p}/${u}`;
        try {
          const o = await this.fs.stat(h);
          o.isDirectory ? (t.push({ path: h, kind: "dir" }), await g(h)) : t.push({ path: h, kind: "file", sizeBytes: o.size });
        } catch {
        }
      }
    };
    return await g(n), t;
  }
  async complete(e, s = e.length) {
    await this.ready();
    const n = e.slice(0, s).split(/\s+/), t = n.at(-1) ?? "";
    if (n.length <= 1 && !t.includes("/")) return pt.filter((f) => f.startsWith(t)).sort();
    const g = n[0], p = n[1], w = ["avail", "list", "load", "unload", "swap", "purge", "show", "spider"], u = ["load", "add", "show", "display", "unload", "rm", "del", "swap", "switch", "avail", "av", "spider"], h = ["unload", "rm", "del"], o = ["list", "purge", "reset", "help", "-h", "--help"];
    if (g === "module" && n.length === 2) return w.filter((f) => f.startsWith(t));
    if (g === "module" && h.includes(p ?? "")) return this.loadedModules.filter((f) => f.startsWith(t));
    if (g === "module" && (p === "swap" || p === "switch") && n.length === 3) return this.loadedModules.filter((f) => f.startsWith(t));
    if (g === "module" && u.includes(p ?? "")) return this.profile.modules.map((f) => f.id).filter((f) => f.startsWith(t));
    if (g === "ml" && n.length === 2) return t.startsWith("-") ? (this.loadedModules.length ? this.loadedModules : this.profile.modules.map((f) => f.id)).map((f) => `-${f}`).filter((f) => f.startsWith(t)) : [...w, ...this.profile.modules.map((f) => f.id)].filter((f) => f.startsWith(t));
    if (g === "ml" && n.length >= 3) return o.includes(p ?? "") ? [] : h.includes(p ?? "") ? this.loadedModules.filter((f) => f.startsWith(t)) : (p === "swap" || p === "switch") && n.length === 3 ? this.loadedModules.filter((f) => f.startsWith(t)) : t.startsWith("-") && !u.includes(p ?? "") ? (this.loadedModules.length ? this.loadedModules : this.profile.modules.map((f) => f.id)).map((f) => `-${f}`).filter((f) => f.startsWith(t)) : this.profile.modules.map((f) => f.id).filter((f) => f.startsWith(t));
    if (g === "ssh" && n.length === 2) return this.profile.nodes.map((f) => f.name).filter((f) => f.startsWith(t));
    if (g === "perf" && n.length === 2) return ["stat", "list"].filter((f) => f.startsWith(t));
    if (g === "numactl" && t.startsWith("-")) return ["--hardware", "--show", "--cpunodebind=0", "--cpunodebind=1", "--membind=0", "--membind=1", "--interleave=all"].filter((f) => f.startsWith(t));
    if (g === "gemm_bench") {
      if (n.at(-2) === "-k" || n.at(-2) === "--kernel") return ["naive_ijk", "reordered_ikj", "tiled_b32", "simd128", "wgsl_naive", "wgsl_workgroup_tiled", "wgsl_coarsened_4x4"].filter((f) => f.startsWith(t));
      if (t.startsWith("-")) return ["--kernel", "--n", "--tile", "--precision", "--wgsl", "--csv", "--csv-header", "--help"].filter((f) => f.startsWith(t));
    }
    if (n.at(-2) === "-p" || n.at(-2) === "--partition") return this.profile.partitions.map((f) => f.name).filter((f) => f.startsWith(t));
    const b = t.lastIndexOf("/"), S = b >= 0 ? t.slice(0, b + 1) : "", c = b >= 0 ? t.slice(b + 1) : t, m = S ? this.fs.resolvePath(this.cwd, S.replace(/^~(?=\/|$)/, this.profile.homeDir)) : this.cwd;
    try {
      const f = await this.fs.readdir(m), $ = [];
      for (const i of f.sort()) {
        if (!c && i.startsWith(".") || !i.startsWith(c)) continue;
        const r = m === "/" ? `/${i}` : `${m}/${i}`, a = await this.fs.stat(r);
        $.push(`${S}${i}${a.isDirectory ? "/" : ""}`);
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
  dispose() {
    this.slurm?.reset(), this.gemmBridge?.dispose(), this.gemmBridge = null, this.listeners.clear();
  }
  async panels() {
    await this.ready();
    const e = await this.listTree(this.profile.homeDir, 24), s = await this.listTree(this.profile.scratchDir, 24), n = this.loadedModules, t = (this.env.PATH || z).split(":").filter(Boolean), g = this.frames.map((h) => {
      const o = h.env.HOSTNAME || this.profile.loginHost;
      return h.jobId ? `${o} (job ${h.jobId})` : o;
    }).join(" -> "), p = { kind: "table", id: "slurm-queue", title: "Slurm Jobs", subtitle: "Live sbatch & srun allocations (PD -> R -> CD / F)", columns: ["JobID", "Name", "Part", "Node", "GPUs", "State", "Exit"], rows: [...this.jobs].reverse().map((h) => ({ cells: [String(h.id), h.name, h.partition, h.nodelist, String(h.gpusPerNode * h.nodes), h.state, `${h.exitCode}:0`], tone: h.state === "CD" ? "good" : h.state === "F" || h.state === "CA" ? "bad" : "warn" })), emptyText: 'No Slurm jobs yet. Try "sbatch" or "srun -p gpu-a30 -G 1 --pty /bin/bash".' }, w = { kind: "fields", id: "shell-env", title: "Shell & Lmod State", subtitle: this.frames.length > 1 ? `Interactive compute allocation on ${this.host} (type "exit" to return to ${this.profile.loginHost})` : `Active shell on ${this.host} (sbatch jobs start a separate shell)`, fields: [{ key: "SESSION STACK", value: g, tone: this.frames.length > 1 ? "warn" : "neutral" }, { key: "HOST · CWD", value: `${this.host}:${this.cwd}`, tone: "neutral" }, { key: "LOADEDMODULES", value: n.length ? n.join(", ") : "(none loaded in active shell)", tone: n.length ? "good" : "neutral" }, { key: "CUDA_VISIBLE_DEVICES", value: this.env.CUDA_VISIBLE_DEVICES ? this.env.CUDA_VISIBLE_DEVICES : "(none on this shell)", tone: this.env.CUDA_VISIBLE_DEVICES ? "good" : "neutral" }, ...this.env.OMP_NUM_THREADS || this.env.OMP_PROC_BIND ? [{ key: "OPENMP AFFINITY", value: `OMP_NUM_THREADS=${this.env.OMP_NUM_THREADS ?? "auto"} · OMP_PROC_BIND=${this.env.OMP_PROC_BIND ?? "unset"}`, tone: this.env.OMP_PROC_BIND ? "good" : "warn" }] : [], { key: "PATH", value: t.join(":"), sub: `${t.length} search directories`, tone: "neutral" }] }, u = { kind: "tree", id: "shared-fs", title: "Shared Storage (/home & /scratch)", subtitle: "Click any file to preview, or edit via nano / vim", entries: [{ path: this.profile.homeDir, kind: "dir" }, ...e, { path: this.profile.scratchDir, kind: "dir" }, ...s] };
    if (this.benchmarkRuns.length > 0) {
      const h = this.benchmarkRuns.at(-1), o = this.profile.nodes.find((b) => b.name === h.host) ?? this.profile.nodes.find((b) => b.role === "compute") ?? this.profile.nodes[0];
      return [qe(this.benchmarkRuns, o), p, w, u];
    }
    return [p, w, u];
  }
}
export {
  z as B,
  mt as S,
  Ze as h,
  ae as p
};
