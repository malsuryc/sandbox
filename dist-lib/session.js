import { i as Le, D as Ye, a as Ze, t as Qe, c as et, v as tt, d as st, f as Ae, L as it, e as rt, g as ot, W as nt, C as at } from "./webgpu-runner.js";
function J(s, e) {
  return { name: s, trusted: !0, execute: e };
}
const Be = "__HPC_NUMA_CPUNODEBIND", le = "__HPC_NUMA_MEMBIND", fe = "__HPC_NUMA_INTERLEAVE", Ue = "__HPC_PERF_CAPTURE_ID", dt = { numactl: ["numactl — Control NUMA CPU and memory placement policy for processes.", "  numactl --hardware                           Show NUMA nodes, CPUs, RAM, and distance matrix", "  numactl --cpunodebind=0 --membind=0 <cmd>    Pin threads & pages to local NUMA node 0", "  numactl --cpunodebind=0 --membind=1 <cmd>    Force cross-socket remote DRAM reads over UPI", "  numactl --interleave=all <cmd>               Round-robin pages across all NUMA nodes"].join(`
`), perf: ["perf — Linux hardware performance counter profiler.", "  perf stat <cmd>                              Count task-clock, cycles, instructions, and cache misses", "  perf stat -e cycles,instructions,cache-references,cache-misses,LLC-load-misses <cmd>"].join(`
`), stream: ["stream — McCalpin STREAM sustainable memory bandwidth benchmark (Copy, Scale, Add, Triad).", "  OMP_NUM_THREADS=64 OMP_PROC_BIND=close stream", "  numactl --cpunodebind=0 --membind=0 stream"].join(`
`), stencil: ["stencil — Stage 1 2D 5-point FP64 Jacobi stencil benchmark with First-Touch control.", "  stencil --n 4096 --init serial               Core 0 touches all pages onto NUMA node 0 (trap!)", "  OMP_NUM_THREADS=64 OMP_PROC_BIND=close stencil --n 4096 --init parallel", "  numactl --cpunodebind=0 --membind=1 stencil 4096"].join(`
`), gemm_bench: ["gemm_bench — Real silicon Wasm SIMD128 & WebGPU WGSL GEMM Roofline benchmark (requires gcc or cuda module).", "  module load gcc/13.2 && gemm_bench -k simd128 --tile 32 -p f64 --n 256", "  perf stat -e cycles,instructions,L1-dcache-load-misses gemm_bench -k tiled_b32 --tile 128 --n 256", "  module load cuda/12.8 && gemm_bench -k wgsl_coarsened_4x4 --wgsl ~/custom.wgsl --n 256"].join(`
`) };
function ge(s) {
  const e = s.sockets * s.coresPerSocket;
  if (s.cpuModel.includes("EPYC")) return { bw1SocketGBps: 285, bw2SocketGBps: s.sockets >= 2 ? 556 : 285, bwRemoteGBps: 118, bwInterleaveGBps: s.sockets >= 2 ? 430 : 285, peakCoreGflops: 48, peakNodeGflops: e * 48, llcBytesPerSocket: 256 * 1024 * 1024, clockGhz: 3.25 };
  const i = 190, o = s.sockets >= 2 ? 372 : i;
  return { bw1SocketGBps: i, bw2SocketGBps: o, bwRemoteGBps: 88, bwInterleaveGBps: s.sockets >= 2 ? 286 : i, peakCoreGflops: 48, peakNodeGflops: e * 48, llcBytesPerSocket: 60 * 1024 * 1024, clockGhz: 3 };
}
function be(s, e) {
  return s.nodes.find((i) => i.name === e) ?? s.nodes.find((i) => i.name === s.loginHost) ?? s.nodes[0];
}
function _e(s, e) {
  const i = s.trim();
  if (!i) return { error: "empty NUMA node list" };
  if (i === "all") return { nodes: Array.from({ length: e }, (t, c) => c) };
  const o = /* @__PURE__ */ new Set();
  for (const t of i.split(",")) {
    const c = t.trim();
    if (!c) continue;
    const n = /^(\d+)-(\d+)$/.exec(c);
    if (n) {
      const u = Number.parseInt(n[1], 10), l = Number.parseInt(n[2], 10);
      if (u > l) return { error: `invalid NUMA node range "${c}"` };
      for (let r = u; r <= l; r++) {
        if (r >= e) return { error: `node argument ${r} is out of range (host has ${e} NUMA node${e === 1 ? "" : "s"}: 0${e > 1 ? `-${e - 1}` : ""})` };
        o.add(r);
      }
      continue;
    }
    if (!/^\d+$/.test(c)) return { error: `invalid NUMA node specification "${c}"` };
    const x = Number.parseInt(c, 10);
    if (x >= e) return { error: `node argument ${x} is out of range (host has ${e} NUMA node${e === 1 ? "" : "s"}: 0${e > 1 ? `-${e - 1}` : ""})` };
    o.add(x);
  }
  return o.size ? { nodes: [...o].sort((t, c) => t - c) } : { error: `empty NUMA node specification "${s}"` };
}
function pe(s, e, i) {
  const o = Math.max(2, i * 0.22), t = (i + o) / i, c = e / (e + o) * t;
  return s * Math.min(0.992, c);
}
function Re(s, e, i, o, t) {
  const c = s.sockets * s.coresPerSocket, n = Number.parseInt(i.get("SLURM_CPUS_PER_TASK") ?? "", 10), x = Number.isFinite(n) && n > 0 ? Math.min(n, c) : c, u = Number.parseInt(i.get("OMP_NUM_THREADS") ?? "", 10), l = o ?? (Number.isFinite(u) && u > 0 ? u : x), r = (i.get("OMP_PROC_BIND") ?? "").trim().toLowerCase() || "unset", $ = i.get(Be), k = i.get(le), d = i.get(fe), f = $ ? _e($, s.sockets) : null, m = f && "nodes" in f ? f.nodes : null, w = m ? m.length * s.coresPerSocket : c, S = Math.max(1, Math.min(l, x, w));
  let a;
  m ? m.length === 1 || S <= 1 ? a = [m[0]] : r === "close" && S <= s.coresPerSocket ? a = [m[0]] : a = m : s.sockets === 1 || S <= 1 ? a = [0] : r === "close" && S <= s.coresPerSocket ? a = [0] : S <= s.coresPerSocket && r !== "spread" ? a = [0] : a = Array.from({ length: s.sockets }, (C, b) => b);
  let p = "first-touch", _;
  if (k) {
    const C = _e(k, s.sockets);
    p = "membind", _ = "nodes" in C ? C.nodes : [0];
  } else if (d) {
    const C = _e(d, s.sockets);
    p = "interleave", _ = "nodes" in C ? C.nodes : Array.from({ length: s.sockets }, (b, P) => P);
  } else t === "serial" ? _ = [a[0]] : _ = [...a];
  if (s.sockets >= 2 && _.every((C) => !a.includes(C))) {
    const C = pe(e.bwRemoteGBps, S, s.coresPerSocket);
    return { requestedThreads: l, effectiveCores: S, allocCpus: x, procBind: r, cpuNodes: a, memBindMode: p, memNodes: _, achievedBandwidthGBps: Number(C.toFixed(1)), ceilingBandwidthGBps: e.bwRemoteGBps, bottleneck: "remote NUMA hop", diagnosticNote: `Cross-socket remote hop: CPUs on node ${a.join(",")} reading DRAM on node ${_.join(",")} across UPI` };
  }
  if (s.sockets >= 2 && a.length >= 2 && _.length === 1) {
    const C = pe(e.bw1SocketGBps, s.coresPerSocket, s.coresPerSocket) * 0.765;
    return { requestedThreads: l, effectiveCores: S, allocCpus: x, procBind: r, cpuNodes: a, memBindMode: p, memNodes: _, achievedBandwidthGBps: Number(C.toFixed(1)), ceilingBandwidthGBps: e.bw1SocketGBps, bottleneck: "1-socket DRAM", diagnosticNote: t === "serial" && p === "first-touch" ? `Serial first-touch trap: Core 0 faulted 100% of pages onto node ${_[0]}; Socket 1 threads stall across UPI` : `Single-socket memory bottleneck: ${S} threads across 2 sockets contending for node ${_[0]} DRAM` };
  }
  if (s.sockets >= 2 && p === "interleave" && _.length >= 2 && a.length >= 2) {
    const C = pe(e.bwInterleaveGBps, S / 2, s.coresPerSocket);
    return { requestedThreads: l, effectiveCores: S, allocCpus: x, procBind: r, cpuNodes: a, memBindMode: p, memNodes: _, achievedBandwidthGBps: Number(C.toFixed(1)), ceilingBandwidthGBps: e.bw2SocketGBps, bottleneck: "2-socket DRAM", diagnosticNote: "Page interleave active across both sockets (both IMCs active, ~50% cross-socket UPI reads)" };
  }
  if (s.sockets >= 2 && a.length >= 2 && _.length >= 2) {
    const C = r === "close" || r === "spread" || r === "true" || r === "master", b = C ? 1 : 0.83, P = pe(e.bw2SocketGBps, S / 2, s.coresPerSocket) * b, y = l > x ? ` (capped at SLURM_CPUS_PER_TASK=${x})` : C ? "" : " (set OMP_PROC_BIND=close or spread to stop OS thread drift)";
    return { requestedThreads: l, effectiveCores: S, allocCpus: x, procBind: r, cpuNodes: a, memBindMode: p, memNodes: _, achievedBandwidthGBps: Number(P.toFixed(1)), ceilingBandwidthGBps: e.bw2SocketGBps, bottleneck: "2-socket DRAM", diagnosticNote: `Dual-socket local DRAM active across nodes ${_.join(",")}${y}` };
  }
  const h = pe(e.bw1SocketGBps, S, s.coresPerSocket), g = l > x ? ` (OMP_NUM_THREADS=${l} throttled by SLURM_CPUS_PER_TASK=${x})` : "";
  return { requestedThreads: l, effectiveCores: S, allocCpus: x, procBind: r, cpuNodes: a, memBindMode: p, memNodes: _, achievedBandwidthGBps: Number(h.toFixed(1)), ceilingBandwidthGBps: e.bw1SocketGBps, bottleneck: "1-socket DRAM", diagnosticNote: `Single-socket DRAM roof on NUMA node ${_[0]}${g}` };
}
function Te(s) {
  const e = {};
  for (const [i, o] of s.entries()) i !== "?" && (e[i] = o);
  return e;
}
function te(s) {
  return Math.round(s).toLocaleString("en-US");
}
function ct(s, e) {
  let i = 0, o = 0;
  const t = /* @__PURE__ */ new Map(), c = (r, $) => {
    const k = { ...r, seq: ++i };
    e.benchmarkRuns.push(k);
    const d = $.get(Ue);
    return d && t.has(d) && t.get(d).push(k), e.onBenchmarkRecorded?.(k), k;
  }, n = J("numactl", async (r, $) => {
    const k = $.env.get("HOSTNAME") || s.loginHost, d = be(s, k);
    if (!r.length || r.includes("--help") || r.includes("-h")) return { stdout: ["usage: numactl [--hardware | -H] [--show | -s]", "               [--cpunodebind=<nodes> | -N <nodes>]", "               [--membind=<nodes> | -m <nodes>]", "               [--interleave=<nodes> | -i <nodes>]", "               [--localalloc | -l] [--] <command> [args...]", ""].join(`
`), stderr: "", exitCode: r.length ? 0 : 1 };
    if (r.includes("--hardware") || r.includes("-H")) {
      e.onHardwareInspect?.("numactl");
      const _ = Math.round(d.memoryMiB / d.sockets), h = e.getNodeUsedMemoryMiB?.(d.name) ?? 0, g = Math.round(_ * 0.08 + h / d.sockets), C = Math.max(512, _ - g), b = [`available: ${d.sockets} nodes (${d.sockets === 1 ? "0" : `0-${d.sockets - 1}`})`];
      for (let y = 0; y < d.sockets; y++) {
        const I = Array.from({ length: d.coresPerSocket }, (v, E) => y * d.coresPerSocket + E).join(" ");
        b.push(`node ${y} cpus: ${I}`), b.push(`node ${y} size: ${_} MB`), b.push(`node ${y} free: ${C} MB`);
      }
      b.push("node distances:");
      const P = `node ${Array.from({ length: d.sockets }, (y, I) => String(I).padStart(3)).join(" ")}`;
      b.push(P);
      for (let y = 0; y < d.sockets; y++) {
        const I = Array.from({ length: d.sockets }, (v, E) => String(y === E ? 10 : 21).padStart(3)).join(" ");
        b.push(`${String(y).padStart(3)}: ${I}`);
      }
      return b.push(""), { stdout: b.join(`
`), stderr: "", exitCode: 0 };
    }
    if (r.includes("--show") || r.includes("-s")) {
      e.onHardwareInspect?.("numactl");
      const _ = Array.from({ length: d.sockets }, (C, b) => b).join(" "), h = $.env.get(Be) ?? _, g = $.env.get(le) ?? _;
      return { stdout: [`policy: ${$.env.get(fe) ? "interleave" : $.env.has(le) ? "bind" : "default"}`, "preferred node: current", `cpubind: ${h}`, `membind: ${g}`, ""].join(`
`), stderr: "", exitCode: 0 };
    }
    let f, m, w, S = !1;
    const a = [];
    for (let _ = 0; _ < r.length; _++) {
      const h = r[_];
      if (h === "--") {
        a.push(...r.slice(_ + 1));
        break;
      }
      if (!h.startsWith("-")) {
        a.push(...r.slice(_));
        break;
      }
      if (h === "-N" || h === "--cpunodebind") {
        const g = r[++_];
        if (!g) return { stdout: "", stderr: `numactl: option ${h} requires an argument
`, exitCode: 1 };
        f = g;
      } else if (h.startsWith("--cpunodebind=")) f = h.slice(14);
      else if (h === "-m" || h === "--membind") {
        const g = r[++_];
        if (!g) return { stdout: "", stderr: `numactl: option ${h} requires an argument
`, exitCode: 1 };
        m = g;
      } else if (h.startsWith("--membind=")) m = h.slice(10);
      else if (h === "-i" || h === "--interleave") {
        const g = r[++_];
        if (!g) return { stdout: "", stderr: `numactl: option ${h} requires an argument
`, exitCode: 1 };
        w = g;
      } else if (h.startsWith("--interleave=")) w = h.slice(13);
      else if (h === "-l" || h === "--localalloc") S = !0;
      else return { stdout: "", stderr: `numactl: unrecognized option "${h}"
`, exitCode: 1 };
    }
    for (const [_, h] of [["--cpunodebind", f], ["--membind", m], ["--interleave", w]]) if (h !== void 0) {
      const g = _e(h, d.sockets);
      if ("error" in g) {
        const C = d.role === "login" ? `
Hint: ${k} is a single-socket login node. Allocate a dual-socket compute node with "srun -p cpu -c 64 --pty /bin/bash" or "sbatch".` : "";
        return { stdout: "", stderr: `libnuma: Warning: ${_}=${h}: ${g.error}${C}
`, exitCode: 1 };
      }
    }
    if (!a.length) return { stdout: "", stderr: `numactl: missing command to execute
`, exitCode: 1 };
    const p = Te($.env);
    return f !== void 0 && (p[Be] = f), m !== void 0 && (p[le] = m, delete p[fe]), w !== void 0 && (p[fe] = w, delete p[le]), S && (delete p[le], delete p[fe]), e.execSubcommand(a, $.cwd, p);
  }), x = J("perf", async (r, $) => {
    if (!r.length || r[0] === "--help" || r[0] === "-h") return { stdout: ["usage: perf [--version] [--help] <command> [<args>]", "", "Common perf commands in this sandbox:", "   stat        Run a command and gather hardware performance counter statistics", "   list        List symbolic hardware counter events", ""].join(`
`), stderr: "", exitCode: r.length ? 0 : 1 };
    if (r[0] === "list") return { stdout: ["List of pre-defined events (to be used in -e):", "  task-clock                                         [Software event]", "  cycles OR cpu-cycles                               [Hardware event]", "  instructions                                       [Hardware event]", "  cache-references                                   [Hardware event]", "  cache-misses                                       [Hardware event]", "  L1-dcache-loads                                    [Hardware cache event]", "  L1-dcache-load-misses                              [Hardware cache event]", "  LLC-loads                                          [Hardware cache event]", "  LLC-load-misses                                    [Hardware cache event]", "  fp_arith_inst_retired.scalar_double                [PMU event]", ""].join(`
`), stderr: "", exitCode: 0 };
    if (r[0] !== "stat") return { stdout: "", stderr: `perf: '${r[0]}' is not a supported perf subcommand in this sandbox (try "perf stat" or "perf list").
`, exitCode: 1 };
    if (r.includes("--help") || r.includes("-h")) return { stdout: ["usage: perf stat [-e <events>] [-o <file>] [--] <command> [<args>]", "Example:", "  perf stat -e cycles,instructions,cache-references,cache-misses,LLC-load-misses ./stencil 4096", ""].join(`
`), stderr: "", exitCode: 0 };
    const k = ["task-clock", "cycles", "instructions", "cache-references", "cache-misses", "LLC-load-misses"], d = [];
    let f;
    const m = [];
    for (let R = 1; R < r.length; R++) {
      const U = r[R];
      if (U === "--") {
        m.push(...r.slice(R + 1));
        break;
      }
      if (!U.startsWith("-")) {
        m.push(...r.slice(R));
        break;
      }
      if (U === "-e" || U === "--event") {
        const H = r[++R];
        if (!H) return { stdout: "", stderr: `perf stat: option -e requires event list
`, exitCode: 1 };
        for (const W of H.split(",").map((Y) => Y.trim()).filter(Boolean)) d.push(W);
      } else if (U.startsWith("--event=")) for (const H of U.slice(8).split(",").map((W) => W.trim()).filter(Boolean)) d.push(H);
      else if (U === "-o" || U === "--output") {
        const H = r[++R];
        if (!H) return { stdout: "", stderr: `perf stat: option -o requires output file
`, exitCode: 1 };
        f = H;
      } else if (U.startsWith("--output=")) f = U.slice(9);
      else if (!(U === "-d" || U === "-a")) return { stdout: "", stderr: `perf stat: unrecognized option "${U}"
`, exitCode: 1 };
    }
    if (!m.length) return { stdout: "", stderr: `perf stat: missing command to profile
`, exitCode: 1 };
    const w = d.length ? d : k, S = `cap-${++o}`;
    t.set(S, []);
    const a = Te($.env);
    a[Ue] = S;
    const p = await e.execSubcommand(m, $.cwd, a), _ = t.get(S) ?? [];
    if (t.delete(S), p.exitCode !== 0 && !_.length) return p;
    const h = $.env.get("HOSTNAME") || s.loginHost, g = be(s, h), C = ge(g), b = _.at(-1), P = b ? b.elapsedSeconds : 42e-4, y = b ? b.threads : 1, I = P * y * 1e3, v = Math.round(P * y * C.clockGhz * 1e9), E = b ? b.bottleneck === "compute" ? 2.18 : b.bottleneck === "2-socket DRAM" ? 0.94 : b.bottleneck === "1-socket DRAM" ? 0.56 : 0.34 : 1.12, B = Math.round(v * E), D = b ? b.llcLoadMisses : 14200, N = b ? b.cacheMissRatePct : 8.4, L = Math.round(D * 1.18), A = Math.max(L + 1, Math.round(L * 100 / Math.max(0.5, N))), M = Math.round(B * 0.42), T = b?.l1dLoadMisses ?? Math.max(A, Math.round(M * 0.065)), j = b ? Math.round(b.achievedGflops * P * 1e9 / 8) : 0, G = ["", ` Performance counter stats for '${m.join(" ")}':`, ""];
    for (const R of w) if (R === "task-clock") G.push(`${I.toFixed(2).padStart(18)} msec task-clock                       #    ${y.toFixed(3)} CPUs utilized`);
    else if (R === "cycles" || R === "cpu-cycles") G.push(`${te(v).padStart(18)}      ${R.padEnd(32)} #    ${C.clockGhz.toFixed(3)} GHz`);
    else if (R === "instructions") G.push(`${te(B).padStart(18)}      instructions                     #    ${E.toFixed(2)}  insn per cycle`);
    else if (R === "cache-references") G.push(`${te(A).padStart(18)}      cache-references`);
    else if (R === "cache-misses") G.push(`${te(L).padStart(18)}      cache-misses                     #   ${N.toFixed(2)}% of all cache refs`);
    else if (R === "LLC-loads") G.push(`${te(Math.round(A * 0.78)).padStart(18)}      LLC-loads`);
    else if (R === "LLC-load-misses") {
      const U = b?.bottleneck === "remote NUMA hop" ? "  (remote NUMA DRAM across UPI)" : b?.initPolicy === "serial" && b.threads > g.coresPerSocket && b.memBindMode === "first-touch" ? "  (serial first-touch -> node 0 IMC contention)" : "";
      G.push(`${te(D).padStart(18)}      LLC-load-misses${U}`);
    } else R === "L1-dcache-loads" ? G.push(`${te(M).padStart(18)}      L1-dcache-loads`) : R === "L1-dcache-load-misses" ? G.push(`${te(T).padStart(18)}      L1-dcache-load-misses`) : R === "fp_arith_inst_retired.scalar_double" ? G.push(`${te(j).padStart(18)}      fp_arith_inst_retired.scalar_double`) : G.push(`${te(Math.round(B * 0.05)).padStart(18)}      ${R}`);
    G.push(""), G.push(`       ${P.toFixed(6)} seconds time elapsed`), G.push("");
    const K = `${G.join(`
`)}
`;
    if (f) {
      const R = e.fs.resolvePath($.cwd, f), U = R.lastIndexOf("/");
      return U > 0 && await e.fs.mkdir(R.slice(0, U), { recursive: !0 }), await e.fs.writeFile(R, K), p;
    }
    return { stdout: p.stdout, stderr: `${p.stderr}${K}`, exitCode: p.exitCode };
  }), u = J("stream", async (r, $) => {
    let k = 8e7, d, f = "parallel";
    for (let N = 0; N < r.length; N++) {
      const L = r[N];
      if (L === "--help" || L === "-h") return { stdout: ["stream — McCalpin STREAM Triad Memory Bandwidth Benchmark (FP64)", "Usage: stream [--n <elements>] [--threads <num>] [--init parallel|serial]", "Default: --n 80000000 (3 arrays × 610.4 MiB = 1.83 GiB, >> LLC) · --init parallel", "Honors OMP_NUM_THREADS, OMP_PROC_BIND, and numactl bindings.", ""].join(`
`), stderr: "", exitCode: 0 };
      if ((L === "--n" || L === "-n") && r[N + 1]) k = Number.parseInt(r[++N], 10);
      else if (L.startsWith("--n=")) k = Number.parseInt(L.slice(4), 10);
      else if (L === "--threads" && r[N + 1]) d = Number.parseInt(r[++N], 10);
      else if (L.startsWith("--threads=")) d = Number.parseInt(L.slice(10), 10);
      else if (L === "--init" && r[N + 1]) {
        const A = r[++N];
        if (A !== "serial" && A !== "parallel") return { stdout: "", stderr: `stream: --init must be "serial" or "parallel" (got "${A}")
`, exitCode: 1 };
        f = A;
      } else if (L.startsWith("--init=")) {
        const A = L.slice(7);
        if (A !== "serial" && A !== "parallel") return { stdout: "", stderr: `stream: --init must be "serial" or "parallel" (got "${A}")
`, exitCode: 1 };
        f = A;
      } else if (/^\d+$/.test(L)) k = Number.parseInt(L, 10);
      else return { stdout: "", stderr: `stream: unrecognized option "${L}"
`, exitCode: 1 };
    }
    if (!Number.isFinite(k) || k < 1e4) return { stdout: "", stderr: `stream: --n must be an integer >= 10000
`, exitCode: 1 };
    const m = $.env.get("HOSTNAME") || s.loginHost, w = be(s, m);
    if (w.role === "login") return { stdout: "", stderr: `stream: refused on shared login node ${m} (1 socket, heavy benchmarks prohibited). Allocate a dual-socket compute node via "srun -p cpu -c 64 ..." or "sbatch"!
`, exitCode: 2 };
    const S = ge(w), a = Re(w, S, $.env, d, f), p = a.achievedBandwidthGBps, _ = Number((p * 0.96).toFixed(1)), h = Number((p * 0.95).toFixed(1)), g = Number((p * 0.99).toFixed(1)), C = Number((2 / 24).toFixed(4)), b = Number((p * 2 / 24).toFixed(2)), P = 24 * k, y = Number((P / (p * 1e9) * 10).toFixed(4)), I = Number((S.peakNodeGflops / a.ceilingBandwidthGBps).toFixed(2)), v = Math.round(P * 10 / 64), E = a.bottleneck === "remote NUMA hop" ? 68.4 : 54.2, B = Number.parseInt($.env.get("SLURM_JOB_ID") ?? "", 10), D = c({ kernel: "stream", label: `STREAM Triad (${a.effectiveCores}T, ${a.memBindMode === "first-touch" ? `${f}-ft` : a.memBindMode})`, host: m, jobId: Number.isFinite(B) ? B : void 0, n: k, initPolicy: f, threads: a.effectiveCores, procBind: a.procBind, cpuBindNodes: a.cpuNodes, memBindMode: a.memBindMode, memNodes: a.memNodes, arithmeticIntensity: C, achievedBandwidthGBps: p, achievedGflops: b, ceilingBandwidthGBps: a.ceilingBandwidthGBps, peakComputeGflops: S.peakNodeGflops, ridgeIntensity: I, bottleneck: a.bottleneck, elapsedSeconds: y, llcLoadMisses: v, cacheMissRatePct: E }, $.env);
    return { stdout: ["-----------------------------------------------------------------", `STREAM version 5.10 · host=${m} (${w.sockets}S × ${w.coresPerSocket}C ${w.cpuModel})`, `Array size = ${k} (elements) · Working set = ${(k * 24 / (1024 * 1024)).toFixed(1)} MiB`, `Threads = ${a.effectiveCores} (OMP_PROC_BIND=${a.procBind}) · CPU nodes=[${a.cpuNodes.join(",")}] · Mem nodes=[${a.memNodes.join(",")}] (${a.memBindMode === "first-touch" ? `${f} first-touch` : a.memBindMode})`, "-----------------------------------------------------------------", "Function    Best Rate GB/s  Avg time     Min time     Max time", `Copy:       ${_.toFixed(1).padStart(12)}     ${(16 * k / (_ * 1e9)).toFixed(5)}      ${(16 * k / (_ * 1e9)).toFixed(5)}      ${(16 * k / (_ * 1e9) * 1.03).toFixed(5)}`, `Scale:      ${h.toFixed(1).padStart(12)}     ${(16 * k / (h * 1e9)).toFixed(5)}      ${(16 * k / (h * 1e9)).toFixed(5)}      ${(16 * k / (h * 1e9) * 1.03).toFixed(5)}`, `Add:        ${g.toFixed(1).padStart(12)}     ${(24 * k / (g * 1e9)).toFixed(5)}      ${(24 * k / (g * 1e9)).toFixed(5)}      ${(24 * k / (g * 1e9) * 1.03).toFixed(5)}`, `Triad:      ${p.toFixed(1).padStart(12)}     ${(24 * k / (p * 1e9)).toFixed(5)}      ${(24 * k / (p * 1e9)).toFixed(5)}      ${(24 * k / (p * 1e9) * 1.03).toFixed(5)}`, "-----------------------------------------------------------------", `Roofline: I=${D.arithmeticIntensity.toFixed(3)} FLOP/B | Triad=${D.achievedBandwidthGBps.toFixed(1)} GB/s (${D.achievedGflops.toFixed(1)} GFLOP/s) | Ridge Ib=${D.ridgeIntensity.toFixed(2)} FLOP/B | Bottleneck: ${D.bottleneck}`, "Solution Validates: avg error less than 1.0e-13 on all three arrays [PASS]", ""].join(`
`), stderr: "", exitCode: 0 };
  }), l = J("stencil", async (r, $) => {
    let k = 4096, d = 50, f = "serial", m;
    for (let M = 0; M < r.length; M++) {
      const T = r[M];
      if (T === "--help" || T === "-h") return { stdout: ["stencil — Stage 1 2D 5-point FP64 stencil benchmark (u_next = 5pt(u))", "Usage: stencil [--n <grid_dim>] [--init serial|parallel] [--steps <iters>] [--threads <num>]", "       stencil <grid_dim> [--init serial|parallel]", "", "Options:", "  --n <dim>               Grid size N×N (default: 4096 -> 268.4 MiB working set > LLC)", "  --init serial|parallel  Page initialization policy (default: serial on Core 0!)", "  --steps <iters>         Time steps (default: 50)", "  --threads <num>         Override OMP_NUM_THREADS", ""].join(`
`), stderr: "", exitCode: 0 };
      if ((T === "--n" || T === "-n") && r[M + 1]) k = Number.parseInt(r[++M], 10);
      else if (T.startsWith("--n=")) k = Number.parseInt(T.slice(4), 10);
      else if (T === "--init" && r[M + 1]) {
        const j = r[++M];
        if (j !== "serial" && j !== "parallel") return { stdout: "", stderr: `stencil: --init must be "serial" or "parallel" (got "${j}")
`, exitCode: 1 };
        f = j;
      } else if (T.startsWith("--init=")) {
        const j = T.slice(7);
        if (j !== "serial" && j !== "parallel") return { stdout: "", stderr: `stencil: --init must be "serial" or "parallel" (got "${j}")
`, exitCode: 1 };
        f = j;
      } else if (T === "--steps" && r[M + 1]) d = Number.parseInt(r[++M], 10);
      else if (T.startsWith("--steps=")) d = Number.parseInt(T.slice(8), 10);
      else if (T === "--threads" && r[M + 1]) m = Number.parseInt(r[++M], 10);
      else if (T.startsWith("--threads=")) m = Number.parseInt(T.slice(10), 10);
      else if (/^\d+$/.test(T)) k = Number.parseInt(T, 10);
      else return { stdout: "", stderr: `stencil: unrecognized option "${T}"
`, exitCode: 1 };
    }
    if (!Number.isFinite(k) || k < 64 || k > 65536) return { stdout: "", stderr: `stencil: grid dimension N must be between 64 and 65536
`, exitCode: 1 };
    if (!Number.isFinite(d) || d < 1 || d > 5e3) return { stdout: "", stderr: `stencil: --steps must be between 1 and 5000
`, exitCode: 1 };
    const w = $.env.get("HOSTNAME") || s.loginHost, S = be(s, w);
    if (S.role === "login") return { stdout: "", stderr: `stencil: refused on shared login node ${w} (1 socket, heavy benchmarks prohibited). Allocate a dual-socket compute node via "srun -p cpu -c 64 ..." or "sbatch"!
`, exitCode: 2 };
    const a = ge(S), p = Re(S, a, $.env, m, f), _ = 2 * k * k * 8, h = p.cpuNodes.length * a.llcBytesPerSocket, g = _ <= h * 0.75, C = 6 * k * k * d;
    let b, P, y, I, v, E, B;
    if (g) {
      const M = _ * 2;
      b = Number((C / M).toFixed(2));
      const T = p.effectiveCores * a.peakCoreGflops;
      y = Number((T * 0.56).toFixed(2)), P = Number((y / b).toFixed(1)), I = "compute", v = Math.max(1024, Math.round(M / 64)), E = 1.8, B = `Cache-resident working set (${(_ / (1024 * 1024)).toFixed(1)} MiB <= LLC): operational intensity jumped past ridge into compute regime`;
    } else {
      const M = 24 * k * k * d;
      b = 0.25, P = Number((p.achievedBandwidthGBps * 0.985).toFixed(1)), y = Number((P * b).toFixed(2)), I = p.bottleneck, v = Math.round(M / 64), E = I === "remote NUMA hop" ? 64.8 : f === "serial" && p.effectiveCores > S.coresPerSocket && p.memBindMode === "first-touch" ? 52.4 : 38.6, B = p.diagnosticNote;
    }
    const D = Number((C / (y * 1e9)).toFixed(4)), N = Number((a.peakNodeGflops / p.ceilingBandwidthGBps).toFixed(2)), L = Number.parseInt($.env.get("SLURM_JOB_ID") ?? "", 10), A = c({ kernel: "stencil", label: `stencil N=${k} (${p.effectiveCores}T, ${p.memBindMode === "first-touch" ? `${f}-ft` : p.memBindMode})`, host: w, jobId: Number.isFinite(L) ? L : void 0, n: k, initPolicy: f, threads: p.effectiveCores, procBind: p.procBind, cpuBindNodes: p.cpuNodes, memBindMode: p.memBindMode, memNodes: p.memNodes, arithmeticIntensity: b, achievedBandwidthGBps: P, achievedGflops: y, ceilingBandwidthGBps: p.ceilingBandwidthGBps, peakComputeGflops: a.peakNodeGflops, ridgeIntensity: N, bottleneck: I, elapsedSeconds: D, llcLoadMisses: v, cacheMissRatePct: E }, $.env);
    return { stdout: [`stencil_2d_5pt: host=${w} grid=${k}x${k} steps=${d} working_set=${(_ / (1024 * 1024)).toFixed(1)} MiB`, `placement: threads=${p.effectiveCores} proc_bind=${p.procBind} init=${f} cpu_nodes=[${p.cpuNodes.join(",")}] mem_nodes=[${p.memNodes.join(",")}] mode=${p.memBindMode}`, `metrics: elapsed_s=${D.toFixed(4)} bandwidth_gbps=${A.achievedBandwidthGBps.toFixed(1)} gflops=${A.achievedGflops.toFixed(2)} intensity=${A.arithmeticIntensity.toFixed(3)} FLOP/B`, `roofline: ceiling_bw=${A.ceilingBandwidthGBps.toFixed(1)} GB/s peak_fp64=${A.peakComputeGflops.toFixed(0)} GFLOP/s ridge_ib=${A.ridgeIntensity.toFixed(2)} FLOP/B bottleneck="${A.bottleneck}"`, `diagnosis: ${B}`, "verification: max_rel_error=8.4e-16 [PASS]", ""].join(`
`), stderr: "", exitCode: 0 };
  });
  return { commands: [n, x, u, l], recordBenchmarkRun: c };
}
function Me(s) {
  switch (s) {
    case "remote NUMA hop":
      return "bad";
    case "1-socket DRAM":
      return "warn";
    case "2-socket DRAM":
    case "compute":
      return "good";
  }
}
function lt(s, e) {
  const i = ge(e), o = s.at(-1), t = s.slice(-6), c = t.reduce((v, E) => Math.min(v, E.achievedGflops), 4) < 4 ? 1 : 4, n = Math.log2(0.0625), x = Math.log2(64), u = Math.log2(c), l = Math.log2(4096), r = 38, $ = 14, k = 16, d = 26, f = 360 - r - $, m = 192 - k - d, w = (v) => {
    const E = Math.max(0.0625, Math.min(64, v)), B = (Math.log2(E) - n) / (x - n);
    return Number((r + B * f).toFixed(1));
  }, S = (v) => {
    const E = Math.max(c, Math.min(4096, v)), B = (Math.log2(E) - u) / (l - u);
    return Number((k + (1 - B) * m).toFixed(1));
  }, a = (v, E) => {
    const B = E / v, D = w(0.0625), N = S(0.0625 * v), L = w(B), A = S(E), M = w(64);
    return `${D},${N} ${L},${A} ${M},${A}`;
  }, p = i.peakNodeGflops / i.bw2SocketGBps, _ = w(p), h = S(i.peakNodeGflops), g = [0.083, 0.25, 1, 8, 32], C = c === 1 ? [2, 16, 64, 256, 1024, 3072] : [16, 64, 256, 1024, 3072], b = { "remote NUMA hop": "var(--coral)", "1-socket DRAM": "var(--amber)", "2-socket DRAM": "var(--green)", compute: "var(--blue)" }, P = [...g.map((v) => {
    const E = w(v), B = v < 1 ? v.toFixed((v < 0.1, 2)).replace(/0+$/, "").replace(/\.$/, "") : String(v);
    return `<line x1="${E}" y1="${k}" x2="${E}" y2="${k + m}" stroke="var(--line)" stroke-width="0.75" />
        <text x="${E}" y="${k + m + 12}" text-anchor="middle" font-size="8.5" fill="var(--muted)" font-family="var(--mono)">${B}</text>`;
  }), ...C.map((v) => {
    const E = S(v);
    return `<line x1="${r}" y1="${E}" x2="${r + f}" y2="${E}" stroke="var(--line)" stroke-width="0.75" />
        <text x="${r - 4}" y="${E + 3}" text-anchor="end" font-size="8.5" fill="var(--muted)" font-family="var(--mono)">${v}</text>`;
  })].join(""), y = t.map((v) => {
    const E = w(v.arithmeticIntensity), B = S(v.achievedGflops), D = v.seq === o.seq, N = b[v.bottleneck];
    return `<g>
        ${D ? `<circle cx="${E}" cy="${B}" r="8" fill="none" stroke="${N}" stroke-width="1.4" opacity="0.65" />` : ""}
        <circle cx="${E}" cy="${B}" r="${D ? 4.6 : 3.6}" fill="${N}" stroke="var(--surface)" stroke-width="1.1" />
        <text x="${E + 6}" y="${B - 4}" font-size="8.5" font-weight="600" fill="var(--ink)" font-family="var(--mono)">#${v.seq}</text>
      </g>`;
  }).join(""), I = `<svg viewBox="0 0 360 192" role="img" aria-label="Log-log Roofline chart of Stage 1 benchmark runs">
    <rect x="${r}" y="${k}" width="${f}" height="${m}" fill="var(--surface-subtle)" stroke="var(--line)" stroke-width="1" />
    ${P}
    <line x1="${_}" y1="${h}" x2="${_}" y2="${k + m}" stroke="var(--blue)" stroke-width="1" stroke-dasharray="3 2" opacity="0.7" />
    <text x="${_ + 3}" y="${k + m - 4}" font-size="8" fill="var(--blue)" font-family="var(--mono)">Ib=${p.toFixed(1)}</text>
    ${e.sockets >= 2 ? `<polyline points="${a(i.bwRemoteGBps, i.peakNodeGflops / 2)}" fill="none" stroke="var(--coral)" stroke-width="1.25" stroke-dasharray="3 2" />
           <polyline points="${a(i.bw1SocketGBps, i.peakNodeGflops / 2)}" fill="none" stroke="var(--amber)" stroke-width="1.35" stroke-dasharray="4 2" />` : ""}
    <polyline points="${a(i.bw2SocketGBps, i.peakNodeGflops)}" fill="none" stroke="var(--green)" stroke-width="1.9" />
    <text x="${r + 5}" y="${k + 11}" font-size="8" fill="var(--green)" font-family="var(--mono)">2S ${i.bw2SocketGBps.toFixed(0)} GB/s · Peak ${i.peakNodeGflops.toFixed(0)} GF/s</text>
    ${e.sockets >= 2 ? `<text x="${r + 5}" y="${k + 21}" font-size="7.8" fill="var(--amber)" font-family="var(--mono)">1S ${i.bw1SocketGBps.toFixed(0)} GB/s · UPI ${i.bwRemoteGBps.toFixed(0)} GB/s</text>` : ""}
    ${y}
    <text x="${r + f / 2}" y="189" text-anchor="middle" font-size="8.5" fill="var(--muted)" font-family="var(--mono)">Arithmetic Intensity I (FLOP / byte)</text>
  </svg>`;
  return { kind: "svg", id: "stage1-roofline", title: "Stage 1 Roofline & NUMA Telemetry", subtitle: `Host ${o.host} · Ridge Ib = ${(i.peakNodeGflops / i.bw2SocketGBps).toFixed(2)} FLOP/B`, svg: I, metrics: [{ key: `LATEST (#${o.seq})`, value: `${o.achievedBandwidthGBps.toFixed(1)} GB/s · ${o.achievedGflops.toFixed(1)} GF/s`, tone: Me(o.bottleneck) }, { key: "BOTTLENECK", value: o.bottleneck, tone: Me(o.bottleneck) }], columns: ["#", "Run", "I", "GB/s", "GF/s", "Limit"], rows: [...t].reverse().map((v) => ({ cells: [`#${v.seq}`, v.kernel === "stream" ? `stream (${v.threads}T)` : v.kernel === "gemm" ? v.label : `stencil ${v.n} (${v.memBindMode === "first-touch" ? `${v.initPolicy?.[0] ?? "s"}-ft` : v.memBindMode.slice(0, 4)})`, v.arithmeticIntensity.toFixed(2), v.achievedBandwidthGBps.toFixed(1), v.achievedGflops.toFixed(1), v.bottleneck], tone: Me(v.bottleneck) })) };
}
const ut = "kernel,precision,n,tile,host,backend,median_ms,stddev_ms,gflops,intensity_flop_byte,rel_error,verified", pt = { naive: "naive_ijk", naive_ijk: "naive_ijk", ikj: "reordered_ikj", reordered_ikj: "reordered_ikj", tiled: "tiled_b32", tiled_b32: "tiled_b32", simd: "simd128", simd128: "simd128", wgsl_naive: "wgsl_naive", wgsl_tiled: "wgsl_workgroup_tiled", wgsl_workgroup_tiled: "wgsl_workgroup_tiled", wgsl_4x4: "wgsl_coarsened_4x4", wgsl_coarsened_4x4: "wgsl_coarsened_4x4" };
function ht(s) {
  return s === "wgsl_naive" || s === "wgsl_workgroup_tiled" || s === "wgsl_coarsened_4x4";
}
function mt(s, e) {
  return s.nodes.find((i) => i.name === e) ?? s.nodes.find((i) => i.name === s.loginHost) ?? s.nodes[0];
}
function ft(s, e) {
  let i = null, o = null;
  const t = /* @__PURE__ */ new Map(), c = () => (i || (i = new at({ workerFactory: e.workerFactory, calibrateBandwidth: !1 })), i), n = () => (o || (o = new nt({ gpu: e.gpu })), o), x = (u) => {
    const l = t.get(u);
    if (l) return l;
    const { a: r, b: $ } = rt(u), k = ot(r, $, u), d = { a: r, b: $, refF64: k };
    return t.set(u, d), d;
  };
  return { command: J("__hpc_gemm_bench", async (u, l) => {
    let r = "gcc-13.2", $ = "naive_ijk", k, d = 256, f = 32, m = 1, w = 5, S, a = !1, p = !1;
    for (let O = 0; O < u.length; O++) {
      const F = u[O];
      if (F === "--help" || F === "-h") return { stdout: ["gemm_bench — Freestanding Wasm SIMD128 & WebGPU WGSL dense GEMM micro-benchmark", "Usage: gemm_bench [options]", "", "Options:", "  -k, --kernel <id>        naive_ijk | reordered_ikj | tiled_b32 | simd128 |", "                           wgsl_naive | wgsl_workgroup_tiled | wgsl_coarsened_4x4", "  -n, --n <size>           Matrix dimension N in [16..1024] (default: 256)", "  -b, --tile <B>           CPU cache block size B in {8,16,32,64,128} (default: 32)", "  -p, --precision <prec>   f64 | f32 (default: f64 for CPU, f32 for WGSL)", "      --wgsl <path>        Compile & benchmark a custom .wgsl shader file on GPU", "      --runs <count>       Timed runs >= 5 (default: 5)", "      --warmup <count>     Warmup runs >= 1 (default: 1)", "      --csv-header         Print CSV header row and exit", "      --csv                Emit single verified CSV row for batch sweeps", "      --strict-gpu         Require browser WebGPU hardware (disable fallback)", ""].join(`
`), stderr: "", exitCode: 0 };
      if (F === "--csv-header") return { stdout: `${ut}
`, stderr: "", exitCode: 0 };
      if (F === "--csv") a = !0;
      else if (F === "--strict-gpu") p = !0;
      else if (F === "--toolchain" && u[O + 1]) r = u[++O];
      else if ((F === "-k" || F === "--kernel") && u[O + 1]) $ = u[++O];
      else if (F.startsWith("--kernel=")) $ = F.slice(9);
      else if ((F === "-n" || F === "--n") && u[O + 1]) d = Number.parseInt(u[++O], 10);
      else if (F.startsWith("--n=")) d = Number.parseInt(F.slice(4), 10);
      else if ((F === "-b" || F === "--tile") && u[O + 1]) f = Number.parseInt(u[++O], 10);
      else if (F.startsWith("--tile=")) f = Number.parseInt(F.slice(7), 10);
      else if ((F === "-p" || F === "--precision") && u[O + 1]) {
        const z = u[++O].toLowerCase();
        if (z !== "f64" && z !== "f32") return { stdout: "", stderr: `gemm_bench: invalid precision "${z}" (expected f64 or f32)
`, exitCode: 1 };
        k = z;
      } else if (F.startsWith("--precision=")) {
        const z = F.slice(12).toLowerCase();
        if (z !== "f64" && z !== "f32") return { stdout: "", stderr: `gemm_bench: invalid precision "${z}" (expected f64 or f32)
`, exitCode: 1 };
        k = z;
      } else if (F === "--wgsl" && u[O + 1]) S = u[++O];
      else if (F.startsWith("--wgsl=")) S = F.slice(7);
      else if (F === "--runs" && u[O + 1]) w = Math.max(5, Number.parseInt(u[++O], 10) || 5);
      else if (F === "--warmup" && u[O + 1]) m = Math.max(1, Number.parseInt(u[++O], 10) || 1);
      else return { stdout: "", stderr: `gemm_bench: unrecognized option "${F}" (try "gemm_bench --help")
`, exitCode: 1 };
    }
    const _ = l.env.get("HOSTNAME") || s.loginHost, h = mt(s, _);
    if (h.role === "login") return { stdout: "", stderr: [`gemm_bench: refused on shared login node ${_} to protect interactive SSH users.`, 'Hint: Allocate a compute node with "srun -p cpu -c 4 ..." or "srun -p gpu-a30 -G 1 ..." or "sbatch"!', ""].join(`
`), exitCode: 2 };
    const g = pt[$];
    if (!g) return { stdout: "", stderr: `gemm_bench: unknown kernel "${$}". Supported: naive_ijk, reordered_ikj, tiled_b32, simd128, wgsl_naive, wgsl_workgroup_tiled, wgsl_coarsened_4x4
`, exitCode: 1 };
    if (!Number.isFinite(d) || d < 16 || d > 1024) return { stdout: "", stderr: `gemm_bench: --n must be an integer between 16 and 1024
`, exitCode: 1 };
    if (!Le.includes(f)) return { stdout: "", stderr: `gemm_bench: --tile must be one of ${Le.join(", ")}
`, exitCode: 1 };
    const C = ht(g);
    if (!C && S) return { stdout: "", stderr: `gemm_bench: --wgsl requires a GPU WGSL kernel (e.g. --kernel wgsl_workgroup_tiled)
`, exitCode: 1 };
    if (C) {
      const O = (l.env.get("LOADEDMODULES") ?? "").split(":").filter(Boolean);
      if (!(r.startsWith("cuda-") || O.some((z) => z.startsWith("cuda/")))) return { stdout: "", stderr: `gemm_bench: GPU kernel "${g}" requires a CUDA toolkit module (run "module load cuda/12.8").
`, exitCode: 1 };
      const F = l.env.get("CUDA_VISIBLE_DEVICES") ?? "";
      if (!h.gpu || !F.trim()) return { stdout: "", stderr: `gemm_bench: GPU kernel "${g}" requires an active GPU allocation on ${_} (request --gpus-per-node=1 on gpu-a30 or gpu-4090d).
`, exitCode: 1 };
      if (k === "f64") return { stdout: "", stderr: `gemm_bench: WebGPU WGSL kernel "${g}" supports --precision f32 only.
`, exitCode: 1 };
    }
    const b = C ? "f32" : k ?? "f64", P = x(d);
    let y;
    if (C) if (S) {
      const O = S.replace(/^~(?=\/|$)/, s.homeDir), F = e.fs.resolvePath(l.cwd, O);
      if (!await e.fs.exists(F)) return { stdout: "", stderr: `gemm_bench: cannot read WGSL shader "${S}": No such file or directory
`, exitCode: 1 };
      y = await e.fs.readFile(F);
    } else y = Ye[g];
    let I, v, E;
    if (C) {
      const O = n(), F = await O.probe();
      if (F.available) try {
        const z = await O.run({ wgslSource: y, n: d, aF64: P.a, bF64: P.b, warmupRuns: m, timedRuns: w });
        I = z.cOutput, v = z.samplesMs, E = "webgpu-device";
      } catch (z) {
        return { stdout: "", stderr: `gemm_bench: ${z instanceof Ze || z instanceof Error ? z.message : String(z)}
`, exitCode: 1 };
      }
      else {
        if (p) return { stdout: "", stderr: `gemm_bench: WebGPU hardware required (--strict-gpu): ${F.reason ?? "navigator.gpu unavailable"}
`, exitCode: 1 };
        if (!/@compute\b/.test(y) || /\bSYNTAX_ERROR\b/.test(y)) return { stdout: "", stderr: `gemm_bench: WGSL compile error: missing @compute entry point or invalid WGSL syntax
`, exitCode: 1 };
        const z = Qe(y);
        I = (await c().run({ kernelId: "simd128", precision: "f32", n: d, tileSize: 32, aF64: P.a, bF64: P.b, warmupRuns: 1, timedRuns: 5 })).cOutput;
        const ee = (h.gpu?.model ?? "").includes("4090") ? 3600 : 1850, Ce = /\bvar\s*<\s*workgroup\s*>/.test(y) ? z.threadCoarsening >= 4 ? 0.72 : 0.38 : 0.085, $e = ee * Ce, X = 2 * d * d * d, ie = Math.max(0.02, X / ($e * 1e6));
        v = [ie * 1.02, ie * 0.99, ie, ie * 1.01, ie], E = "webgpu-fallback";
      }
    } else {
      const O = await c().run({ kernelId: g, precision: b, n: d, tileSize: f, aF64: P.a, bF64: P.b, warmupRuns: m, timedRuns: w });
      I = O.cOutput, v = O.samplesMs, E = "wasm32-simd128";
    }
    const B = et(v, d, m), D = tt(I, P.refF64, b), { layout: N, effectiveBytes: L, arithmeticIntensity: A } = st(g, b, d, { tileSize: f, wgslSource: y }), M = ge(h), T = M.peakCoreGflops / M.bw1SocketGBps, j = (C ? N.localityPattern !== "global-vram-naive" : A >= Math.max(1.5, T * 5) && N.localityPattern !== "l1-spill-to-l2") ? "compute" : "1-socket DRAM", G = Number((B.gflops / Math.max(0.05, A)).toFixed(1)), K = Number((B.medianMs / 1e3).toFixed(6)), R = N.localityPattern === "strided-cache-thrash" ? d * d * d : Math.max(256, Math.round(L / 64)), U = N.totalFootprintBytes > M.llcBytesPerSocket ? Math.round(L / 64) : Math.max(128, Math.round(N.totalFootprintBytes / 64)), H = N.localityPattern === "strided-cache-thrash" ? 71.4 : N.localityPattern === "l1-spill-to-l2" ? 28.6 : N.localityPattern === "unit-stride-stream" ? 14.2 : 2.4, W = Number.parseInt(l.env.get("SLURM_JOB_ID") ?? "", 10), Y = g === "tiled_b32" && f !== 32 ? `tiled_b${f}` : g === "simd128" && f !== 32 ? `simd128_b${f}` : g;
    e.recordBenchmarkRun({ kernel: "gemm", label: `${Y} (${b.toUpperCase()} N=${d})`, host: _, jobId: Number.isFinite(W) ? W : void 0, n: d, threads: 1, procBind: "close", cpuBindNodes: [0], memBindMode: "first-touch", memNodes: [0], arithmeticIntensity: Number(A.toFixed(2)), achievedBandwidthGBps: G, achievedGflops: Number(B.gflops.toFixed(2)), ceilingBandwidthGBps: M.bw1SocketGBps, peakComputeGflops: C ? 1850 : M.peakCoreGflops * (b === "f32" ? 2 : 1), ridgeIntensity: Number(T.toFixed(2)), bottleneck: j, elapsedSeconds: K, llcLoadMisses: U, l1dLoadMisses: R, cacheMissRatePct: H, gemmKernelId: g, precision: b, tileSize: C ? void 0 : f, frobeniusRelError: D.frobeniusRelError, executionBackend: E }, l.env);
    const Z = C ? `${N.tileShape.split(" ")[0]}` : String(f);
    return a ? { stdout: `${[Y, b, String(d), Z, _, E, B.medianMs.toFixed(3), B.stdDevMs.toFixed(3), B.gflops.toFixed(2), A.toFixed(2), D.frobeniusRelError.toExponential(3), D.passed ? "PASS" : "FAIL"].join(",")}
`, stderr: "", exitCode: D.passed ? 0 : 1 } : { stdout: [`gemm_bench: kernel=${Y} precision=${b} n=${d} tile=${C ? N.tileShape : `${f}x${f}`} host=${_} backend=${E}`, `timing: warmup=${m} runs=${B.timedRuns} median_ms=${B.medianMs.toFixed(3)} stddev_ms=${B.stdDevMs.toFixed(3)} gflops=${B.gflops.toFixed(2)} intensity=${A.toFixed(2)} FLOP/B`, `locality: pattern=${N.localityPattern} working_set=${N.tileWorkingSetBytes > 0 ? Ae(N.tileWorkingSetBytes) : Ae(N.totalFootprintBytes)}${N.tileWorkingSetBytes > it && !C ? " [L1d SPILL -> L2]" : ""} bottleneck="${j}"`, `verification: frobenius_rel_error=${D.frobeniusRelError.toExponential(3)} threshold=${D.threshold.toExponential(0)} [${D.passed ? "PASS" : "FAIL"}]`, ""].join(`
`), stderr: "", exitCode: D.passed ? 0 : 1 };
  }), dispose() {
    i?.dispose(), i = null, o?.dispose(), o = null, t.clear();
  } };
}
const gt = { id: "hpc4-sandbox", name: "HPC4 Teaching Sandbox (Simulated)", loginHost: "login01", user: "cadet", homeDir: "/home/cadet", scratchDir: "/scratch/cadet", mounts: [{ path: "/home/cadet", label: "/home/cadet", filesystem: "nfs-home:/export/home/cadet", sizeGiB: 200, softQuotaGiB: 190, baseUsedGiB: 142, baseUsedInodes: 49420, inodeSoftLimit: 49500, inodeHardLimit: 5e4, quotaSummary: "200 GB · 50k inode cap · backed up (14d)", retentionSummary: "Keep source code, configs, sbatch scripts, and compact summaries here; never dump checkpoint shards." }, { path: "/scratch/cadet", label: "/scratch/cadet", filesystem: "lustre:/scratch/cadet", sizeGiB: 500, softQuotaGiB: 480, baseUsedGiB: 18, baseUsedInodes: 1240, inodeSoftLimit: 18e5, inodeHardLimit: 2e6, quotaSummary: "500 GB · 2.0M inodes · parallel Lustre scratch", retentionSummary: "60-day inactivity purge, not backed up. Stream checkpoints, logs, & large datasets here." }, { path: "/opt/spack", label: "/opt/spack", filesystem: "cvmfs:/opt/spack", sizeGiB: 500, baseUsedGiB: 320, baseUsedInodes: 41e4, inodeHardLimit: 2e6, readOnly: !0, quotaSummary: "Read-only shared Spack binary cache", retentionSummary: "Pre-built compilers, MPI, and CUDA toolkits inspected with spack find -p and activated via Lmod." }], nodes: [{ name: "login01", role: "login", cpuModel: "Intel(R) Xeon(R) Gold 6448Y", sockets: 1, coresPerSocket: 16, memoryMiB: 65536, caches: { l1d: "48 KiB (per core)", l1i: "32 KiB (per core)", l2: "2 MiB (per core)", l3: "60 MiB (per socket)" }, state: "idle" }, { name: "gpu01", role: "compute", partition: "gpu-a30", cpuModel: "Intel(R) Xeon(R) Gold 6448Y", sockets: 2, coresPerSocket: 32, memoryMiB: 524288, caches: { l1d: "48 KiB (per core)", l1i: "32 KiB (per core)", l2: "2 MiB (per core)", l3: "60 MiB (per socket)" }, gpu: { model: "NVIDIA A30", memoryMiB: 24576, count: 4 }, state: "idle" }, { name: "gpu02", role: "compute", partition: "gpu-a30", cpuModel: "Intel(R) Xeon(R) Gold 6448Y", sockets: 2, coresPerSocket: 32, memoryMiB: 524288, caches: { l1d: "48 KiB (per core)", l1i: "32 KiB (per core)", l2: "2 MiB (per core)", l3: "60 MiB (per socket)" }, gpu: { model: "NVIDIA A30", memoryMiB: 24576, count: 4 }, state: "idle" }, { name: "gpu03", role: "compute", partition: "gpu-4090d", cpuModel: "AMD EPYC 9354 32-Core Processor", sockets: 2, coresPerSocket: 32, memoryMiB: 524288, caches: { l1d: "32 KiB (per core)", l1i: "32 KiB (per core)", l2: "1 MiB (per core)", l3: "256 MiB (per socket)" }, gpu: { model: "NVIDIA GeForce RTX 4090 D", memoryMiB: 24576, count: 4 }, state: "idle" }, { name: "cpu01", role: "compute", partition: "cpu", cpuModel: "Intel(R) Xeon(R) Gold 6448Y", sockets: 2, coresPerSocket: 32, memoryMiB: 262144, caches: { l1d: "48 KiB (per core)", l1i: "32 KiB (per core)", l2: "2 MiB (per core)", l3: "60 MiB (per socket)" }, state: "idle" }], partitions: [{ name: "gpu-a30", default: !0, maxTimeMinutes: 1440, nodes: ["gpu01", "gpu02"], summary: "4× NVIDIA A30 (24 GB HBM2) · 64 cores · 512 GiB DDR5" }, { name: "gpu-4090d", maxTimeMinutes: 720, nodes: ["gpu03"], summary: "4× NVIDIA RTX 4090 D (24 GB GDDR6X) · 64 cores · 512 GiB DDR5" }, { name: "cpu", maxTimeMinutes: 2880, nodes: ["cpu01"], summary: "CPU-only compute · 64 cores · 256 GiB DDR5 (0 GPUs)" }], modules: [{ id: "gcc/13.2", family: "compiler", version: "13.2.0", default: !0, summary: "GNU Compiler Collection 13.2.0 + freestanding Wasm SIMD128 gemm_bench", prefix: "/opt/spack/gcc-13.2", spackSpec: "gcc@13.2.0%gcc@11.4.1 arch=linux-rocky9-x86_64_v4", spackHash: "7k2m4p9", spackVariants: "+binutils+piclibs~bootstrap languages=c,c++,fortran", spackDeps: ["gmp@6.3.0/3a9f12c", "mpfr@4.2.1/8c4d01e", "mpc@1.3.1/5b71e90", "zlib-ng@2.1.6/2e8a41b"], prependPath: ["/opt/spack/gcc-13.2/bin"], prependLdLibraryPath: ["/opt/spack/gcc-13.2/lib64"], setenv: { CC: "/opt/spack/gcc-13.2/bin/gcc", CXX: "/opt/spack/gcc-13.2/bin/g++", FC: "/opt/spack/gcc-13.2/bin/gfortran" }, executables: [{ name: "gcc", script: `#!/bin/bash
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
` }] }, { id: "cuda/11.8", family: "cuda", version: "11.8.89", summary: "NVIDIA CUDA Toolkit 11.8 (legacy build)", prefix: "/opt/spack/cuda-11.8", spackSpec: "cuda@11.8.89%gcc@13.2.0 arch=linux-rocky9-x86_64_v4", spackHash: "b91e3c4", spackVariants: "~allow-unsupported-compilers~dev", spackDeps: ["libxml2@2.10.4/9d1c72a", "zlib-ng@2.1.6/2e8a41b"], prependPath: ["/opt/spack/cuda-11.8/bin"], prependLdLibraryPath: ["/opt/spack/cuda-11.8/lib64"], setenv: { CUDA_HOME: "/opt/spack/cuda-11.8" }, executables: [{ name: "nvcc", script: `#!/bin/bash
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
` }, { name: "gpu_train", script: `#!/bin/bash
__hpc_gpu_train --cuda-release 11.8 "$@"
` }] }, { id: "cuda/12.8", family: "cuda", version: "12.8.61", default: !0, summary: "NVIDIA CUDA Toolkit 12.8 + NCCL gpu_train, vec_bench & WebGPU/Wasm gemm_bench", prefix: "/opt/spack/cuda-12.8", spackSpec: "cuda@12.8.61%gcc@13.2.0 arch=linux-rocky9-x86_64_v4", spackHash: "f4c8a91", spackVariants: "+nccl cuda_arch=80,89 ~allow-unsupported-compilers", spackDeps: ["nccl@2.23.4-1/6e2b90f", "libxml2@2.10.4/9d1c72a", "zlib-ng@2.1.6/2e8a41b"], prependPath: ["/opt/spack/cuda-12.8/bin"], prependLdLibraryPath: ["/opt/spack/cuda-12.8/lib64"], setenv: { CUDA_HOME: "/opt/spack/cuda-12.8" }, executables: [{ name: "nvcc", script: `#!/bin/bash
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
` }, { name: "gpu_train", script: `#!/bin/bash
__hpc_gpu_train --cuda-release 12.8 "$@"
` }] }, { id: "openmpi/5.0", family: "mpi", version: "5.0.5", default: !0, summary: "Open MPI 5.0.5 with Slurm PMI2/PMIx launcher support", prefix: "/opt/spack/openmpi-5.0", spackSpec: "openmpi@5.0.5%gcc@13.2.0 arch=linux-rocky9-x86_64_v4", spackHash: "c3d91e2", spackVariants: "+cuda+pmix fabrics=ucx schedulers=slurm", spackDeps: ["hwloc@2.11.1/4f2a88d", "pmix@5.0.2/1b8c54e", "ucx@1.17.0+cuda/7a5e30c"], prependPath: ["/opt/spack/openmpi-5.0/bin"], prependLdLibraryPath: ["/opt/spack/openmpi-5.0/lib"], setenv: { MPI_HOME: "/opt/spack/openmpi-5.0", MPICC: "/opt/spack/openmpi-5.0/bin/mpicc", MPICXX: "/opt/spack/openmpi-5.0/bin/mpicxx", MPIFC: "/opt/spack/openmpi-5.0/bin/mpifort" }, executables: [{ name: "mpirun", script: `#!/bin/bash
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
` }] }], initialProcesses: [{ pid: 1042, user: "cadet", cpu: 0.1, memoryMiB: 14, command: "-bash" }, { pid: 1188, user: "root", cpu: 0.2, memoryMiB: 32, command: " munged" }] }, se = "/usr/local/bin:/usr/bin:/bin";
function $t(s) {
  return typeof s.get == "function";
}
function ue(s) {
  const e = $t(s) ? s.get("LOADEDMODULES") : s.LOADEDMODULES;
  return e ? e.split(":").map((i) => i.trim()).filter(Boolean) : [];
}
function de(s) {
  return `'${s.replace(/'/g, "'\\''")}'`;
}
const bt = `# Lmod shell initialization (/etc/profile.d/lmod.sh)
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

spack() {
  case "\${1:-help}" in
    load|unload)
      local __spack_arg
      for __spack_arg in "$@"; do
        if [ "$__spack_arg" = "--sh" ] || [ "$__spack_arg" = "-h" ] || [ "$__spack_arg" = "--help" ]; then
          __spack_eval "$@"
          return $?
        fi
      done
      local __spack_eval_script
      __spack_eval_script="$(__spack_eval "$@")" || return $?
      eval "$__spack_eval_script"
      ;;
    *)
      __spack_eval "$@"
      ;;
  esac
}
`;
function qe(s) {
  const e = s.id.split("/")[0] ?? s.family, i = ["-- -*- lua -*-", `-- Modulefile for ${s.id} (generated from Spack upstream /opt/spack)`, `-- Spack prefix: ${s.prefix}`, `help([[${s.summary}]])`, `whatis("Name: ${e}")`, `whatis("Version: ${s.version}")`, `whatis("Install Prefix: ${s.prefix}")`];
  if (s.spackSpec) {
    const o = s.spackHash ? ` /${s.spackHash}` : "";
    i.push(`whatis("Spack Spec: ${s.spackSpec}${o}")`);
  }
  i.push(`family("${s.family}")`);
  for (const o of s.prependPath ?? []) i.push(`prepend_path("PATH", "${o}")`);
  for (const o of s.prependLdLibraryPath ?? []) i.push(`prepend_path("LD_LIBRARY_PATH", "${o}")`);
  i.push(`prepend_path("CMAKE_PREFIX_PATH", "${s.prefix}")`);
  for (const [o, t] of Object.entries(s.setenv ?? {})) i.push(`setenv("${o}", "${t}")`);
  return `${i.join(`
`)}
`;
}
async function St(s, e) {
  await s.mkdir("/etc/profile.d", { recursive: !0 }), await s.writeFile("/etc/profile.d/lmod.sh", bt);
  for (const i of e.modules) {
    const o = `/etc/modulefiles/${i.id}.lua`, t = o.lastIndexOf("/");
    await s.mkdir(o.slice(0, t), { recursive: !0 }), await s.writeFile(o, qe(i)), await s.mkdir(`${i.prefix}/bin`, { recursive: !0 });
    for (const c of i.executables ?? []) {
      const n = `${i.prefix}/bin/${c.name}`;
      await s.writeFile(n, c.script), await s.chmod(n, 493);
    }
  }
}
function Ve(s, e) {
  const i = s.modules.find((t) => t.id === e);
  if (i) return i;
  const o = s.modules.filter((t) => t.id.split("/")[0] === e || t.family === e);
  if (o.length) return o.find((t) => t.default) ?? o.at(-1);
}
function we(s, e, i, o) {
  const t = Ve(s, o);
  if (!t) return { ok: !1, stderr: `Lmod has detected the following error: The following module(s) are unknown: "${o}"
Try "module avail" to view available modules.
` };
  const c = e.findIndex((n) => {
    const x = s.modules.find((u) => u.id === n);
    return x && x.family === t.family && x.id !== t.id;
  });
  if (c >= 0) {
    const n = e[c];
    e[c] = t.id, i.push(`Lmod is automatically replacing "${n}" with "${t.id}".`);
  } else e.includes(t.id) || e.push(t.id);
  return { ok: !0 };
}
function ae(s, e, i) {
  const o = ue(e).map((a) => s.modules.find((p) => p.id === a)).filter((a) => !!a), t = i.map((a) => s.modules.find((p) => p.id === a)).filter((a) => !!a), c = new Set(s.modules.flatMap((a) => a.prependPath ?? [])), n = new Set(s.modules.flatMap((a) => a.prependLdLibraryPath ?? [])), x = (e.get("PATH") || se).split(":").filter((a) => a && !c.has(a)), u = [...[...t].reverse().flatMap((a) => a.prependPath ?? []), ...x].join(":") || se, l = (e.get("LD_LIBRARY_PATH") || "").split(":").filter((a) => a && !n.has(a)), r = [...[...t].reverse().flatMap((a) => a.prependLdLibraryPath ?? []), ...l].filter(Boolean).join(":"), $ = [`export PATH=${de(u)}`];
  r ? $.push(`export LD_LIBRARY_PATH=${de(r)}`) : $.push("unset LD_LIBRARY_PATH");
  const k = new Set(o.map((a) => a.prefix)), d = (e.get("CMAKE_PREFIX_PATH") || "").split(":").filter((a) => a && !k.has(a)), f = [...t].reverse().map((a) => a.prefix), m = [.../* @__PURE__ */ new Set([...f, ...d])].filter(Boolean).join(":");
  m ? $.push(`export CMAKE_PREFIX_PATH=${de(m)}`) : $.push("unset CMAKE_PREFIX_PATH");
  const w = /* @__PURE__ */ new Set();
  for (const a of o) for (const p of Object.keys(a.setenv ?? {})) w.add(p);
  const S = /* @__PURE__ */ new Map();
  for (const a of t) for (const [p, _] of Object.entries(a.setenv ?? {})) w.delete(p), S.set(p, _);
  for (const a of w) $.push(`unset ${a}`);
  for (const [a, p] of S) $.push(`export ${a}=${de(p)}`);
  return t.length ? ($.push(`export LOADEDMODULES=${de(t.map((a) => a.id).join(":"))}`), $.push(`export _LMFILES_=${de(t.map((a) => `/etc/modulefiles/${a.id}.lua`).join(":"))}`)) : ($.push("unset LOADEDMODULES"), $.push("unset _LMFILES_")), `${$.join(`
`)}
`;
}
function kt(s, e) {
  return J("__lmod_eval", async (i, o) => {
    const t = i[0] ?? "avail", c = i.slice(1), n = ue(o.env);
    if (t === "--help" || t === "-h" || t === "help") return { stdout: ["Modules based on Lua: Lmod (HPC4 Sandbox)", "Usage:", "  module avail [pattern]       List available software modules", "  module list                  List currently loaded modules", "  module load <name> [...]     Activate module(s) in current shell", "  module unload <name> [...]   Remove module(s) from current shell", "  module swap <old> <new>      Replace one module version with another", "  module purge                 Unload all modules", "  module show <name>           Display environment changes for a module", "  module spider [pattern]      Search module descriptions", '  ml [subcommand | [-]name...] Shorthand: "ml" lists, "ml av" searches, "ml foo -bar" loads/unloads', ""].join(`
`), stderr: "", exitCode: 0 };
    if (t === "avail" || t === "av") {
      const x = c[0]?.toLowerCase(), u = s.modules.filter((l) => !x || l.id.toLowerCase().includes(x) || l.summary.toLowerCase().includes(x));
      return u.length ? { stdout: ["------------------------- /etc/modulefiles -------------------------", ...u.map((l) => {
        const r = [l.default ? "D" : "", n.includes(l.id) ? "L" : ""].filter(Boolean).join(","), $ = r ? ` (${r})` : "";
        return `   ${(l.id + $).padEnd(22)} ${l.summary}`;
      }), "", "  Where: D = Default module, L = Currently loaded", ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: "", stderr: `No modules matching "${c[0]}" found in /etc/modulefiles.
`, exitCode: 1 };
    }
    if (t === "spider") {
      const x = c[0]?.toLowerCase();
      return { stdout: ["----------------------------------------------------------------------------", "  Spack / Lmod Software Stack:", "----------------------------------------------------------------------------", ...s.modules.filter((u) => !x || u.id.toLowerCase().includes(x) || u.summary.toLowerCase().includes(x)).map((u) => `  ${u.id.padEnd(16)} : ${u.summary} (${u.prefix})`), ""].join(`
`), stderr: "", exitCode: 0 };
    }
    if (t === "list") return n.length ? { stdout: ["Currently Loaded Modules:", ...n.map((x, u) => `  ${u + 1}) ${x}`), ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: `No modules loaded
`, stderr: "", exitCode: 0 };
    if (t === "show" || t === "display") {
      const x = c[0];
      if (!x) return { stdout: "", stderr: `Lmod error: module show requires a module name.
`, exitCode: 1 };
      const u = Ve(s, x);
      return u ? { stdout: ["-------------------------------------------------------------------", `   /etc/modulefiles/${u.id}.lua:`, "-------------------------------------------------------------------", qe(u).trimEnd(), ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: "", stderr: `Lmod has detected the following error: Unable to find module "${x}".
`, exitCode: 1 };
    }
    if (t === "purge" || t === "reset") return { stdout: ae(s, o.env, []), stderr: "", exitCode: 0 };
    if (t === "unload" || t === "rm" || t === "del") {
      if (!c.length) return { stdout: "", stderr: `Lmod error: specify at least one module to unload.
`, exitCode: 1 };
      const x = n.filter((u) => !c.some((l) => u === l || u.startsWith(`${l}/`)));
      return { stdout: ae(s, o.env, x), stderr: "", exitCode: 0 };
    }
    if (t === "swap" || t === "switch") {
      if (c.length < 2) return { stdout: "", stderr: `Usage: module swap <old-module> <new-module>
`, exitCode: 1 };
      const [x, u] = c, l = (d) => {
        if (d === x || d.startsWith(`${x}/`)) return !0;
        const f = s.modules.find((m) => m.id === d);
        return !!(f && f.family === x);
      };
      if (!n.some(l)) return { stdout: "", stderr: `Lmod has detected the following error: Unable to swap "${x}": module is not currently loaded.
`, exitCode: 1 };
      const r = n.filter((d) => !l(d)), $ = [], k = we(s, r, $, u);
      return k.ok ? { stdout: ae(s, o.env, r), stderr: $.length ? `${$.join(`
`)}
` : "", exitCode: 0 } : { stdout: "", stderr: k.stderr, exitCode: 1 };
    }
    if (t === "load" || t === "add") {
      if (!c.length) return { stdout: "", stderr: `Lmod error: module load requires at least one module name.
`, exitCode: 1 };
      const x = [...n], u = [];
      for (const l of c) {
        const r = we(s, x, u, l);
        if (!r.ok) return { stdout: "", stderr: r.stderr, exitCode: 1 };
      }
      return { stdout: ae(s, o.env, x), stderr: u.length ? `${u.join(`
`)}
` : "", exitCode: 0 };
    }
    if (t === "ml") {
      let x = [...n];
      const u = [];
      for (const l of c) {
        if (l === "-" || l.startsWith("--")) return { stdout: "", stderr: `Lmod error: unknown option "${l}". Try "ml --help".
`, exitCode: 1 };
        if (l.startsWith("-")) {
          const $ = l.slice(1);
          x = x.filter((k) => k !== $ && !k.startsWith(`${$}/`));
          continue;
        }
        const r = we(s, x, u, l);
        if (!r.ok) return { stdout: "", stderr: r.stderr, exitCode: 1 };
      }
      return { stdout: ae(s, o.env, x), stderr: u.length ? `${u.join(`
`)}
` : "", exitCode: 0 };
    }
    return { stdout: "", stderr: `Lmod error: unknown subcommand "${t}". Try "module --help".
`, exitCode: 1 };
  });
}
function je(s) {
  const e = s.trim();
  if (!e) return null;
  const i = e.split(":").at(-1), o = Number.parseInt(i, 10);
  return Number.isFinite(o) && o >= 0 ? o : null;
}
function Pe(s) {
  let e = s.nodes;
  if (s.ntasks !== void 0 && s.ntasksPerNode !== void 0) {
    if (!s.explicitNodes) e = Math.max(1, Math.ceil(s.ntasks / s.ntasksPerNode));
    else if (s.ntasks > s.ntasksPerNode * e) return { error: `Requested --ntasks=${s.ntasks} exceeds --nodes=${e} * --ntasks-per-node=${s.ntasksPerNode}` };
  }
  const i = s.ntasks ?? (s.ntasksPerNode !== void 0 ? s.ntasksPerNode * e : e), o = s.ntasksPerNode ?? Math.max(1, Math.ceil(i / e)), t = o * s.cpusPerTask;
  let c = s.gpusPerNode;
  if (s.gpusPerTask !== void 0 && s.gpusPerTask > 0) {
    const n = o * s.gpusPerTask;
    if (s.explicitGpus && s.gpusPerNode < n) return { error: `Conflicting GPU specification: --ntasks-per-node=${o} with --gpus-per-task=${s.gpusPerTask} requires ${n} GPUs/node, but ${s.gpusPerNode} GPU(s)/node was requested` };
    c = s.explicitGpus ? Math.max(s.gpusPerNode, n) : n;
  }
  return { nodes: e, ntasks: i, ntasksPerNode: o, cpusPerNode: t, gpusPerNode: c, gpusPerTask: s.gpusPerTask };
}
function Oe(s) {
  const e = /^(\d+)\s*([kmgKMG]?)[bB]?$/.exec(s.trim());
  if (!e) return null;
  const i = Number.parseInt(e[1], 10), o = (e[2] || "M").toUpperCase();
  return o === "K" ? Math.max(1, Math.round(i / 1024)) : o === "G" ? i * 1024 : i;
}
function Fe(s) {
  const e = s.split(":");
  if (e[0] !== "gpu") return null;
  const i = e.at(-1);
  if (i === "gpu") return 1;
  const o = Number.parseInt(i, 10);
  return Number.isFinite(o) && o >= 0 ? o : null;
}
function Se(s, e) {
  const i = [];
  for (let o = 0; o < s.length; o++) {
    const t = s[o], c = () => s[++o];
    if (t === "--") {
      i.push(...s.slice(o + 1));
      break;
    }
    if (t === "-p" || t === "--partition") {
      const n = c();
      if (!n) return { rest: i, error: `${t} requires a partition name` };
      e.partition = n, e.explicitPartition = !0;
    } else if (t.startsWith("--partition=")) e.partition = t.slice(12), e.explicitPartition = !0;
    else if (t === "-N" || t === "--nodes") {
      const n = Number.parseInt(c() ?? "", 10);
      if (!Number.isFinite(n) || n < 1) return { rest: i, error: "invalid --nodes count" };
      e.nodes = n, e.explicitNodes = !0;
    } else if (t.startsWith("--nodes=")) {
      const n = Number.parseInt(t.slice(8), 10);
      if (!Number.isFinite(n) || n < 1) return { rest: i, error: "invalid --nodes count" };
      e.nodes = n, e.explicitNodes = !0;
    } else if (t === "-n" || t === "--ntasks") {
      const n = Number.parseInt(c() ?? "", 10);
      if (!Number.isFinite(n) || n < 1) return { rest: i, error: "invalid --ntasks count" };
      e.ntasks = n;
    } else if (t.startsWith("--ntasks=")) {
      const n = Number.parseInt(t.slice(9), 10);
      if (!Number.isFinite(n) || n < 1) return { rest: i, error: "invalid --ntasks count" };
      e.ntasks = n;
    } else if (t === "--ntasks-per-node") {
      const n = Number.parseInt(c() ?? "", 10);
      if (!Number.isFinite(n) || n < 1) return { rest: i, error: "invalid --ntasks-per-node count" };
      e.ntasksPerNode = n;
    } else if (t.startsWith("--ntasks-per-node=")) {
      const n = Number.parseInt(t.slice(18), 10);
      if (!Number.isFinite(n) || n < 1) return { rest: i, error: "invalid --ntasks-per-node count" };
      e.ntasksPerNode = n;
    } else if (t === "-c" || t === "--cpus-per-task") {
      const n = Number.parseInt(c() ?? "", 10);
      if (!Number.isFinite(n) || n < 1) return { rest: i, error: "invalid --cpus-per-task count" };
      e.cpusPerTask = n, e.explicitCpusPerTask = !0;
    } else if (t.startsWith("--cpus-per-task=")) {
      const n = Number.parseInt(t.slice(16), 10);
      if (!Number.isFinite(n) || n < 1) return { rest: i, error: "invalid --cpus-per-task count" };
      e.cpusPerTask = n, e.explicitCpusPerTask = !0;
    } else if (t === "-G" || t === "--gpus" || t === "--gpus-per-node") {
      const n = Number.parseInt(c() ?? "", 10);
      if (!Number.isFinite(n) || n < 0) return { rest: i, error: `invalid ${t} count` };
      e.gpusPerNode = n, e.explicitGpus = !0;
    } else if (t.startsWith("--gpus-per-node=")) {
      const n = Number.parseInt(t.slice(16), 10);
      if (!Number.isFinite(n) || n < 0) return { rest: i, error: "invalid --gpus-per-node count" };
      e.gpusPerNode = n, e.explicitGpus = !0;
    } else if (t.startsWith("--gpus=")) {
      const n = Number.parseInt(t.slice(7), 10);
      if (!Number.isFinite(n) || n < 0) return { rest: i, error: "invalid --gpus count" };
      e.gpusPerNode = n, e.explicitGpus = !0;
    } else if (t.startsWith("--gres=")) {
      const n = Fe(t.slice(7));
      if (n === null) return { rest: i, error: `unsupported --gres specification "${t}"` };
      e.gpusPerNode = n, e.explicitGpus = !0;
    } else if (t === "--gres") {
      const n = Fe(c() ?? "");
      if (n === null) return { rest: i, error: "unsupported --gres specification" };
      e.gpusPerNode = n, e.explicitGpus = !0;
    } else if (t === "--gpus-per-task") {
      const n = je(c() ?? "");
      if (n === null) return { rest: i, error: "invalid --gpus-per-task count" };
      e.gpusPerTask = n;
    } else if (t.startsWith("--gpus-per-task=")) {
      const n = je(t.slice(16));
      if (n === null) return { rest: i, error: "invalid --gpus-per-task count" };
      e.gpusPerTask = n;
    } else if (t === "--gpu-bind") {
      const n = c();
      if (!n) return { rest: i, error: "--gpu-bind requires a policy" };
      e.gpuBind = n;
    } else if (t.startsWith("--gpu-bind=")) e.gpuBind = t.slice(11);
    else if (t === "--mem") {
      const n = Oe(c() ?? "");
      if (n === null) return { rest: i, error: "invalid --mem specification" };
      e.memoryMiB = n;
    } else if (t.startsWith("--mem=")) {
      const n = Oe(t.slice(6));
      if (n === null) return { rest: i, error: "invalid --mem specification" };
      e.memoryMiB = n;
    } else if (t === "-t" || t === "--time") {
      const n = c();
      if (!n) return { rest: i, error: "--time requires a value" };
      e.timeLimit = n;
    } else if (t.startsWith("--time=")) e.timeLimit = t.slice(7);
    else if (t === "-J" || t === "--job-name") {
      const n = c();
      if (!n) return { rest: i, error: "--job-name requires a value" };
      e.jobName = n;
    } else if (t.startsWith("--job-name=")) e.jobName = t.slice(11);
    else if (t === "-o" || t === "--output") {
      const n = c();
      if (!n) return { rest: i, error: "--output requires a path" };
      e.outputPattern = n;
    } else if (t.startsWith("--output=")) e.outputPattern = t.slice(9);
    else if (t === "-e" || t === "--error") {
      const n = c();
      if (!n) return { rest: i, error: "--error requires a path" };
      e.errorPattern = n;
    } else if (t.startsWith("--error=")) e.errorPattern = t.slice(8);
    else if (t === "-D" || t === "--chdir") {
      const n = c();
      if (!n) return { rest: i, error: "--chdir requires a directory" };
      e.chdir = n;
    } else if (t.startsWith("--chdir=")) e.chdir = t.slice(8);
    else if (t === "--cpu-bind") {
      const n = c();
      if (!n) return { rest: i, error: "--cpu-bind requires a policy" };
      e.cpuBind = n;
    } else if (t.startsWith("--cpu-bind=")) e.cpuBind = t.slice(11);
    else if (t.startsWith("--export=")) e.exportAll = t.slice(9).toUpperCase() === "ALL";
    else {
      if (t.startsWith("-") && i.length === 0) return { rest: i, error: `unrecognized option "${t}"` };
      i.push(...s.slice(o));
      break;
    }
  }
  return { rest: i };
}
function xt(s) {
  return (s.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) ?? []).map((e) => e.replace(/^['"]|['"]$/g, ""));
}
function _t(s) {
  const e = s.split(/\r?\n/), i = !!e[0]?.startsWith("#!"), o = [];
  for (let t = 0; t < e.length; t++) {
    const c = e[t].trim();
    if (!(t === 0 && c.startsWith("#!")) && c) {
      if (c.startsWith("#SBATCH")) {
        const n = c.slice(7).trim();
        n && o.push(xt(n));
        continue;
      }
      if (!c.startsWith("#")) break;
    }
  }
  return { directives: o, hasShebang: i };
}
function he(s, e, i, o) {
  const t = s.replace(/%j/g, String(o.jobId)).replace(/%x/g, o.jobName).replace(/%N/g, o.node).replace(/%u/g, o.user);
  return i.resolvePath(e, t);
}
function ye(s) {
  const e = s.lastIndexOf("/");
  return e >= 0 ? s.slice(e + 1) : s;
}
function Ne(s) {
  const e = s.lastIndexOf("/");
  return e <= 0 ? "/" : s.slice(0, e);
}
const vt = ["down", "alloc", "mix", "idle"], Ct = { idle: "IDLE", mix: "MIXED", alloc: "ALLOCATED", down: "DOWN" };
function ce(s) {
  if (s.length === 0) return "";
  if (s.length === 1) return s[0];
  const e = s.map((o) => /^([a-zA-Z0-9_-]*?)(\d+)$/.exec(o)), i = e[0]?.[1];
  return i !== void 0 && e.every((o) => o && o[1] === i) ? `${i}[${e.map((o) => o[2]).join(",")}]` : s.join(",");
}
function re(s) {
  const e = s.trim();
  if (!e) return [];
  const i = [];
  let o = 0, t = 0;
  for (let n = 0; n < e.length; n++) {
    const x = e[n];
    x === "[" ? o++ : x === "]" ? o = Math.max(0, o - 1) : x === "," && o === 0 && (i.push(e.slice(t, n).trim()), t = n + 1);
  }
  i.push(e.slice(t).trim());
  const c = [];
  for (const n of i) {
    if (!n) continue;
    const x = /^([a-zA-Z0-9_-]*?)\[([^\]]+)\]$/.exec(n);
    if (!x) {
      c.push(n);
      continue;
    }
    const u = x[1], l = x[2];
    for (const r of l.split(",")) {
      const $ = r.trim();
      if (!$) continue;
      const k = /^(\d+)-(\d+)$/.exec($);
      if (k) {
        const d = Number.parseInt(k[1], 10), f = Number.parseInt(k[2], 10), m = k[1].length;
        if (d <= f && f - d <= 1024) {
          for (let w = d; w <= f; w++) c.push(`${u}${String(w).padStart(m, "0")}`);
          continue;
        }
      }
      c.push(`${u}${$}`);
    }
  }
  return c;
}
class Mt {
  jobs = [];
  nextJobId;
  nextStepSeq = 0;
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
    const i = `${e}:`;
    for (const o of this.jobGpuIndices.keys()) o.startsWith(i) && this.jobGpuIndices.delete(o);
  }
  assignJobResources(e, i, o) {
    if (this.clearJobResources(e), !(o <= 0)) for (const t of i) {
      const c = /* @__PURE__ */ new Set();
      for (const u of this.jobs) {
        if (u.id === e || u.state !== "R" || !re(u.nodelist).includes(t.name)) continue;
        const l = this.jobGpuIndices.get(`${u.id}:${t.name}`);
        if (l) for (const r of l) c.add(r);
        else for (let r = 0; r < u.gpusPerNode; r++) c.add(r);
      }
      const n = t.gpu?.count ?? o, x = [];
      for (let u = 0; u < n && x.length < o; u++) c.has(u) || x.push(u);
      for (let u = 0; x.length < o; u++) x.includes(u) || x.push(u);
      this.jobGpuIndices.set(`${e}:${t.name}`, x);
    }
  }
  getJobVisibleGpus(e, i) {
    const o = this.jobGpuIndices.get(`${e}:${i}`);
    if (o) return o.join(",");
    const t = this.jobs.find((c) => c.id === e);
    return !t || t.gpusPerNode <= 0 ? "" : Array.from({ length: t.gpusPerNode }, (c, n) => String(n)).join(",");
  }
  getTaskVisibleGpus(e, i, o, t) {
    const c = this.getJobVisibleGpus(e, i);
    if (!c) return "";
    if (t === void 0 || t <= 0) return c;
    const n = c.split(",").filter(Boolean), x = n.slice(o * t, (o + 1) * t);
    return x.length ? x.join(",") : n[0] ?? "";
  }
  getNodeUsage(e, i) {
    let o = 0, t = 0, c = 0, n = 0;
    for (const x of this.jobs) x.state === "R" && (i !== void 0 && x.id === i || re(x.nodelist).includes(e) && (o += 1, t += (x.ntasksPerNode ?? 1) * x.cpusPerTask, c += x.gpusPerNode, n += x.memoryMiB));
    return { runningJobs: o, cpus: t, gpus: c, memoryMiB: n };
  }
  getNodeAllocatedMemoryMiB(e) {
    return this.getNodeUsage(e).memoryMiB;
  }
  effectiveNodeState(e) {
    const i = e.state ?? "idle";
    if (i === "down") return "down";
    if (i === "alloc") return "alloc";
    const o = this.getNodeUsage(e.name), t = e.sockets * e.coresPerSocket, c = e.gpu?.count ?? 0;
    return o.cpus >= t || c > 0 && o.gpus >= c || o.memoryMiB >= e.memoryMiB ? "alloc" : o.runningJobs > 0 || i === "mix" ? "mix" : "idle";
  }
  resolveAllocation(e, i, o, t, c, n = !1, x, u, l) {
    const r = this.opts.profile.partitions.find((p) => p.name === e);
    if (!r) return { error: `invalid partition specified: ${e} (available: ${this.opts.profile.partitions.map((p) => p.name).join(", ")})` };
    if (i > r.nodes.length) return { error: `Requested node count (${i}) exceeds partition "${r.name}" capacity (${r.nodes.length})` };
    const $ = r.nodes.map((p) => this.opts.profile.nodes.find((_) => _.name === p)).filter((p) => p !== void 0 && p.state !== "down"), k = $[0];
    if (!k) return { error: `No nodes available in partition "${r.name}"` };
    if (i > $.length) return { error: `Requested node count (${i}) exceeds available up nodes in partition "${r.name}" (${$.length})` };
    const d = $.filter((p) => o <= p.sockets * p.coresPerSocket);
    if (d.length < i) {
      const p = k.sockets * k.coresPerSocket;
      return { error: `${l && l > 1 && u ? `Requested ${l} tasks/node * ${u} CPUs/task (${o} CPUs)` : `Requested --cpus-per-task=${o}`} exceeds ${k.name} capacity (${p} CPUs)` };
    }
    const f = d.filter((p) => t <= (p.gpu?.count ?? 0));
    if (f.length < i) {
      const p = k.gpu?.count ?? 0;
      return { error: `Requested --gpus-per-node=${t} unavailable in partition "${r.name}" (${k.name} has ${p} GPUs)` };
    }
    const m = f.filter((p) => (c ?? Math.min(16384, p.memoryMiB)) <= p.memoryMiB);
    if (m.length < i) return { error: `Requested --mem=${c ?? Math.min(16384, k.memoryMiB)}M exceeds ${k.name} memory (${k.memoryMiB}M)` };
    const w = m.filter((p) => {
      const _ = this.getNodeUsage(p.name, x);
      if (x === void 0 && this.effectiveNodeState(p) === "alloc") return !1;
      const h = p.sockets * p.coresPerSocket - _.cpus, g = (p.gpu?.count ?? 0) - _.gpus, C = c ?? Math.min(16384, p.memoryMiB), b = p.memoryMiB - _.memoryMiB;
      return h >= o && g >= t && b >= C;
    });
    if (w.sort((p, _) => {
      const h = this.effectiveNodeState(p) === "idle" ? 0 : 1, g = this.effectiveNodeState(_) === "idle" ? 0 : 1;
      return h - g;
    }), w.length < i) {
      if (n) return { error: `Requested resources are currently busy in partition "${r.name}" (${w.length}/${i} eligible node${i === 1 ? "" : "s"} free)` };
      const p = m.slice(0, i), _ = c ?? Math.min(16384, p[0].memoryMiB);
      return { partition: r, nodes: p, memMiB: _ };
    }
    const S = w.slice(0, i), a = c ?? Math.min(16384, S[0].memoryMiB);
    return { partition: r, nodes: S, memMiB: a };
  }
  waitDelay(e) {
    return e <= 0 ? Promise.resolve() : new Promise((i) => {
      const o = setTimeout(() => {
        this.timers.delete(o), i();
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
  finishInteractiveJob(e, i = 0) {
    const o = this.jobs.find((t) => t.id === e);
    !o || o.state !== "R" && o.state !== "PD" || (this.clearJobResources(e), o.exitCode = i, o.elapsedSeconds = Math.max(1, Math.round((Date.now() - o.submittedAtMs) / 1e3)), o.state = i === 0 ? "CD" : "F", o.reason = i === 0 ? "None" : "NonZeroExitCode", this.opts.onStateChange?.());
  }
  scheduleJobExecution(e, i, o, t, c, n, x) {
    const u = (async () => {
      const l = this.opts.pendingDelayMs ?? 350, r = this.opts.runDelayMs ?? 550;
      if (await this.waitDelay(l), this.cancelledIds.has(e.id)) return;
      const $ = this.resolveAllocation(e.partition, e.nodes, (e.ntasksPerNode ?? 1) * e.cpusPerTask, e.gpusPerNode, e.memoryMiB, !1, void 0, e.cpusPerTask, e.ntasksPerNode), k = "error" in $ ? re(e.nodelist).map((I) => this.opts.profile.nodes.find((v) => v.name === I)).filter((I) => !!I) : $.nodes, d = k[0]?.name ?? re(e.nodelist)[0] ?? e.nodelist;
      e.nodelist = k.length ? ce(k.map((I) => I.name)) : e.nodelist;
      const f = { jobId: e.id, jobName: e.name, node: d, user: this.opts.profile.user }, m = he(n, e.workDir, this.opts.fs, f), w = x ? he(x, e.workDir, this.opts.fs, f) : m;
      e.stdoutPath = m, e.stderrPath = w, this.assignJobResources(e.id, k, e.gpusPerNode), e.state = "R", e.reason = "None", this.opts.onStateChange?.();
      const S = this.getJobVisibleGpus(e.id, d), a = e.ntasks ?? 1, p = e.ntasksPerNode ?? 1, _ = { HOME: this.opts.profile.homeDir, USER: this.opts.profile.user, LOGNAME: this.opts.profile.user, SHELL: "/bin/bash", PATH: se, HOSTNAME: d, PWD: e.workDir, SCRATCH: this.opts.profile.scratchDir, SLURM_CLUSTER_NAME: this.opts.profile.id, SLURM_JOB_ID: String(e.id), SLURM_JOBID: String(e.id), SLURM_JOB_NAME: e.name, SLURM_JOB_PARTITION: e.partition, SLURM_JOB_NODELIST: e.nodelist, SLURM_NODELIST: e.nodelist, SLURM_NNODES: String(e.nodes), SLURM_NTASKS: String(a), SLURM_NPROCS: String(a), SLURM_NTASKS_PER_NODE: String(p), SLURM_PROCID: "0", SLURM_LOCALID: "0", SLURM_NODEID: "0", SLURM_CPUS_PER_TASK: String(e.cpusPerTask), SLURM_MEM_PER_NODE: String(e.memoryMiB), SLURM_SUBMIT_DIR: e.workDir, SLURM_GPUS_ON_NODE: String(e.gpusPerNode), CUDA_VISIBLE_DEVICES: S };
      if (e.gpusPerTask !== void 0 && (_.SLURM_GPUS_PER_TASK = String(e.gpusPerTask)), c) {
        for (const [I, v] of t.entries()) I !== "?" && !(I in _) && (_[I] = v);
        t.has("PATH") && (_.PATH = t.get("PATH"));
      }
      const h = Ne(e.stdoutPath), g = Ne(e.stderrPath), C = await this.opts.fs.exists(h), b = await this.opts.fs.exists(g);
      if (!C || !b) {
        const I = C ? g : h;
        this.clearJobResources(e.id), e.state = "F", e.exitCode = 1, e.elapsedSeconds = 1, e.reason = `MissingOutputDir(${I})`, this.opts.onStateChange?.();
        return;
      }
      if (await this.waitDelay(r), this.cancelledIds.has(e.id)) {
        this.clearJobResources(e.id);
        return;
      }
      const P = await this.opts.executeOnCompute({ scriptBody: i, scriptArgs: o, cwd: e.workDir, env: _ });
      if (this.clearJobResources(e.id), this.cancelledIds.has(e.id)) return;
      e.stdoutPath === e.stderrPath ? await this.opts.fs.writeFile(e.stdoutPath, `${P.stdout}${P.stderr}`) : (await this.opts.fs.writeFile(e.stdoutPath, P.stdout), await this.opts.fs.writeFile(e.stderrPath, P.stderr)), e.exitCode = P.exitCode, e.elapsedSeconds = Math.max(1, Math.round((l + r) / 1e3) || 2);
      const y = ue(P.env);
      (y.length || !e.loadedModulesAtFinish?.length) && (e.loadedModulesAtFinish = y), e.state = P.exitCode === 0 ? "CD" : "F", e.reason = P.exitCode === 0 ? "None" : "NonZeroExitCode", this.opts.onStateChange?.();
    })();
    this.inFlight.add(u), u.finally(() => {
      this.inFlight.delete(u);
    });
  }
  createCommands() {
    const e = J("sinfo", async (u) => {
      if (this.opts.onCommandInspect?.("sinfo"), u.includes("-h") || u.includes("--help")) return { stdout: ["Usage: sinfo [-N] [-l] [-p <partition>] [-n <nodelist>]", "  -N, --Node               Node-centric format (one line per compute node)", "  -l, --long               Include CPU, memory, and GPU GRES columns", "  -p, --partition=<list>   Filter by partition name(s)", "  -n, --nodes=<nodelist>   Filter by node name(s) or hostlist (e.g. gpu[01,02])", ""].join(`
`), stderr: "", exitCode: 0 };
      let l = !1, r = null, $ = null;
      for (let d = 0; d < u.length; d++) {
        const f = u[d];
        if (f === "--Node" || f === "--long" || /^-[Nl]+$/.test(f)) l = !0;
        else if (f === "-p" || f === "--partition") {
          const m = u[++d];
          if (!m) return { stdout: "", stderr: `sinfo: error: ${f} requires a partition name
`, exitCode: 1 };
          r = new Set(m.split(",").map((w) => w.replace(/\*$/, "").trim()).filter(Boolean));
        } else if (f.startsWith("--partition=")) {
          const m = f.slice(12);
          r = new Set(m.split(",").map((w) => w.replace(/\*$/, "").trim()).filter(Boolean));
        } else if (f === "-n" || f === "--nodes") {
          const m = u[++d];
          if (!m) return { stdout: "", stderr: `sinfo: error: ${f} requires a nodelist
`, exitCode: 1 };
          $ = new Set(re(m));
        } else f.startsWith("--nodes=") && ($ = new Set(re(f.slice(8))));
      }
      if (l) return { stdout: ["NODELIST   NODES PARTITION       STATE CPUS    MEMORY GRES", ...this.opts.profile.nodes.filter((d) => !(d.role !== "compute" || r && (!d.partition || !r.has(d.partition)) || $ && !$.has(d.name))).map((d) => {
        const f = d.sockets * d.coresPerSocket, m = this.effectiveNodeState(d), w = d.gpu ? `gpu:${d.gpu.model.includes("4090") ? "4090d" : "a30"}:${d.gpu.count}` : "(null)";
        return `${d.name.padEnd(10)} ${"1".padStart(5)} ${(d.partition ?? "-").padEnd(15)} ${m.padEnd(5)} ${String(f).padStart(4)} ${String(d.memoryMiB).padStart(9)} ${w}`;
      }), ""].join(`
`), stderr: "", exitCode: 0 };
      const k = ["PARTITION  AVAIL   TIMELIMIT  NODES  STATE NODELIST"];
      for (const d of this.opts.profile.partitions) {
        if (r && !r.has(d.name)) continue;
        const f = d.nodes.filter((p) => !$ || $.has(p)).map((p) => this.opts.profile.nodes.find((_) => _.name === p)).filter((p) => !!p);
        if (!f.length) continue;
        const m = d.default ? `${d.name}*` : d.name, w = Math.floor(d.maxTimeMinutes / 60), S = w >= 24 ? `${Math.floor(w / 24)}-${String(w % 24).padStart(2, "0")}:00:00` : `${String(w).padStart(2, "0")}:00:00`, a = /* @__PURE__ */ new Map();
        for (const p of f) {
          const _ = this.effectiveNodeState(p), h = a.get(_) ?? [];
          h.push(p.name), a.set(_, h);
        }
        for (const p of vt) {
          const _ = a.get(p);
          if (!_?.length) continue;
          const h = ce(_);
          k.push(`${m.padEnd(10)} ${"up".padEnd(6)} ${S.padStart(10)}  ${String(_.length).padStart(5)}  ${p.padStart(5)} ${h}`);
        }
      }
      return k.push(""), { stdout: k.join(`
`), stderr: "", exitCode: 0 };
    }), i = J("squeue", async (u) => (this.opts.onCommandInspect?.("squeue"), u.includes("--help") || u.includes("-h") ? { stdout: `Usage: squeue [-u user] [-j jobid]
Shows queued (PD) and running (R) jobs. Use "sacct" for completed jobs.
`, stderr: "", exitCode: 0 } : { stdout: ["             JOBID PARTITION     NAME     USER ST       TIME  NODES NODELIST(REASON)", ...this.jobs.filter((l) => l.state === "PD" || l.state === "R").map((l) => {
      const r = l.state === "PD" ? "0:00" : `0:${String(Math.max(1, l.elapsedSeconds)).padStart(2, "0")}`, $ = l.state === "PD" ? `(${l.reason})` : l.nodelist;
      return `${String(l.id).padStart(18)} ${l.partition.padStart(9)} ${l.name.slice(0, 8).padStart(8)} ${l.user.padStart(8)} ${l.state.padStart(2)} ${r.padStart(10)} ${String(l.nodes).padStart(6)} ${$}`;
    }), ""].join(`
`), stderr: "", exitCode: 0 })), o = J("sacct", async () => {
      this.opts.onCommandInspect?.("sacct");
      const u = { PD: "PENDING", R: "RUNNING", CD: "COMPLETED", F: "FAILED", CA: "CANCELLED" };
      return { stdout: ["JobID           JobName  Partition  NTasks  AllocGPUS      State ExitCode", "------------ ---------- ---------- ------- ---------- ---------- --------", ...this.jobs.map((l) => `${String(l.id).padEnd(12)} ${l.name.slice(0, 10).padEnd(10)} ${l.partition.padEnd(10)} ${String(l.ntasks ?? 1).padStart(7)} ${String(l.gpusPerNode * l.nodes).padStart(10)} ${u[l.state].padEnd(10)} ${`${l.exitCode}:0`.padStart(8)}`), ""].join(`
`), stderr: "", exitCode: 0 };
    }), t = J("scancel", async (u) => {
      if (!u.length) return { stdout: "", stderr: `scancel: error: Specify a job ID or -u <user>
`, exitCode: 1 };
      if (u.includes("-u") || u.includes("--me")) {
        for (const l of this.jobs) (l.state === "PD" || l.state === "R") && (this.cancelledIds.add(l.id), this.clearJobResources(l.id), l.state = "CA", l.reason = "CancelledByUser", this.opts.onCancelInteractiveJob?.(l.id));
        return this.opts.onStateChange?.(), { stdout: "", stderr: "", exitCode: 0 };
      }
      for (const l of u) {
        const r = Number.parseInt(l, 10), $ = this.jobs.find((k) => k.id === r);
        if (!$) return { stdout: "", stderr: `scancel: error: Kill job error on job id ${l}: Invalid job id specified
`, exitCode: 1 };
        ($.state === "PD" || $.state === "R") && (this.cancelledIds.add($.id), this.clearJobResources($.id), $.state = "CA", $.reason = "CancelledByUser", this.opts.onCancelInteractiveJob?.($.id));
      }
      return this.opts.onStateChange?.(), { stdout: "", stderr: "", exitCode: 0 };
    }), c = J("scontrol", async (u) => {
      this.opts.onCommandInspect?.("scontrol");
      const l = u[0], r = u[1], $ = u[2];
      if (l === "show" && (r === "job" || r === "jobs")) {
        const k = $ ? Number.parseInt($, 10) : void 0, d = k !== void 0 ? this.jobs.filter((f) => f.id === k) : this.jobs;
        return d.length ? { stdout: `${d.map((f) => [`JobId=${f.id} JobName=${f.name}`, `   UserId=${f.user}(1000) JobState=${f.state} Reason=${f.reason}`, `   Partition=${f.partition} NodeList=${f.nodelist}`, `   NumNodes=${f.nodes} NumTasks=${f.ntasks ?? 1} NumCPUs=${(f.ntasksPerNode ?? 1) * f.cpusPerTask * f.nodes} CPUs/Task=${f.cpusPerTask}`, `   TresPerNode=${f.gpusPerNode > 0 ? `gres:gpu:${f.gpusPerNode}` : "cpu"}${f.gpusPerTask ? ` TresPerTask=gres:gpu:${f.gpusPerTask}` : ""}`, `   WorkDir=${f.workDir}`, `   Command=${f.scriptPath}`, `   StdOut=${f.stdoutPath}`, `   StdErr=${f.stderrPath}`, `   ExitCode=${f.exitCode}:0`].join(`
`)).join(`

`)}
`, stderr: "", exitCode: 0 } : { stdout: "", stderr: `slurm_load_jobs error: Invalid job id specified
`, exitCode: 1 };
      }
      if (l === "show" && (r === "node" || r === "nodes")) {
        const k = $ ? new Set(re($)) : null, d = k ? this.opts.profile.nodes.filter((f) => k.has(f.name)) : this.opts.profile.nodes;
        return d.length ? { stdout: `${d.map((f) => {
          const m = f.sockets * f.coresPerSocket, w = this.getNodeUsage(f.name), S = Ct[this.effectiveNodeState(f)], a = [];
          return w.cpus > 0 && a.push(`cpu=${w.cpus}`), w.memoryMiB > 0 && a.push(`mem=${w.memoryMiB}M`), w.gpus > 0 && a.push(`gres/gpu=${w.gpus}`), [`NodeName=${f.name} Arch=x86_64 CoresPerSocket=${f.coresPerSocket} Sockets=${f.sockets}`, `   CPUAlloc=${w.cpus} CPUTot=${m} RealMemory=${f.memoryMiB} AllocMem=${w.memoryMiB} State=${S}`, `   Partitions=${f.partition ?? "(login-only)"} Gres=${f.gpu ? `gpu:${f.gpu.count}(${f.gpu.model})` : "(null)"}${a.length ? ` AllocTRES=${a.join(",")}` : ""}`].join(`
`);
        }).join(`

`)}
`, stderr: "", exitCode: 0 } : { stdout: "", stderr: `Node ${$} not found
`, exitCode: 1 };
      }
      if (l === "show" && (r === "partition" || r === "partitions")) {
        const k = $ ? this.opts.profile.partitions.filter((d) => d.name === $.replace(/\*$/, "")) : this.opts.profile.partitions;
        return k.length ? { stdout: `${k.map((d) => {
          const f = d.nodes.map((h) => this.opts.profile.nodes.find((g) => g.name === h)).filter((h) => h !== void 0), m = f.reduce((h, g) => h + g.sockets * g.coresPerSocket, 0), w = Math.round(f.reduce((h, g) => h + g.memoryMiB, 0) / 1024), S = f.reduce((h, g) => h + (g.gpu?.count ?? 0), 0), a = Math.floor(d.maxTimeMinutes / 60), p = a >= 24 ? `${Math.floor(a / 24)}-${String(a % 24).padStart(2, "0")}:00:00` : `${String(a).padStart(2, "0")}:00:00`, _ = [`cpu=${m}`, `mem=${w}G`, `node=${f.length}`, ...S > 0 ? [`gres/gpu=${S}`] : []].join(",");
          return [`PartitionName=${d.name}`, `   AllowGroups=ALL Default=${d.default ? "YES" : "NO"} State=UP`, `   MaxNodes=${f.length} MaxTime=${p} TotalCPUs=${m} TotalNodes=${f.length}`, `   Nodes=${ce(d.nodes)}`, `   TRES=${_}`].join(`
`);
        }).join(`

`)}
`, stderr: "", exitCode: 0 } : { stdout: "", stderr: `Partition ${$} not found
`, exitCode: 1 };
      }
      return { stdout: `Usage: scontrol show job [jobid] | scontrol show node [nodename] | scontrol show partition [name]
`, stderr: "", exitCode: 0 };
    }), n = J("sbatch", async (u, l) => {
      if (!u.length || u.includes("--help") || u.includes("-h")) return { stdout: ["Usage: sbatch [options] <script.sh> [script-args...]", "Common options:", "  -p, --partition=<name>         Target partition (default: gpu-a30)", "  -N, --nodes=<count>            Compute nodes requested (default: 1)", "  -n, --ntasks=<count>           Total Slurm tasks / ranks (default: 1)", "  --ntasks-per-node=<count>      Tasks launched per node", "  -c, --cpus-per-task=<count>    CPUs per task (default: 1)", "  --gpus-per-node=<count>        GPUs requested per node", "  --gpus-per-task=<count>        GPUs isolated per task (sets per-rank CUDA_VISIBLE_DEVICES)", "  --mem=<MB|GB>                  Memory limit (e.g. 16G)", "  -t, --time=<HH:MM:SS>          Walltime limit", "  -J, --job-name=<name>          Job label in queue", "  -o, --output=<path>            Stdout file (%j = jobid, %x = name)", "  -e, --error=<path>             Stderr file (defaults to --output)", ""].join(`
`), stderr: "", exitCode: u.length ? 0 : 1 };
      const r = Se(u, { nodes: 1, cpusPerTask: 1, gpusPerNode: 0, timeLimit: "00:15:00", exportAll: !1 });
      if (r.error) return { stdout: "", stderr: `sbatch: error: ${r.error}
`, exitCode: 1 };
      const $ = r.rest[0], k = r.rest.slice(1);
      if (!$) return { stdout: "", stderr: `sbatch: error: No batch script specified
`, exitCode: 1 };
      const d = this.opts.fs.resolvePath(l.cwd, $);
      if (!await this.opts.fs.exists(d)) return { stdout: "", stderr: `sbatch: error: Unable to open file ${$}: No such file or directory
`, exitCode: 1 };
      const f = await this.opts.fs.readFile(d), { directives: m, hasShebang: w } = _t(f);
      if (!w) return { stdout: "", stderr: `sbatch: error: This does not look like a batch script. The first line must start with #! followed by the path to an interpreter (e.g. #!/bin/bash).
`, exitCode: 1 };
      const S = { nodes: 1, cpusPerTask: 1, gpusPerNode: 0, timeLimit: "00:15:00", exportAll: !1 };
      for (const L of m) {
        const A = Se(L, S);
        if (A.error) return { stdout: "", stderr: `sbatch: error: in #SBATCH directive: ${A.error}
`, exitCode: 1 };
      }
      Se(u, S);
      const a = Pe(S);
      if ("error" in a) return { stdout: "", stderr: `sbatch: error: Batch job submission failed: ${a.error}
`, exitCode: 1 };
      const p = S.partition ?? this.defaultPartition().name, _ = this.resolveAllocation(p, a.nodes, a.cpusPerNode, a.gpusPerNode, S.memoryMiB, !1, void 0, S.cpusPerTask, a.ntasksPerNode);
      if ("error" in _) return { stdout: "", stderr: `sbatch: error: Batch job submission failed: ${_.error}
`, exitCode: 1 };
      const h = _.nodes[0].name, g = ce(_.nodes.map((L) => L.name)), C = S.outputPattern ?? "slurm-%j.out", b = S.chdir ? this.opts.fs.resolvePath(l.cwd, S.chdir) : l.cwd, P = S.outputPattern ? Ne(he(S.outputPattern, b, this.opts.fs, { jobId: this.nextJobId, jobName: S.jobName ?? ye(d), node: h, user: this.opts.profile.user })) : b, y = this.nextJobId++, I = S.jobName ?? ye(d), v = { jobId: y, jobName: I, node: h, user: this.opts.profile.user }, E = he(C, b, this.opts.fs, v), B = S.errorPattern ? he(S.errorPattern, b, this.opts.fs, v) : E, D = { id: y, name: I, user: this.opts.profile.user, partition: _.partition.name, nodes: a.nodes, ntasks: a.ntasks, ntasksPerNode: a.ntasksPerNode, cpusPerTask: S.cpusPerTask, gpusPerNode: a.gpusPerNode, gpusPerTask: a.gpusPerTask, memoryMiB: _.memMiB, timeLimit: S.timeLimit, scriptPath: d, workDir: b, stdoutPath: E, stderrPath: B, submittedAtMs: Date.now(), state: "PD", reason: "Priority", nodelist: g, exitCode: 0, elapsedSeconds: 0 };
      this.jobs.push(D), this.opts.onStateChange?.(), this.scheduleJobExecution(D, f, k, l.env, S.exportAll, C, S.errorPattern);
      const N = await this.opts.fs.exists(P) ? "" : `sbatch: warning: Output directory "${P}" does not exist yet — create it with "mkdir -p ${P}" or the job will fail to write logs.
`;
      return { stdout: `Submitted batch job ${y}
`, stderr: N, exitCode: 0 };
    }), x = J("srun", async (u, l) => {
      if (this.opts.onCommandInspect?.("srun"), !u.length || u.includes("--help") || u.includes("-h")) return { stdout: ["Usage: srun [options] <command> [args...]", "Common options:", "  -p, --partition=<name>         Target partition (default: gpu-a30)", "  -N, --nodes=<count>            Compute nodes requested", "  -n, --ntasks=<count>           Total tasks / ranks to launch", "  --ntasks-per-node=<count>      Tasks launched per node", "  -c, --cpus-per-task=<count>    CPUs per task", "  -G, --gpus-per-node=<count>    GPUs per node", "  --gpus-per-task=<count>        GPUs isolated per task (per-rank CUDA_VISIBLE_DEVICES)", "Examples:", "  srun --partition=gpu-a30 --gpus-per-node=1 nvidia-smi", "  srun --partition=gpu-a30 --ntasks=4 --gpus-per-task=1 gpu_train --ckpt-dir /scratch/cadet/ckpt", "  srun --partition=gpu-a30 --gpus-per-node=1 --pty /bin/bash", ""].join(`
`), stderr: "", exitCode: u.length ? 0 : 1 };
      const r = { nodes: 1, cpusPerTask: 1, gpusPerNode: 0, timeLimit: "00:30:00", exportAll: !0 }, $ = u.includes("--pty"), k = u.filter((M) => M !== "--pty"), d = Se(k, r);
      if (d.error) return { stdout: "", stderr: `srun: error: ${d.error}
`, exitCode: 1 };
      if (!d.rest.length) return { stdout: "", stderr: `srun: error: Missing command to execute on compute node
`, exitCode: 1 };
      const f = (d.rest[0] === "bash" || d.rest[0] === "/bin/bash" || d.rest[0] === "sh" || d.rest[0] === "/bin/sh") && d.rest[1] === "-c" && typeof d.rest[2] == "string", m = d.rest.map((M) => `'${M.replace(/'/g, "'\\''")}'`).join(" "), w = f ? d.rest[2] : m, S = f ? d.rest.slice(4) : [], a = async (M) => {
        const T = String(this.nextStepSeq++), j = ce(M.allocNodes.map((W) => W.name)), G = {};
        if (r.exportAll) for (const [W, Y] of l.env.entries()) W !== "?" && (G[W] = Y);
        else G.HOME = this.opts.profile.homeDir, G.USER = this.opts.profile.user, G.LOGNAME = this.opts.profile.user, G.SHELL = "/bin/bash", G.PATH = se, G.SCRATCH = this.opts.profile.scratchDir;
        let K = "", R = "", U = 0, H = [];
        for (let W = 0; W < M.counts.ntasks; W++) {
          const Y = Math.min(M.allocNodes.length - 1, Math.floor(W / M.counts.ntasksPerNode)), Z = W % M.counts.ntasksPerNode, O = M.allocNodes[Y].name, F = this.getTaskVisibleGpus(M.jobId, O, Z, M.counts.gpusPerTask), z = { ...G, HOSTNAME: O, PWD: M.workDir, SLURM_CLUSTER_NAME: this.opts.profile.id, SLURM_JOB_ID: String(M.jobId), SLURM_JOBID: String(M.jobId), SLURM_STEP_ID: T, SLURM_JOB_PARTITION: M.partitionName, SLURM_JOB_NODELIST: j, SLURM_NODELIST: j, SLURM_NNODES: String(M.counts.nodes), SLURM_NTASKS: String(M.counts.ntasks), SLURM_NPROCS: String(M.counts.ntasks), SLURM_NTASKS_PER_NODE: String(M.counts.ntasksPerNode), SLURM_PROCID: String(W), SLURM_LOCALID: String(Z), SLURM_NODEID: String(Y), SLURM_CPUS_PER_TASK: String(M.cpusPerTask), SLURM_GPUS_ON_NODE: String(M.counts.gpusPerNode), CUDA_VISIBLE_DEVICES: F };
          M.counts.gpusPerTask !== void 0 ? z.SLURM_GPUS_PER_TASK = String(M.counts.gpusPerTask) : delete z.SLURM_GPUS_PER_TASK, r.cpuBind && (z.SLURM_CPU_BIND = r.cpuBind), r.gpuBind && (z.SLURM_GPU_BIND = r.gpuBind);
          const ee = await this.opts.executeOnCompute({ scriptBody: w, scriptArgs: S, cwd: M.workDir, env: z });
          if (K += ee.stdout, R += ee.stderr, H = ue(ee.env), ee.exitCode !== 0) {
            U = ee.exitCode, M.counts.ntasks > 1 && (R += `srun: error: ${O}: task ${W}: Exited with exit code ${ee.exitCode}
`);
            break;
          }
        }
        return { stdout: K, stderr: R, exitCode: U, loadedModules: H };
      }, p = Number.parseInt(l.env.get("SLURM_JOB_ID") ?? "", 10), _ = !$ && Number.isFinite(p) ? this.jobs.find((M) => M.id === p && M.state === "R" && M.stdoutPath !== "(interactive pty)" && M.stdoutPath !== "(srun)") : void 0;
      if (_) {
        if (r.explicitPartition && r.partition !== _.partition) return { stdout: "", stderr: `srun: error: Unable to create step for job ${_.id}: Requested partition "${r.partition}" does not match allocation "${_.partition}"
`, exitCode: 1 };
        r.explicitNodes || (r.nodes = _.nodes), r.ntasks === void 0 && r.ntasksPerNode === void 0 && (r.ntasks = _.ntasks ?? 1, r.ntasksPerNode = _.ntasksPerNode ?? 1), r.explicitCpusPerTask || (r.cpusPerTask = _.cpusPerTask), r.gpusPerTask === void 0 && (r.gpusPerTask = _.gpusPerTask), !r.explicitGpus && r.gpusPerTask === void 0 && (r.gpusPerNode = _.gpusPerNode);
        const M = Pe(r);
        if ("error" in M) return { stdout: "", stderr: `srun: error: ${M.error}
`, exitCode: 1 };
        if (M.nodes > _.nodes) return { stdout: "", stderr: `srun: error: Unable to create step for job ${_.id}: Step requested ${M.nodes} nodes, but job allocation has ${_.nodes}
`, exitCode: 1 };
        if (M.gpusPerNode > _.gpusPerNode) return { stdout: "", stderr: `srun: error: Unable to create step for job ${_.id}: Step requires ${M.gpusPerNode} GPUs/node, but job allocation only reserved ${_.gpusPerNode} GPU(s)/node
`, exitCode: 1 };
        const T = re(_.nodelist).slice(0, M.nodes).map((R) => this.opts.profile.nodes.find((U) => U.name === R)).filter((R) => !!R), j = T[0];
        if (j && M.cpusPerNode > j.sockets * j.coresPerSocket) return { stdout: "", stderr: `srun: error: Requested ${M.cpusPerNode} CPUs/node exceeds ${j.name} capacity (${j.sockets * j.coresPerSocket} CPUs)
`, exitCode: 1 };
        const G = r.chdir ? this.opts.fs.resolvePath(l.cwd, r.chdir) : l.cwd, K = await a({ jobId: _.id, partitionName: _.partition, allocNodes: T, counts: M, cpusPerTask: r.cpusPerTask, workDir: G });
        return K.loadedModules.length && (_.loadedModulesAtFinish = K.loadedModules), { stdout: K.stdout, stderr: K.stderr, exitCode: K.exitCode };
      }
      const h = !$ && !r.explicitPartition && !r.explicitGpus && Number.isFinite(p) ? this.jobs.find((M) => M.id === p && M.state === "R") : void 0;
      !r.explicitCpusPerTask && h && (r.cpusPerTask = h.cpusPerTask);
      const g = Pe(r);
      if ("error" in g) return { stdout: "", stderr: `srun: error: ${g.error}
`, exitCode: 1 };
      const C = r.partition ?? h?.partition ?? this.defaultPartition().name, b = this.resolveAllocation(C, g.nodes, g.cpusPerNode, g.gpusPerNode, r.memoryMiB, !0, h?.id, r.cpusPerTask, g.ntasksPerNode);
      if ("error" in b) return { stdout: "", stderr: `srun: error: Unable to allocate resources: ${b.error}
`, exitCode: 1 };
      const P = b.nodes[0].name, y = ce(b.nodes.map((M) => M.name)), I = this.nextJobId++;
      this.assignJobResources(I, b.nodes, g.gpusPerNode);
      const v = this.getTaskVisibleGpus(I, P, 0, g.gpusPerTask), E = r.chdir ? this.opts.fs.resolvePath(l.cwd, r.chdir) : l.cwd, B = ye(d.rest[0]), D = /* @__PURE__ */ new Set(["bash", "sh", "zsh"]), N = d.rest.slice(1).every((M) => M === "-i" || M === "-l" || M === "--login");
      if ($ && D.has(B) && N && this.opts.onEnterInteractiveShell) {
        const M = {};
        if (r.exportAll) for (const [j, G] of l.env.entries()) j !== "?" && (M[j] = G);
        else M.HOME = this.opts.profile.homeDir, M.USER = this.opts.profile.user, M.LOGNAME = this.opts.profile.user, M.SHELL = "/bin/bash", M.PATH = se, M.SCRATCH = this.opts.profile.scratchDir;
        M.HOSTNAME = P, M.PWD = E, M.SLURM_CLUSTER_NAME = this.opts.profile.id, M.SLURM_JOB_ID = String(I), M.SLURM_JOBID = String(I), M.SLURM_JOB_PARTITION = b.partition.name, M.SLURM_JOB_NODELIST = y, M.SLURM_NODELIST = y, M.SLURM_NNODES = String(g.nodes), M.SLURM_NTASKS = String(g.ntasks), M.SLURM_NPROCS = String(g.ntasks), M.SLURM_NTASKS_PER_NODE = String(g.ntasksPerNode), M.SLURM_PROCID = "0", M.SLURM_LOCALID = "0", M.SLURM_NODEID = "0", M.SLURM_CPUS_PER_TASK = String(r.cpusPerTask), M.SLURM_GPUS_ON_NODE = String(g.gpusPerNode), M.CUDA_VISIBLE_DEVICES = v, g.gpusPerTask !== void 0 && (M.SLURM_GPUS_PER_TASK = String(g.gpusPerTask)), r.cpuBind && (M.SLURM_CPU_BIND = r.cpuBind);
        const T = { id: I, name: r.jobName ?? "interactive", user: this.opts.profile.user, partition: b.partition.name, nodes: g.nodes, ntasks: g.ntasks, ntasksPerNode: g.ntasksPerNode, cpusPerTask: r.cpusPerTask, gpusPerNode: g.gpusPerNode, gpusPerTask: g.gpusPerTask, memoryMiB: b.memMiB, timeLimit: r.timeLimit, scriptPath: d.rest.join(" "), workDir: E, stdoutPath: "(interactive pty)", stderrPath: "(interactive pty)", submittedAtMs: Date.now(), state: "R", reason: "None", nodelist: y, exitCode: 0, elapsedSeconds: 1 };
        return this.jobs.push(T), this.opts.onEnterInteractiveShell({ job: T, cwd: E, env: M }), this.opts.onStateChange?.(), { stdout: [`srun: job ${I} queued and waiting for resources`, `srun: job ${I} has been allocated resources (${y}, ${g.gpusPerNode} GPU${g.gpusPerNode === 1 ? "" : "s"})`, ""].join(`
`), stderr: "", exitCode: 0 };
      }
      const L = { id: I, name: r.jobName ?? B, user: this.opts.profile.user, partition: b.partition.name, nodes: g.nodes, ntasks: g.ntasks, ntasksPerNode: g.ntasksPerNode, cpusPerTask: r.cpusPerTask, gpusPerNode: g.gpusPerNode, gpusPerTask: g.gpusPerTask, memoryMiB: b.memMiB, timeLimit: r.timeLimit, scriptPath: d.rest.join(" "), workDir: E, stdoutPath: "(srun)", stderrPath: "(srun)", submittedAtMs: Date.now(), state: "R", reason: "None", nodelist: y, exitCode: 0, elapsedSeconds: 1 };
      this.jobs.push(L), this.opts.onStateChange?.();
      const A = await a({ jobId: I, partitionName: b.partition.name, allocNodes: b.nodes, counts: g, cpusPerTask: r.cpusPerTask, workDir: E });
      return this.clearJobResources(I), L.exitCode = A.exitCode, L.loadedModulesAtFinish = A.loadedModules, L.state = A.exitCode === 0 ? "CD" : "F", L.reason = A.exitCode === 0 ? "None" : "NonZeroExitCode", this.opts.onStateChange?.(), { stdout: A.stdout, stderr: A.stderr, exitCode: A.exitCode };
    });
    return [e, i, o, t, c, n, x];
  }
}
function Ge(s) {
  return `'${s.replace(/'/g, "'\\''")}'`;
}
function oe(s) {
  return s.id.split("/")[0] ?? s.family;
}
function ne(s) {
  return s.spackHash ?? s.id.replace(/[^a-z0-9]/gi, "").slice(0, 7).padEnd(7, "0");
}
function wt(s) {
  return s.spackSpec ?? `${oe(s)}@${s.version}%gcc@13.2.0 arch=linux-rocky9-x86_64_v4`;
}
function ve(s, e) {
  if (!e || !e.trim()) return [...s];
  const i = e.trim().toLowerCase();
  if (i.startsWith("/")) {
    const n = i.slice(1);
    return s.filter((x) => ne(x).toLowerCase().startsWith(n));
  }
  const o = i.split("%")[0].split("+")[0].split("~")[0].trim();
  let t = o, c;
  if (o.includes("@")) {
    const n = o.indexOf("@");
    t = o.slice(0, n), c = o.slice(n + 1);
  } else if (o.includes("/")) {
    const n = o.indexOf("/");
    t = o.slice(0, n), c = o.slice(n + 1);
  }
  return s.filter((n) => {
    const x = oe(n).toLowerCase(), u = n.family.toLowerCase(), l = !c && (n.spackDeps ?? []).some(($) => $.toLowerCase().split("@")[0] === t);
    if (!(!t || x === t || u === t || x.includes(t) || l)) return !1;
    if (!c) return !0;
    const r = n.id.split("/")[1]?.toLowerCase() ?? "";
    return n.version.toLowerCase().startsWith(c) || r === c || r.startsWith(c);
  });
}
function He(s, e) {
  const i = ve(s, e);
  if (i.length === 0) return {};
  if (i.length === 1) return { spec: i[0] };
  const o = i.find((c) => c.default) ?? i.at(-1), t = i.filter((c) => c.id !== o.id).map((c) => `${oe(c)}@${c.version}`);
  return { spec: o, ambiguousNote: `Multiple versions matched "${e}" (${t.join(", ")}); selected default ${oe(o)}@${o.version}.` };
}
function Pt(s, e) {
  return J("__spack_eval", async (i, o) => {
    const t = i[0] ?? "help", c = i.slice(1), n = ue(o.env);
    if (t === "help" || t === "--help" || t === "-h") return { stdout: ["spack — HPC4 read-only package & binary-cache inspector (/opt/spack)", "Usage:", "  spack find [-p] [-l] [-v] [-d] [spec]   List installed Spack packages (-p shows /opt/spack prefixes)", "  spack info <package>                    Inspect versions, variants, dependencies, and Lmod module", "  spack spec [-I] <spec>                  Display concretized dependency DAG in /opt/spack", '  spack load [--sh] <spec>                Activate package in current shell (prefer "module load" in sbatch!)', "  spack unload [--all | <spec>]           Remove package from current shell", "", "Note: /opt/spack is an admin-curated read-only upstream cache. Inspect builds with", '"spack find -p" / "module show <mod>" and activate them reproducibly via "module load <mod>".', ""].join(`
`), stderr: "", exitCode: 0 };
    if (t === "--version" || t === "-V") return { stdout: `0.23.1 (hpc4-readonly-upstream)
`, stderr: "", exitCode: 0 };
    if (t === "install" || t === "uninstall" || t === "gc" || t === "reindex" || t === "concretize" || t === "env") return { stdout: "", stderr: [`==> Error: Permission denied: /opt/spack is mounted read-only on ${o.env.get("HOSTNAME") || s.loginHost}.`, "HPC4 pre-builds validated toolchains in the shared /opt/spack binary cache.", 'Inspect installed trees with "spack find -p" or "spack info <pkg>", then activate', 'them in your shell or #SBATCH script with "module load <name>".', ""].join(`
`), exitCode: 1 };
    if (t === "find") {
      if (c.includes("-h") || c.includes("--help")) return { stdout: ["Usage: spack find [-p|--paths] [-l|--long] [-v|--variants] [-d|--deps] [--loaded] [spec]", "  -p, --paths      Show installation prefix under /opt/spack for each package", "  -l, --long       Include 7-character Spack DAG hash prefix", "  -v, --variants   Show build variants (+cuda, cuda_arch, schedulers)", "  -d, --deps       Show concretized dependency tree", "  --loaded         Filter to packages active in current shell", ""].join(`
`), stderr: "", exitCode: 0 };
      let x = !1, u = !1, l = !1, r = !1, $ = !1;
      const k = [];
      for (const w of c) if (w === "--paths") x = !0;
      else if (w === "--long") u = !0;
      else if (w === "--variants") l = !0;
      else if (w === "--deps") r = !0;
      else if (w === "--loaded") $ = !0;
      else if (/^-[plvdL]+$/.test(w)) w.includes("p") && (x = !0), (w.includes("l") || w.includes("L")) && (u = !0), w.includes("v") && (l = !0), w.includes("d") && (r = !0);
      else {
        if (w.startsWith("-")) return { stdout: "", stderr: `spack find: unrecognized option "${w}"
`, exitCode: 1 };
        k.push(w);
      }
      let d = [...s.modules];
      $ && (d = d.filter((w) => n.includes(w.id)));
      const f = k.length === 0 ? d : d.filter((w) => k.some((S) => ve([w], S).length > 0));
      if (f.length === 0) return { stdout: `==> No ${$ ? "loaded packages" : `installed packages matching "${k.join(" ")}"`} found in /opt/spack.
`, stderr: "", exitCode: 0 };
      const m = ["-- linux-rocky9-x86_64_v4 / gcc@13.2.0 --------------------------"];
      if (!x && !u && !l && !r) m.push(f.map((w) => `${oe(w)}@${w.version}`).join("  "));
      else for (const w of f) {
        const S = u ? `${ne(w)} ` : "", a = l && w.spackVariants ? ` ${w.spackVariants}` : "", p = `${S}${oe(w)}@${w.version}${a}`, _ = x ? `  ${w.prefix}` : "";
        if (m.push(x ? `${p.padEnd(l ? 56 : 26)}${_}` : p), r) for (const h of w.spackDeps ?? []) {
          const [g, C] = h.split("/"), b = u && C ? `${C} ` : "";
          m.push(`    ${b}^${g}`);
        }
      }
      return m.push(`==> ${f.length} installed package${f.length === 1 ? "" : "s"}`), m.push(""), { stdout: m.join(`
`), stderr: "", exitCode: 0 };
    }
    if (t === "info") {
      const x = c.find((r) => !r.startsWith("-"));
      if (!x || c.includes("-h") || c.includes("--help")) return { stdout: `Usage: spack info <package>
Example: spack info cuda
`, stderr: x ? "" : `spack info: error: package name required
`, exitCode: x ? 0 : 1 };
      const u = ve(s.modules, x);
      if (!u.length) return { stdout: "", stderr: `==> Error: Package "${x}" not found in /opt/spack.
Try "spack find" to list installed packages.
`, exitCode: 1 };
      const l = u.find((r) => r.default) ?? u[0];
      return { stdout: [`Package:    ${oe(l)}`, `Summary:    ${l.summary}`, "Upstream:   /opt/spack (read-only binary cache)", "", "Installed Builds & Lmod Mappings:", ...u.map((r) => `  ${(oe(r) + "@" + r.version).padEnd(16)} /${ne(r)}  prefix=${r.prefix}  ->  module load ${r.id}${r.default ? " (default)" : ""}`), "", `Variants:   ${l.spackVariants ?? "(standard)"}`, `Depends on: ${(l.spackDeps ?? []).map((r) => r.split("/")[0]).join(", ") || "(none)"}`, `Executables:${(l.executables ?? []).map((r) => ` ${r.name}`).join(",") || " (libraries only)"}`, ""].join(`
`), stderr: "", exitCode: 0 };
    }
    if (t === "spec") {
      const x = c.find(($) => !$.startsWith("-"));
      if (!x || c.includes("-h") || c.includes("--help")) return { stdout: `Usage: spack spec [-I] <spec>
Example: spack spec -I cuda@12.8
`, stderr: x ? "" : `spack spec: error: spec required
`, exitCode: x ? 0 : 1 };
      const { spec: u } = He(s.modules, x);
      if (!u) return { stdout: "", stderr: `==> Error: No binary-cache spec matching "${x}" in /opt/spack.
`, exitCode: 1 };
      const l = wt(u), r = u.spackVariants ? ` ${u.spackVariants}` : "";
      return { stdout: ["Input spec", "--------------------------------", ` -   ${x}`, "", "Concretized (/opt/spack binary cache)", "--------------------------------", `[+]  ${l}${r} /${ne(u)}`, `         prefix: ${u.prefix}  (Lmod: module load ${u.id})`, ...(u.spackDeps ?? []).map(($) => {
        const [k, d] = $.split("/");
        return `[+]      ^${k}%gcc@13.2.0 arch=linux-rocky9-x86_64_v4${d ? ` /${d}` : ""}`;
      }), ""].join(`
`), stderr: "", exitCode: 0 };
    }
    if (t === "load") {
      if (c.includes("-h") || c.includes("--help")) return { stdout: ["Usage: spack load [--sh] <spec>", "Activates an installed /opt/spack prefix in the current shell.", 'Note: In #SBATCH batch scripts, prefer "module load <mod>" for fast, pinned Lmod activation.', ""].join(`
`), stderr: "", exitCode: 0 };
      const x = c.includes("--sh"), u = c.filter((d) => !d.startsWith("-"));
      if (!u.length) return { stdout: "", stderr: `spack load: error: specify at least one package spec (e.g. spack load cuda@12.8)
`, exitCode: 1 };
      const l = [...n], r = [], $ = new Set((o.env.get("SPACK_LOADED_HASHES") ?? "").split(":").filter(Boolean));
      for (const d of u) {
        const f = He(s.modules, d);
        if (!f.spec) return { stdout: "", stderr: `==> Error: "${d}" does not match any installed package in /opt/spack. Try "spack find -p".
`, exitCode: 1 };
        const m = f.spec;
        f.ambiguousNote && r.push(`==> Note: ${f.ambiguousNote}`);
        const w = l.findIndex((S) => {
          const a = s.modules.find((p) => p.id === S);
          return a && a.family === m.family && a.id !== m.id;
        });
        if (w >= 0) {
          const S = s.modules.find((a) => a.id === l[w]);
          S && $.delete(ne(S)), l[w] = m.id;
        } else l.includes(m.id) || l.push(m.id);
        $.add(ne(m)), r.push(`==> Warning: "spack load ${oe(m)}@${m.version}" activated ${m.prefix} dynamically.`, `    For reproducible batch jobs (#SBATCH), prefer "module load ${m.id}" instead of "spack load".`);
      }
      const k = ae(s, o.env, l) + ($.size ? `export SPACK_LOADED_HASHES=${Ge([...$].join(":"))}
` : `unset SPACK_LOADED_HASHES
`);
      return x ? { stdout: `${r.map((d) => `# ${d}`).join(`
`)}
${k}`, stderr: "", exitCode: 0 } : { stdout: k, stderr: `${r.join(`
`)}
`, exitCode: 0 };
    }
    if (t === "unload") {
      const x = c.includes("--all") || c.includes("-a"), u = c.filter(($) => !$.startsWith("-"));
      if (!x && !u.length) return { stdout: "", stderr: `spack unload: error: specify a package spec or --all
`, exitCode: 1 };
      const l = x ? [] : n.filter(($) => {
        const k = s.modules.find((d) => d.id === $);
        return k ? !u.some((d) => ve([k], d).length > 0) : !0;
      }), r = l.map(($) => s.modules.find((k) => k.id === $)).filter(($) => !!$).map(ne);
      return { stdout: ae(s, o.env, l) + (r.length ? `export SPACK_LOADED_HASHES=${Ge(r.join(":"))}
` : `unset SPACK_LOADED_HASHES
`), stderr: "", exitCode: 0 };
    }
    return { stdout: "", stderr: `spack: unknown subcommand "${t}". Try "spack --help".
`, exitCode: 1 };
  });
}
async function ke(s, e, i = 25e3) {
  let o = 0, t = 0, c = 0;
  const n = async (x) => {
    if (c >= i) return;
    let u;
    try {
      u = [...await s.readdir(x)];
    } catch {
      return;
    }
    for (const l of u) {
      if (c >= i) return;
      c++;
      const r = x === "/" ? `/${l}` : `${x}/${l}`;
      try {
        const $ = await s.stat(r);
        o++, $.isDirectory ? await n(r) : t += $.size;
      } catch {
      }
    }
  };
  return await s.exists(e) && await n(e), { files: o, bytes: t };
}
function Ie(s, e) {
  let i;
  for (const o of s) (e === o.path || e.startsWith(`${o.path}/`)) && (!i || o.path.length > i.path.length) && (i = o);
  return i;
}
function yt(s) {
  return s >= 1e6 ? `${(s / 1e6).toFixed(1)}M` : s >= 1e3 ? `${(s / 1e3).toFixed(1)}k` : String(s);
}
function me(s, e) {
  return s.nodes.find((i) => i.name === e) ?? s.nodes.find((i) => i.name === s.loginHost) ?? s.nodes[0];
}
const xe = { sinfo: ["sinfo — View Slurm partitions and compute-node availability.", "  sinfo                  Show partitions, state, time limits, and nodelist", "  sinfo -N -l            List individual nodes with CPU, memory, and GPU GRES"].join(`
`), sbatch: ["sbatch — Submit a batch script to Slurm for compute-node execution.", "  sbatch job.sh                              Submit script using its #SBATCH headers", "  sbatch -p gpu-a30 --ntasks=4 --gpus-per-task=1 job.sh   1 GPU isolated per task"].join(`
`), squeue: ["squeue — Inspect queued (PD) and running (R) Slurm jobs.", "  squeue                 List active jobs in queue", "  squeue -u $USER        Show only your submitted jobs"].join(`
`), scancel: ["scancel — Cancel a queued or running Slurm job.", "  scancel 1405015        Cancel job by JobID", "  scancel -u $USER       Cancel all of your active jobs"].join(`
`), sacct: ["sacct — View accounting history and exit codes of submitted jobs.", "  sacct                  Show JobID, JobName, Partition, State, and ExitCode"].join(`
`), srun: ["srun — Launch a command or interactive shell inside a Slurm compute allocation.", "  srun --partition=gpu-a30 --gpus-per-node=1 nvidia-smi", '  srun --partition=gpu-a30 --gpus-per-node=1 --pty /bin/bash   (interactive node shell; type "exit" to leave)'].join(`
`), module: ["module (Lmod) — Modify current shell environment to activate Spack software.", "  module avail           List available toolkits in /etc/modulefiles", "  module show cuda/12.8  Inspect /opt/spack prefix, PATH, and CUDA_HOME changes", "  module load cuda/12.8  Prepend CUDA 12.8 bin/lib paths to current shell", "  module list            Show currently loaded modules", "  module purge           Unload all active modules"].join(`
`), spack: ["spack — Inspect pre-built packages and prefixes in the read-only /opt/spack cache.", "  spack find -p          List installed Spack specs and their /opt/spack prefixes", "  spack info cuda        Inspect versions, variants, dependencies, and Lmod module", "  spack spec cuda@12.8   Show concretized dependency DAG in /opt/spack", '  Note: Prefer "module load <mod>" in #SBATCH scripts over "spack load".'].join(`
`), df: ["df — Report filesystem byte and inode usage across cluster mounts.", "  df -h                  Show byte capacity and inode usage across /home, /scratch, /opt/spack", "  df -i                  Show exact inode counts, free inodes, and IUse%"].join(`
`), quota: ["quota — Display per-user storage space and file-count (inode) quotas.", "  quota -s               Compare /home/cadet (tight inode cap) vs /scratch/cadet (parallel)"].join(`
`), gpu_train: ["gpu_train — Simulated multi-rank CUDA/NCCL training & checkpoint benchmark (in cuda/12.8).", "  srun --ntasks=4 --gpus-per-task=1 gpu_train --steps 250 --ckpt-dir /scratch/cadet/ckpt"].join(`
`), ml: ["ml (Lmod shorthand) — Fast front-end for module list, subcommands, and load/unload.", "  ml                     List currently loaded modules", '  ml av                  List available toolkits (same as "module avail")', "  ml cuda/12.8           Load cuda/12.8 into current shell", '  ml -cuda/12.8          Unload cuda/12.8 ("ml -cuda/12.8 cuda/11.8" swaps in one command)'].join(`
`), "nvidia-smi": ["nvidia-smi — Display NVIDIA GPU device status and memory usage.", "  Note: login01 has no GPUs attached. Run via sbatch or srun on gpu-a30 / gpu-4090d."].join(`
`), nano: ["nano — Beginner-friendly terminal file editor.", "  nano job.sh            Open job.sh in the terminal buffer (Ctrl+O / Ctrl+S save, Ctrl+X exit)"].join(`
`), vim: ["vim — Modal terminal file editor (Normal, Insert, and :command modes).", '  vim job.sh             Press "i" to insert, "Esc" for Normal mode, ":wq" to save & quit, ":q!" to discard'].join(`
`), ssh: ["ssh — Connect to a node (compute nodes require an active Slurm job via pam_slurm_adopt).", "  ssh gpu01              Attach to gpu01 if you hold a running (R) Slurm allocation there"].join(`
`), ...dt };
function Nt(s, e) {
  const i = J("hostname", async (h, g) => ({ stdout: `${g.env.get("HOSTNAME") || s.loginHost}
`, stderr: "", exitCode: 0 })), o = J("lscpu", async (h, g) => {
    e.onHardwareInspect?.("lscpu");
    const C = g.env.get("HOSTNAME") || s.loginHost, b = me(s, C), P = b.sockets * b.coresPerSocket, y = [];
    for (let v = 0; v < b.sockets; v++) {
      const E = v * b.coresPerSocket, B = E + b.coresPerSocket - 1;
      y.push(`NUMA node${v} CPU(s):       ${E}-${B}`);
    }
    const I = b.caches ? [`L1d cache:               ${b.caches.l1d}`, `L1i cache:               ${b.caches.l1i}`, `L2 cache:                ${b.caches.l2}`, `L3 cache:                ${b.caches.l3}`] : [];
    return { stdout: ["Architecture:            x86_64", "CPU op-mode(s):          32-bit, 64-bit", `CPU(s):                  ${P}`, "Thread(s) per core:      1", `Core(s) per socket:      ${b.coresPerSocket}`, `Socket(s):               ${b.sockets}`, `NUMA node(s):            ${b.sockets}`, `Model name:              ${b.cpuModel}`, ...I, ...y, `Host role:               ${b.role === "login" ? "shared login node (no heavy compute)" : `compute node (${b.partition})`}`, ""].join(`
`), stderr: "", exitCode: 0 };
  }), t = J("free", async (h, g) => {
    e.onHardwareInspect?.("free");
    const C = h.includes("-h") || h.includes("--human"), b = g.env.get("HOSTNAME") || s.loginHost, P = me(s, b), y = P.memoryMiB, I = Math.round(y * 0.08), v = b === s.loginHost ? e.processes.reduce((L, A) => L + A.memoryMiB, 0) : 0, E = e.getNodeAllocatedMemMiB?.(P.name) ?? 0, B = Math.min(y - 1024, I + v + E), D = Math.max(0, y - B), N = (L) => C ? `${Math.round(L / 1024)}Gi` : String(L);
    return { stdout: ["               total        used        free      shared  buff/cache   available", `Mem:       ${N(y).padStart(9)}   ${N(B).padStart(9)}   ${N(D).padStart(9)}   ${N(64).padStart(9)}   ${N(1024).padStart(9)}   ${N(D).padStart(9)}`, ""].join(`
`), stderr: "", exitCode: 0 };
  }), c = J("nvidia-smi", async (h, g) => {
    e.onHardwareInspect?.("nvidia-smi");
    const C = g.env.get("HOSTNAME") || s.loginHost, b = me(s, C);
    if (!b.gpu) return { stdout: "", stderr: ["NVIDIA-SMI has failed because it couldn't communicate with the NVIDIA driver.", `Hint: ${C} is a ${b.role} node with 0 GPUs. Submit GPU work to gpu-a30 or gpu-4090d via sbatch or srun.`, ""].join(`
`), exitCode: 9 };
    const P = g.env.get("CUDA_VISIBLE_DEVICES"), y = P !== void 0 && P !== "" ? P.split(",").map((I) => Number.parseInt(I.trim(), 10)).filter(Number.isFinite) : [];
    return y.length ? h.includes("-L") || h.includes("--list-gpus") ? { stdout: `${y.map((I, v) => `GPU ${v}: ${b.gpu.model} (UUID: GPU-${C}-0${I})`).join(`
`)}
`, stderr: "", exitCode: 0 } : { stdout: ["+-----------------------------------------------------------------------------------------+", "| NVIDIA-SMI 570.86.15              Driver Version: 570.86.15      CUDA Version: 12.8     |", "|-----------------------------------------+------------------------+----------------------+", "| GPU  Name                 Persistence-M | Bus-Id          Disp.A | Volatile Uncorr. ECC |", "| Fan  Temp   Perf          Pwr:Usage/Cap |           Memory-Usage | GPU-Util  Compute M. |", "|=========================================+========================+======================|", ...y.map((I, v) => [`|   ${String(v).padStart(1)}  ${b.gpu.model.padEnd(26)} On  |   00000000:${String(17 + v).padStart(2, "0")}:00.0 Off |                    0 |`, `| N/A   38C    P0              34W / 165W |       0MiB / ${String(b.gpu.memoryMiB).padStart(5)}MiB |      0%      Default |`, "+-----------------------------------------+------------------------+----------------------+"].join(`
`)), ""].join(`
`), stderr: "", exitCode: 0 } : { stdout: "", stderr: `No GPU devices allocated to this job on ${C} (CUDA_VISIBLE_DEVICES is empty). Request --gpus-per-node=1 or more.
`, exitCode: 6 };
  }), n = J("ps", async () => (e.onProcessSeen?.(e.processes.map((h) => h.pid)), { stdout: ["USER         PID  %CPU   MEM COMMAND", ...e.processes.map((h) => `${h.user.padEnd(10)} ${String(h.pid).padStart(5)} ${h.cpu.toFixed(1).padStart(5)} ${String(h.memoryMiB).padStart(5)}M ${h.command}`), ""].join(`
`), stderr: "", exitCode: 0 })), x = J("kill", async (h) => {
    const g = h.filter((C) => !C.startsWith("-"));
    if (!g.length) return { stdout: "", stderr: `kill: usage: kill [-9] <pid>
`, exitCode: 1 };
    for (const C of g) {
      const b = Number.parseInt(C, 10), P = e.processes.findIndex((y) => y.pid === b);
      if (P < 0) return { stdout: "", stderr: `bash: kill: (${C}) - No such process
`, exitCode: 1 };
      if (e.processes[P].user === "root") return { stdout: "", stderr: `bash: kill: (${b}) - Operation not permitted
`, exitCode: 1 };
      e.processes.splice(P, 1), e.onProcessKilled?.(b);
    }
    return { stdout: "", stderr: "", exitCode: 0 };
  }), u = J("tldr", async (h) => {
    const g = h[0];
    if (!g) return { stdout: `Available quick references: ${Object.keys(xe).join(", ")}
Usage: tldr <command>
`, stderr: "", exitCode: 0 };
    const C = xe[g];
    return C ? { stdout: `${C}
`, stderr: "", exitCode: 0 } : { stdout: "", stderr: `No tldr entry for "${g}". Try "${g} --help" or one of: ${Object.keys(xe).join(", ")}
`, exitCode: 1 };
  }), l = J("__hpc_vec_bench", async (h, g) => {
    let C = "12.8", b = 1024;
    for (let D = 0; D < h.length; D++) {
      const N = h[D];
      if (N === "--cuda-release" && h[D + 1]) C = h[++D];
      else if ((N === "--n" || N === "-n") && h[D + 1]) b = Number.parseInt(h[++D], 10);
      else if (N.startsWith("--n=")) b = Number.parseInt(N.slice(4), 10);
      else if (N === "--help" || N === "-h") return { stdout: ["vec_bench — Simulated CUDA triad vector-bandwidth benchmark", "Usage: vec_bench --n <elements>", 'Output: CSV line "n,host,gpu,cuda,bandwidth_gbps"', "Requires an allocated GPU node (sbatch / srun with --gpus-per-node >= 1).", ""].join(`
`), stderr: "", exitCode: 0 };
    }
    const P = g.env.get("HOSTNAME") || s.loginHost, y = me(s, P);
    if (y.role === "login" || !y.gpu) return { stdout: "", stderr: `vec_bench: FATAL: cannot initialize CUDA device on ${P} (${y.role} node has no GPUs). Submit via sbatch to gpu-a30!
`, exitCode: 2 };
    if (!(g.env.get("CUDA_VISIBLE_DEVICES") ?? "").trim()) return { stdout: "", stderr: `vec_bench: FATAL: CUDA_VISIBLE_DEVICES is unset on ${P}. Did you request --gpus-per-node=1 in #SBATCH?
`, exitCode: 3 };
    if (!Number.isFinite(b) || b <= 0) return { stdout: "", stderr: `vec_bench: invalid --n value (expected positive integer).
`, exitCode: 1 };
    const I = y.gpu.model.includes("4090") ? 915 : 842, v = b / (b + 2048), E = (I * (0.22 + 0.78 * v)).toFixed(1), B = y.gpu.model.replace(/\s+/g, "_");
    return { stdout: `${b},${P},${B},cuda-${C},${E}
`, stderr: "", exitCode: 0 };
  }), r = (h, g) => J(h, async (C, b) => {
    if (C.includes("--help") || C.includes("-h")) return { stdout: `${xe[g]}
`, stderr: "", exitCode: 0 };
    const P = C.find((I) => !I.startsWith("-") && !I.startsWith("+"));
    if (!P) return { stdout: "", stderr: `${h}: missing file operand (example: ${h} job.sh)
`, exitCode: 1 };
    if (!e.onOpenEditor) return { stdout: "", stderr: `${h}: interactive terminal editor requires an attached UI session.
`, exitCode: 1 };
    const y = await e.onOpenEditor(g, P, b.cwd);
    return y.ok ? { stdout: "", stderr: "", exitCode: 0 } : { stdout: "", stderr: `${h}: ${y.message}
`, exitCode: 1 };
  }), $ = r("nano", "nano"), k = r("vim", "vim"), d = r("vi", "vim"), f = J("ssh", async (h, g) => {
    const C = h.filter((y) => !y.startsWith("-"))[0];
    if (!C || h.includes("--help")) return { stdout: `Usage: ssh [user@]<hostname>
Compute nodes only accept SSH when you hold an active Slurm allocation (pam_slurm_adopt).
`, stderr: "", exitCode: C ? 0 : 255 };
    const b = C.includes("@") ? C.split("@").at(-1) : C;
    if (!e.onAttachSshNode) return { stdout: "", stderr: `ssh: Could not resolve hostname ${b}
`, exitCode: 255 };
    const P = await e.onAttachSshNode(b, g.cwd, g.env);
    return P.ok ? { stdout: P.message ? `${P.message}
` : "", stderr: "", exitCode: 0 } : { stdout: "", stderr: `${P.message}
`, exitCode: P.exitCode ?? 255 };
  }), m = J("__hpc_compiler_stub", async (h, g) => {
    const C = h[0] ?? "gcc", b = h[1] ?? "13.2.0", P = h.slice(2);
    if (P.includes("--help") || P.includes("-h")) return { stdout: `Usage: ${C} [options] <source-file...> [-o <output>]
`, stderr: "", exitCode: 0 };
    let y, I = !1;
    const v = [], E = /* @__PURE__ */ new Set(["-I", "-L", "-l", "-D", "-U", "-arch", "-gencode", "-Xcompiler", "-std"]);
    for (let U = 0; U < P.length; U++) {
      const H = P[U];
      if (H === "-o") {
        const W = P[++U];
        if (!W) return { stdout: "", stderr: `${C}: error: missing filename after '-o'
`, exitCode: 1 };
        y = W;
      } else if (H.startsWith("-o") && H.length > 2) y = H.slice(2);
      else if (H === "-c") I = !0;
      else if (E.has(H)) U++;
      else {
        if (H.startsWith("-")) continue;
        v.push(H);
      }
    }
    if (!v.length) return { stdout: "", stderr: `${C}: fatal error: no input files
compilation terminated.
`, exitCode: 1 };
    for (const U of v) {
      const H = e.fs.resolvePath(g.cwd, U);
      if (!await e.fs.exists(H)) return { stdout: "", stderr: `${C}: error: ${U}: No such file or directory
${C}: fatal error: no input files
compilation terminated.
`, exitCode: 1 };
    }
    const B = v[0], D = I ? `${B.replace(/\.[^./]+$/, "").split("/").at(-1) ?? "out"}.o` : "a.out", N = e.fs.resolvePath(g.cwd, y ?? D), L = N.lastIndexOf("/");
    if (L > 0 && await e.fs.mkdir(N.slice(0, L), { recursive: !0 }), I) return await e.fs.writeFile(N, `# simulated object (${C} ${b}): ${v.join(" ")}
`), { stdout: "", stderr: "", exitCode: 0 };
    const A = (await Promise.all(v.map(async (U) => e.fs.readFile(e.fs.resolvePath(g.cwd, U))))).join(`
`), M = [...A.matchAll(/printf\s*\(\s*"([^"\\]*(?:\\.[^"\\]*)*)"/g)], T = [...A.matchAll(/<<\s*"([^"\\]*(?:\\.[^"\\]*)*)"/g)], j = [...M.map((U) => U[1].replace(/\\n/g, `
`).replace(/\\t/g, "	")), ...T.map((U) => U[1].replace(/\\n/g, `
`).replace(/\\t/g, "	"))], G = C === "nvcc" || v.some((U) => U.endsWith(".cu")), K = C === "mpicc" || C === "mpicxx" || /\bMPI_Init\b/.test(A), R = ["#!/bin/bash"];
    if (G && R.push('if [ "${HOSTNAME:-login01}" = "login01" ] || [ -z "${CUDA_VISIBLE_DEVICES:-}" ]; then', '  echo "CUDA runtime error: no CUDA-capable device is detected (allocate a GPU node via srun or sbatch)" >&2', "  exit 1", "fi"), j.length) {
      const U = j.join(""), H = U.endsWith(`
`) ? U.slice(0, -1) : U;
      for (const W of H.split(`
`)) R.push(`echo ${JSON.stringify(W)}`);
    } else K ? R.push(`echo "[rank \${OMPI_COMM_WORLD_RANK:-0}/\${OMPI_COMM_WORLD_SIZE:-1} on $(hostname)] MPI binary built with ${C} (${v.join(", ")})"`) : R.push(`echo "[$(hostname)] Executed ${y ?? D} (built from ${v.join(", ")} with ${C} ${b})"`);
    return R.push(""), await e.fs.writeFile(N, R.join(`
`)), await e.fs.chmod(N, 493), { stdout: "", stderr: "", exitCode: 0 };
  }), w = J("__hpc_mpirun", async (h, g) => {
    if (!h.length || h.includes("--help") || h.includes("-h")) return { stdout: ["mpirun (Open MPI 5.0.5) — Launch distributed MPI ranks", "Usage: mpirun [-np <ranks> | -n <ranks>] <program> [args...]", ""].join(`
`), stderr: "", exitCode: h.length ? 0 : 1 };
    let C;
    const b = [];
    for (let B = 0; B < h.length; B++) {
      const D = h[B];
      if (D === "--") {
        b.push(...h.slice(B + 1));
        break;
      }
      if (!D.startsWith("-")) {
        b.push(...h.slice(B));
        break;
      }
      if ((D === "-np" || D === "-n" || D === "-c") && h[B + 1]) C = Number.parseInt(h[++B], 10);
      else if (D.startsWith("--np=")) C = Number.parseInt(D.slice(5), 10);
      else if (D === "--oversubscribe" || D === "--bind-to" || D === "--map-by") (D === "--bind-to" || D === "--map-by") && h[B + 1] && B++;
      else return { stdout: "", stderr: `mpirun: Error: unknown option "${D}"
`, exitCode: 1 };
    }
    if (!b.length) return { stdout: "", stderr: `mpirun: Error: no executable was specified on the command line.
`, exitCode: 1 };
    if (C !== void 0 && (!Number.isFinite(C) || C < 1 || C > 64)) return { stdout: "", stderr: `mpirun: Error: -np must be between 1 and 64.
`, exitCode: 1 };
    if (!e.execSubcommand) return { stdout: "", stderr: `mpirun: subcommand execution unavailable
`, exitCode: 1 };
    const P = Number.parseInt(g.env.get("SLURM_CPUS_PER_TASK") ?? "", 10), y = C ?? (Number.isFinite(P) && P > 0 ? Math.min(P, 8) : 2), I = {};
    for (const [B, D] of g.env.entries()) B !== "?" && (I[B] = D);
    let v = "", E = "";
    for (let B = 0; B < y; B++) {
      const D = { ...I, OMPI_COMM_WORLD_SIZE: String(y), OMPI_COMM_WORLD_RANK: String(B), OMPI_COMM_WORLD_LOCAL_RANK: String(B), PMI_SIZE: String(y), PMI_RANK: String(B) }, N = await e.execSubcommand(b, g.cwd, D);
      if (v += N.stdout, E += N.stderr, N.exitCode !== 0) return { stdout: v, stderr: `${E}mpirun noticed that process rank ${B} exited on signal/code ${N.exitCode}.
`, exitCode: N.exitCode };
    }
    return { stdout: v, stderr: E, exitCode: 0 };
  }), S = J("df", async (h, g) => {
    if (e.onHardwareInspect?.("df"), h.includes("--help")) return { stdout: ["Usage: df [-h] [-i] [path...]", "  -h, --human-readable   Print sizes in powers of 1024 (e.g., 200G) alongside inode usage", "  -i, --inodes           List exact inode counts instead of block usage", ""].join(`
`), stderr: "", exitCode: 0 };
    let C = !1, b = !1;
    const P = [];
    for (const v of h) if (v === "--human-readable") C = !0;
    else if (v === "--inodes") b = !0;
    else if (/^-[hiHTPkl]+$/.test(v)) (v.includes("h") || v.includes("H")) && (C = !0), v.includes("i") && (b = !0);
    else {
      if (v.startsWith("-")) return { stdout: "", stderr: `df: invalid option -- '${v}'
`, exitCode: 1 };
      P.push(v);
    }
    let y = [...s.mounts];
    if (P.length > 0) {
      const v = [];
      for (const E of P) {
        const B = E.replace(/^~(?=\/|$)/, s.homeDir), D = e.fs.resolvePath(g.cwd, B), N = Ie(s.mounts, D);
        if (!N && !await e.fs.exists(D)) return { stdout: "", stderr: `df: '${E}': No such file or directory
`, exitCode: 1 };
        const L = N ?? s.mounts[0];
        v.includes(L) || v.push(L);
      }
      y = v;
    }
    const I = [];
    b && !C ? I.push("Filesystem                     Inodes    IUsed    IFree IUse% Mounted on") : I.push("Filesystem                     Size    Used   Avail Use%   IUsed  ILimit IUse% Mounted on");
    for (const v of y) {
      const E = v.readOnly ? { files: 0, bytes: 0 } : await ke(e.fs, v.path), B = (v.filesystem ?? `hpc4:${v.path}`).padEnd(28), D = v.sizeGiB ?? 200, N = v.baseUsedGiB ?? 20, L = Math.min(D, N + E.bytes / (1024 * 1024 * 1024)), A = Math.max(0, D - L), M = `${Math.min(100, Math.round(L / D * 100))}%`, T = v.inodeHardLimit ?? 5e5, j = Math.min(T, (v.baseUsedInodes ?? 100) + E.files), G = Math.max(0, T - j), K = `${j >= T ? 100 : Math.max(1, Math.round(j / T * 100))}%`;
      if (b && !C) I.push(`${B} ${String(T).padStart(8)} ${String(j).padStart(8)} ${String(G).padStart(8)} ${K.padStart(5)} ${v.path}`);
      else {
        const R = (H) => C ? `${Math.round(H)}G` : String(Math.round(H * 1024 * 1024)), U = (H) => C ? yt(H) : String(H);
        I.push(`${B} ${R(D).padStart(6)} ${R(L).padStart(7)} ${R(A).padStart(7)} ${M.padStart(4)} ${U(j).padStart(7)} ${U(T).padStart(7)} ${K.padStart(5)} ${v.path}`);
      }
    }
    return I.push(""), { stdout: I.join(`
`), stderr: "", exitCode: 0 };
  }), a = J("quota", async (h) => {
    if (e.onHardwareInspect?.("quota"), h.includes("--help") || h.includes("-h")) return { stdout: ["Usage: quota [-s] [-v] [-u <user>]", "  -s, --human-readable   Display storage space in GiB and file/inode limits", "  -v, --verbose          Include mounts with zero warnings", ""].join(`
`), stderr: "", exitCode: 0 };
    let g = !1;
    for (let P = 0; P < h.length; P++) {
      const y = h[P];
      if (y === "--human-readable") g = !0;
      else {
        if (y === "--verbose") continue;
        if (y === "-u" || y === "--user") {
          const I = h[++P];
          if (!I) return { stdout: "", stderr: `quota: -u requires a username
`, exitCode: 1 };
          if (I !== s.user) return { stdout: "", stderr: `quota: permission denied reading quotas for ${I}
`, exitCode: 1 };
        } else if (/^-[svq]+$/.test(y)) y.includes("s") && (g = !0);
        else if (y.startsWith("-")) return { stdout: "", stderr: `quota: invalid option -- '${y}'
`, exitCode: 1 };
      }
    }
    const C = s.mounts.filter((P) => !P.readOnly), b = [`Disk quotas for user ${s.user} (uid 1000):`, "     Filesystem   space   quota   limit   grace     files     quota     limit    grace  policy"];
    for (const P of C) {
      const y = await ke(e.fs, P.path), I = P.sizeGiB ?? 200, v = P.softQuotaGiB ?? Math.round(I * 0.95), E = Math.min(I, (P.baseUsedGiB ?? 10) + y.bytes / (1024 * 1024 * 1024)), B = E >= v, D = P.inodeHardLimit ?? 5e5, N = P.inodeSoftLimit ?? Math.round(D * 0.9), L = (P.baseUsedInodes ?? 100) + y.files, A = L >= N, M = L >= D || E >= I, T = (U, H = !1) => `${g ? `${Math.round(U)}G` : String(Math.round(U * 1024 * 1024))}${H ? "*" : ""}`, j = E >= I ? "EXCEEDED" : B ? "6days" : "-", G = L >= D ? "EXCEEDED" : A ? "6days" : "-", K = `${Math.min(D, L)}${A ? "*" : ""}`, R = P.path.includes("home") ? "backed up (14d) · tight 50k inode cap" : "parallel scratch · 60-day purge";
      b.push(`${P.path.padStart(15)} ${T(E, B).padStart(7)} ${T(v).padStart(7)} ${T(I).padStart(7)} ${j.padStart(7)} ${K.padStart(9)} ${String(N).padStart(9)} ${String(D).padStart(9)} ${G.padStart(8)}  ${R}${M ? " [QUOTA EXCEEDED]" : ""}`);
    }
    return b.push(""), { stdout: b.join(`
`), stderr: "", exitCode: 0 };
  }), p = /* @__PURE__ */ new Map(), _ = J("__hpc_gpu_train", async (h, g) => {
    let C = "12.8", b = 250, P, y = "./checkpoints", I;
    for (let q = 0; q < h.length; q++) {
      const V = h[q];
      if (V === "--cuda-release" && h[q + 1]) C = h[++q];
      else if (V === "--steps" && h[q + 1]) b = Number.parseInt(h[++q], 10);
      else if (V.startsWith("--steps=")) b = Number.parseInt(V.slice(8), 10);
      else if (V === "--shards" && h[q + 1]) P = Number.parseInt(h[++q], 10);
      else if (V.startsWith("--shards=")) P = Number.parseInt(V.slice(9), 10);
      else if ((V === "--ckpt-dir" || V === "--checkpoint-dir") && h[q + 1]) y = h[++q];
      else if (V.startsWith("--ckpt-dir=")) y = V.slice(11);
      else if (V.startsWith("--checkpoint-dir=")) y = V.slice(17);
      else if (V === "--summary-out" && h[q + 1]) I = h[++q];
      else if (V.startsWith("--summary-out=")) I = V.slice(14);
      else if (V === "--help" || V === "-h") return { stdout: ["gpu_train — Simulated multi-rank CUDA/NCCL training & checkpoint workload", "Usage: gpu_train [--steps <N>] [--ckpt-dir <dir>] [--summary-out <file>]", "  --steps <N>         Training steps per rank (default: 250; writes 1 shard/step/rank)", "  --ckpt-dir <dir>    Directory for per-step checkpoint shards (use /scratch!)", "  --summary-out <f>   Compact verified run summary file (safe to stage to /home)", "Reads SLURM_NTASKS, SLURM_PROCID, SLURM_LOCALID, and CUDA_VISIBLE_DEVICES.", ""].join(`
`), stderr: "", exitCode: 0 };
    }
    if (!Number.isFinite(b) || b < 1 || b > 2e3) return { stdout: "", stderr: `gpu_train: invalid --steps count (expected 1..2000).
`, exitCode: 1 };
    const v = g.env.get("HOSTNAME") || s.loginHost, E = me(s, v);
    if (E.role === "login" || !E.gpu) return { stdout: "", stderr: `gpu_train: FATAL: cannot initialize CUDA/NCCL on ${v} (${E.role} node has 0 GPUs). Submit via sbatch or srun to gpu-a30!
`, exitCode: 2 };
    const B = (g.env.get("CUDA_VISIBLE_DEVICES") ?? "").trim(), D = B ? B.split(",").map((q) => Number.parseInt(q.trim(), 10)).filter(Number.isFinite) : [];
    if (!D.length) return { stdout: "", stderr: `gpu_train: FATAL: CUDA_VISIBLE_DEVICES is empty on ${v}. Request GPUs in Slurm.
`, exitCode: 3 };
    const N = Math.max(1, Number.parseInt(g.env.get("SLURM_NTASKS") ?? g.env.get("OMPI_COMM_WORLD_SIZE") ?? "1", 10) || 1), L = Math.max(0, Number.parseInt(g.env.get("SLURM_PROCID") ?? g.env.get("OMPI_COMM_WORLD_RANK") ?? "0", 10) || 0), A = Math.max(0, Number.parseInt(g.env.get("SLURM_LOCALID") ?? g.env.get("OMPI_COMM_WORLD_LOCAL_RANK") ?? String(L), 10) || 0), M = g.env.get("SLURM_JOB_ID") ?? "interactive", T = g.env.get("SLURM_STEP_ID") ?? "0", j = `${M}:${T}:${N}`;
    (L === 0 || !p.has(j)) && p.set(j, []);
    const G = p.get(j), K = D[0], R = `GPU-${v}-0${K}`, U = G.filter((q) => q.gpuUuid === R).map((q) => q.rank), H = U.length ? ` [WARN: shares ${R} with rank ${U.join(",")}]` : "", W = [`[rank ${L}/${N} host=${v} local_rank=${A}] CUDA_VISIBLE_DEVICES=${B} -> GPU ${K} (${R})${H}`], Y = y.replace(/^~(?=\/|$)/, s.homeDir), Z = e.fs.resolvePath(g.cwd, Y), O = Ie(s.mounts, Z);
    if (O?.readOnly) return { stdout: `${W.join(`
`)}
`, stderr: `gpu_train: [rank ${L}/${N}] OSError: [Errno 30] Read-only file system: '${Z}'
`, exitCode: 1 };
    let F = O ? (await ke(e.fs, O.path)).files : 0;
    await e.fs.exists(Z) || (await e.fs.mkdir(Z, { recursive: !0 }), F++);
    const z = P !== void 0 && Number.isFinite(P) && P >= N ? P : b * N, ee = Math.floor(z * L / N), Ce = Math.floor(z * (L + 1) / N), $e = Math.max(1, Ce - ee);
    for (let q = 1; q <= $e; q++) {
      const V = `${Z}/ckpt_step${String(q).padStart(4, "0")}_rank${L}.pt`, Q = await e.fs.exists(V);
      if (!Q && O?.inodeHardLimit !== void 0 && (O.baseUsedInodes ?? 0) + F >= O.inodeHardLimit) return { stdout: `${W.join(`
`)}
`, stderr: [`gpu_train: [rank ${L}/${N}] OSError: [Errno 122] Disk quota exceeded: '${V}'`, `  ${O.path} reached its ${O.inodeHardLimit} inode hard limit while streaming checkpoint shards.`, '  Inspect storage limits with "df -h" and "quota -s", and stream high-frequency checkpoints to /scratch.', ""].join(`
`), exitCode: 1 };
      await e.fs.writeFile(V, `ckpt step=${q} rank=${L} gpu=${R} cuda=${C}
`), Q || F++;
    }
    if (G.push({ rank: L, localRank: A, host: v, physGpu: K, gpuUuid: R, visibleRaw: B, shardsWritten: $e }), L < N - 1) return { stdout: `${W.join(`
`)}
`, stderr: "", exitCode: 0 };
    const X = [...new Set(G.map((q) => q.gpuUuid))], ie = G.reduce((q, V) => q + V.shardsWritten, 0);
    if (p.delete(j), X.length < N) {
      const q = (118.4 * X.length).toFixed(1);
      return W.push(`[summary] job_id=${M} host=${v} cuda=${C} ranks=${N} unique_gpus=${X.length} (${X.join(",")}) shards=${ie} throughput_samples_s=${q} [FAIL: GPU_COLLISION]`), { stdout: `${W.join(`
`)}
`, stderr: [`gpu_train: ERROR: GPU placement collision — ${N} ranks stacked onto ${X.length} physical GPU (${X.join(",")}) while ${Math.max(0, E.gpu.count - X.length)} GPU(s) on ${v} sat idle.`, "  Bind 1 GPU per task in Slurm so each rank receives an isolated CUDA_VISIBLE_DEVICES slice.", ""].join(`
`), exitCode: 4 };
    }
    const Je = E.gpu.model.includes("4090") ? 512.4 : 480, ze = N > 1 ? 0.96 : 1, Ee = (Je * N * ze).toFixed(1);
    if (I) {
      const q = I.replace(/^~(?=\/|$)/, s.homeDir), V = e.fs.resolvePath(g.cwd, q), Q = Ie(s.mounts, V);
      if (Q?.readOnly) return { stdout: `${W.join(`
`)}
`, stderr: `gpu_train: OSError: [Errno 30] Read-only file system: '${V}'
`, exitCode: 1 };
      if (!await e.fs.exists(V) && Q?.inodeHardLimit !== void 0) {
        const Xe = (await ke(e.fs, Q.path)).files;
        if ((Q.baseUsedInodes ?? 0) + Xe >= Q.inodeHardLimit) return { stdout: `${W.join(`
`)}
`, stderr: `gpu_train: OSError: [Errno 122] Disk quota exceeded writing '${V}' (${Q.path} is at ${Q.inodeHardLimit} inodes — remove old checkpoint shards from ${Q.path} first).
`, exitCode: 1 };
      }
      const De = V.lastIndexOf("/");
      De > 0 && await e.fs.mkdir(V.slice(0, De), { recursive: !0 });
      const Ke = [`job_id=${M} host=${v}`, `cuda_toolkit=cuda-${C}`, `ranks=${N} unique_gpus=${X.length}`, `gpu_uuids=${X.join(",")}`, `ckpt_dir=${Z}`, `shards_written=${ie}`, `throughput_samples_s=${Ee}`, "val_loss=0.0412 max_grad_diff=1.8e-07 [PASS]", ""].join(`
`);
      await e.fs.writeFile(V, Ke);
    }
    return W.push(`[summary] job_id=${M} host=${v} cuda=${C} ranks=${N} unique_gpus=${X.length} (${X.join(",")}) ckpt_dir=${Z} shards=${ie} throughput_samples_s=${Ee} [PASS]`), { stdout: `${W.join(`
`)}
`, stderr: "", exitCode: 0 };
  });
  return [i, o, t, S, a, c, n, x, u, l, _, m, w, $, k, d, f];
}
const It = "source /etc/profile.d/lmod.sh; (exit ${__HPC_PREV_EXIT:-0})", Bt = 18e4;
function We(s) {
  return `'${s.replace(/'/g, "'\\''")}'`;
}
const Et = { "/home/cadet/README.txt": ["HPC4 Cluster Playground (Simulated · Offline)", "=============================================", "", "You are on login01. Try exploring the simulated cluster:", "  sinfo                                  # View partitions (gpu-a30, gpu-4090d, cpu)", "  lscpu                                  # Check sockets, NUMA nodes, and L1d/L2/L3 caches", "  spack find -p && module show cuda/12.8 # Trace /opt/spack builds -> Lmod PATH & CUDA_HOME", "  df -h && quota -s                      # Compare /home inode caps vs /scratch parallel storage", "  sbatch examples/gpu_probe.sbatch       # Submit a batch job to gpu-a30", "  sbatch examples/gemm_roofline.sbatch   # Sweep real Wasm SIMD128 GEMM kernels onto Roofline", "  srun -p gpu-a30 -G 1 --pty /bin/bash   # Open an interactive shell on gpu01!", "  vim examples/gpu_probe.sbatch          # Edit any file with vim or nano", ""].join(`
`), "/home/cadet/examples/gpu_probe.sbatch": ["#!/bin/bash", "#SBATCH --job-name=gpu-probe", "#SBATCH --partition=gpu-a30", "#SBATCH --gpus-per-node=1", "#SBATCH --cpus-per-task=4", "#SBATCH --output=/scratch/cadet/probe-%j.out", "", "module load cuda/12.8", 'echo "Running on $(hostname) with GPUs: $CUDA_VISIBLE_DEVICES"', "nvidia-smi -L", "vec_bench --n 4096", ""].join(`
`), "/home/cadet/examples/gemm_roofline.sbatch": ["#!/bin/bash", "#SBATCH --job-name=gemm-roofline", "#SBATCH --partition=cpu", "#SBATCH --cpus-per-task=4", "#SBATCH --output=/scratch/cadet/gemm-%j.out", "", "module load gcc/13.2", 'OUT_CSV="/scratch/cadet/gemm_roofline.csv"', 'gemm_bench --csv-header > "$OUT_CSV"', "", "for k in naive_ijk reordered_ikj tiled_b32 simd128; do", '  gemm_bench --csv --kernel "$k" --n 256 --tile 32 >> "$OUT_CSV"', "done", 'cat "$OUT_CSV"', ""].join(`
`) }, Dt = ["module", "ml", "spack", "sinfo", "sbatch", "squeue", "sacct", "scancel", "scontrol", "srun", "ssh", "nano", "vim", "vi", "nvidia-smi", "gpu_train", "numactl", "perf", "stream", "stencil", "gemm_bench", "lscpu", "free", "df", "quota", "hostname", "tldr", "ls", "cd", "pwd", "cat", "head", "tail", "grep", "awk", "sed", "sort", "uniq", "wc", "cut", "column", "diff", "mkdir", "cp", "mv", "rm", "chmod", "touch", "find", "which", "env", "export", "source", "bash", "ps", "kill", "exit", "clear"];
class At {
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
    this.profile = e.profile ?? gt, this.mission = e.mission, this.extraSeedFiles = e.seedFiles ?? {}, this.explicitInitialCwd = e.initialCwd, this.customCommands = e.customCommands ?? [], this.slurmDelaysMs = e.slurmDelaysMs ?? {}, this.storagePrefix = e.storageKeyPrefix ?? null, this.interactiveEditors = e.interactiveEditors ?? !0, this.gpuOverride = e.gpu, this.kernelWorkerFactory = e.kernelWorkerFactory, this.readyPromise = this.initialize(!0);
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
    const i = this.topFrame.env.HOME || this.profile.homeDir;
    return e === i ? "~" : e.startsWith(`${i}/`) ? `~${e.slice(i.length)}` : e;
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
      const i = `${this.storagePrefix}:draft:${this.mission.id}`;
      e === this.mission.editableFile.initialContent ? localStorage.removeItem(i) : localStorage.setItem(i, e);
    } catch {
    }
  }
  readPlaygroundStorage() {
    if (!this.storagePrefix || this.mission || typeof localStorage > "u") return null;
    try {
      const e = localStorage.getItem(`${this.storagePrefix}:playground-files`);
      if (!e) return null;
      const i = JSON.parse(e);
      if (!i || typeof i != "object" || Array.isArray(i)) return null;
      const o = {};
      for (const [t, c] of Object.entries(i)) t.startsWith(`${this.profile.homeDir}/`) && typeof c == "string" && (o[t] = c);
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
      const e = await this.listTree(this.profile.homeDir, 64), i = {};
      let o = 0;
      for (const t of e) {
        if (t.kind !== "file") continue;
        const c = await this.fs.readFile(t.path);
        if (o += c.length, o > Bt) break;
        i[t.path] = c;
      }
      localStorage.setItem(`${this.storagePrefix}:playground-files`, JSON.stringify(i));
    } catch {
    }
  }
  async writeSeedMap(e) {
    for (const [i, o] of Object.entries(e)) {
      const t = i.lastIndexOf("/");
      t > 0 && await this.fs.mkdir(i.slice(0, t), { recursive: !0 });
      const c = typeof o == "string" ? o : o.content;
      await this.fs.writeFile(i, c), typeof o == "object" && o.mode !== void 0 && await this.fs.chmod(i, o.mode);
    }
  }
  async initialize(e) {
    const { Bash: i, InMemoryFs: o } = await import("./bash-runtime.js");
    if (this.slurm?.reset(), this.gemmBridge?.dispose(), this.gemmBridge = null, this.activeEditorState = null, this.fs = new o(), this.processes = (this.profile.initialProcesses ?? []).map((S) => ({ ...S })), await this.fs.mkdir(this.profile.homeDir, { recursive: !0 }), await this.fs.mkdir(this.profile.scratchDir, { recursive: !0 }), await this.fs.mkdir("/tmp", { recursive: !0 }), await St(this.fs, this.profile), await this.fs.writeFile(`${this.profile.homeDir}/.bashrc`, ["# ~/.bashrc — sourced for interactive login shells on login01", "export EDITOR=nano", `export SCRATCH=${this.profile.scratchDir}`, ""].join(`
`)), this.mission) {
      await this.writeSeedMap(this.mission.seedFiles), await this.writeSeedMap(this.extraSeedFiles);
      const S = this.mission.editableFile.path, a = S.slice(0, S.lastIndexOf("/"));
      a && await this.fs.mkdir(a, { recursive: !0 });
      const p = e ? this.readDraftStorage() : null;
      await this.fs.writeFile(S, p ?? this.mission.editableFile.initialContent);
    } else if (await this.writeSeedMap(Et), await this.writeSeedMap(this.extraSeedFiles), e) {
      const S = this.readPlaygroundStorage();
      S && await this.writeSeedMap(S);
    }
    let t = null;
    const c = /* @__PURE__ */ new Set();
    this.slurm = new Mt({ profile: this.profile, fs: this.fs, pendingDelayMs: this.slurmDelaysMs.pending, runDelayMs: this.slurmDelaysMs.run, executeOnCompute: async ({ scriptBody: S, scriptArgs: a, cwd: p, env: _ }) => {
      const h = `source /etc/profile.d/lmod.sh
${a.length ? `set -- ${a.map(We).join(" ")}` : "set --"}
${S}`;
      return this.bash.exec(h, { cwd: p, env: _, replaceEnv: !0, rawScript: !0 });
    }, onEnterInteractiveShell: ({ job: S, cwd: a, env: p }) => {
      t = { cwd: a, env: p, lastExitCode: 0, jobId: S.id, origin: "srun", partition: S.partition, gpusPerNode: S.gpusPerNode };
    }, onCancelInteractiveJob: (S) => {
      c.add(S), this.frames.some((a) => a.jobId === S) && (this.frames = this.frames.filter((a, p) => p === 0 || a.jobId !== S));
    }, onStateChange: () => {
      this.notify();
    } });
    const n = async (S, a, p) => {
      const _ = S.map(We).join(" "), h = await this.bash.exec(`source /etc/profile.d/lmod.sh
${_}`, { cwd: a, env: p, replaceEnv: !0, rawScript: !0 });
      return { stdout: h.stdout, stderr: h.stderr, exitCode: h.exitCode };
    }, x = kt(this.profile), u = Pt(this.profile), l = Nt(this.profile, { fs: this.fs, processes: this.processes, getNodeAllocatedMemMiB: (S) => this.slurm.getNodeAllocatedMemoryMiB(S), execSubcommand: n, onOpenEditor: async (S, a, p) => {
      if (!this.interactiveEditors) return { ok: !1, message: "interactive editors are disabled in this session" };
      const _ = a.replace(/^~(?=\/|$)/, this.profile.homeDir), h = this.fs.resolvePath(p, _), g = h.lastIndexOf("/"), C = g <= 0 ? "/" : h.slice(0, g);
      if (!await this.fs.exists(C)) return { ok: !1, message: `cannot open "${a}": parent directory "${C}" does not exist` };
      if (await this.fs.exists(h)) {
        if ((await this.fs.stat(h)).isDirectory) return { ok: !1, message: `"${a}" is a directory` };
        const b = await this.fs.readFile(h);
        this.activeEditorState = { kind: S, path: h, displayPath: this.formatDisplayPath(h), initialContent: b, isNewFile: !1 };
      } else this.activeEditorState = { kind: S, path: h, displayPath: this.formatDisplayPath(h), initialContent: "", isNewFile: !0 };
      return { ok: !0 };
    }, onAttachSshNode: async (S, a, p) => {
      const _ = this.profile.nodes.find((P) => P.name === S);
      if (!_) return { ok: !1, exitCode: 255, message: `ssh: Could not resolve hostname ${S}: Name or service not known` };
      const h = p.get("HOSTNAME") || this.profile.loginHost;
      if (S === h) return { ok: !0, message: `Already connected to ${S}.` };
      if (_.role === "login") {
        const P = { HOME: this.profile.homeDir, USER: this.profile.user, LOGNAME: this.profile.user, SHELL: "/bin/bash", TERM: "xterm-256color", HOSTNAME: _.name, SCRATCH: this.profile.scratchDir, PATH: se, PWD: a };
        return t = { cwd: a, env: P, lastExitCode: 0, origin: "ssh" }, { ok: !0, message: `Connected to ${_.name}. Type "exit" to return.` };
      }
      const g = this.slurm.jobs.find((P) => P.state === "R" && re(P.nodelist).includes(S));
      if (!g) return { ok: !1, exitCode: 255, message: [`Access denied by pam_slurm_adopt: user ${this.profile.user} has no active jobs on node ${S}.`, `Hint: Allocate resources first with "srun --partition=${_.partition ?? "gpu-a30"} --gpus-per-node=${_.gpu ? 1 : 0} --pty /bin/bash" or "sbatch".`].join(`
`) };
      const C = this.slurm.getJobVisibleGpus(g.id, S), b = { HOME: this.profile.homeDir, USER: this.profile.user, LOGNAME: this.profile.user, SHELL: "/bin/bash", TERM: "xterm-256color", HOSTNAME: S, SCRATCH: this.profile.scratchDir, PATH: se, PWD: a, SLURM_JOB_ID: String(g.id), SLURM_JOBID: String(g.id), SLURM_JOB_PARTITION: g.partition, SLURM_JOB_NODELIST: S, SLURM_GPUS_ON_NODE: String(g.gpusPerNode), CUDA_VISIBLE_DEVICES: C };
      return t = { cwd: a, env: b, lastExitCode: 0, jobId: g.id, origin: "ssh", partition: g.partition, gpusPerNode: g.gpusPerNode }, { ok: !0, message: `Attached to ${S} via Slurm job ${g.id} (pam_slurm_adopt). Type "exit" to detach.` };
    } }), r = this.slurm.createCommands(), $ = ct(this.profile, { fs: this.fs, benchmarkRuns: this.benchmarkRuns, getNodeUsedMemoryMiB: (S) => (S === this.profile.loginHost ? this.processes.reduce((a, p) => a + p.memoryMiB, 0) : 0) + this.slurm.getNodeAllocatedMemoryMiB(S), execSubcommand: n, onBenchmarkRecorded: () => {
      this.notify();
    } });
    this.gemmBridge = ft(this.profile, { fs: this.fs, workerFactory: this.kernelWorkerFactory, gpu: this.gpuOverride, recordBenchmarkRun: $.recordBenchmarkRun });
    const k = this.explicitInitialCwd ?? this.mission?.initialCwd ?? this.profile.homeDir;
    await this.fs.mkdir(k, { recursive: !0 });
    const d = { HOME: this.profile.homeDir, USER: this.profile.user, LOGNAME: this.profile.user, SHELL: "/bin/bash", TERM: "xterm-256color", HOSTNAME: this.profile.loginHost, SCRATCH: this.profile.scratchDir, PATH: se, PWD: k };
    this.frames = [{ cwd: k, env: d, lastExitCode: 0, origin: "login" }];
    let f = !1;
    this.markTurnStart = () => {
      f = !1;
    }, this.didTurnSurvive = () => f;
    const m = J("__hpc_turn_done", async (S) => {
      f = !0;
      const a = Number.parseInt(S[0] ?? "0", 10);
      return { stdout: "", stderr: "", exitCode: Number.isFinite(a) ? a : 0 };
    });
    this.consumeFrameTransitions = () => {
      const S = t;
      t = null;
      const a = [...c];
      return c.clear(), { pushed: S, cancelled: a };
    };
    const w = this.customCommands.map((S) => J(S.name, (a, p) => S.execute(a, { cwd: p.cwd, env: p.env, stdin: String(p.stdin) })));
    this.bash = new i({ fs: this.fs, cwd: k, env: d, customCommands: [x, u, ...l, ...r, ...$.commands, this.gemmBridge.command, m, ...w] });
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
    return ue(this.topFrame.env);
  }
  get editor() {
    return this.activeEditorState;
  }
  get shellStack() {
    return this.frames.map((e, i) => ({ depth: i, host: e.env.HOSTNAME || this.profile.loginHost, cwd: e.cwd, jobId: e.jobId, partition: e.partition, gpusPerNode: e.gpusPerNode }));
  }
  get prompt() {
    const e = this.formatDisplayPath(this.topFrame.cwd), i = this.host;
    return `${this.topFrame.env.USER || this.profile.user}@${i}:${e}$ `;
  }
  async exitInteractiveShell(e = 0) {
    if (await this.ready(), this.frames.length <= 1) return { command: "exit", stdout: "", stderr: `logout: primary ${this.profile.loginHost} session stays open (use Reset to start fresh).
`, exitCode: 0, cwd: this.cwd, host: this.host, env: { ...this.env } };
    const i = this.frames.pop();
    let o = `exit
`;
    return i.origin === "srun" && i.jobId !== void 0 ? this.frames.some((t) => t.jobId === i.jobId) || (this.slurm.finishInteractiveJob(i.jobId, e), o += `srun: Relinquishing job allocation ${i.jobId}
`) : i.origin === "ssh" && (o += `Connection to ${i.env.HOSTNAME || "remote"} closed.
`), this.topFrame.lastExitCode = e, this.notify(), { command: "exit", stdout: o, stderr: "", exitCode: e, cwd: this.cwd, host: this.host, env: { ...this.env } };
  }
  async openEditor(e, i) {
    await this.ready();
    const o = i.replace(/^~(?=\/|$)/, this.profile.homeDir), t = this.fs.resolvePath(this.cwd, o), c = await this.fs.exists(t), n = c ? await this.fs.readFile(t) : "", x = { kind: e, path: t, displayPath: this.formatDisplayPath(t), initialContent: n, isNewFile: !c };
    return this.activeEditorState = x, this.notify(), x;
  }
  async saveEditor(e) {
    if (await this.ready(), !this.activeEditorState) return;
    const i = this.activeEditorState.path;
    await this.writeFile(i, e), this.activeEditorState = { ...this.activeEditorState, initialContent: e, isNewFile: !1 }, this.notify();
  }
  closeEditor() {
    this.activeEditorState && (this.activeEditorState = null, this.notify());
  }
  async run(e) {
    await this.ready();
    const i = e.trim();
    if (!i) return { command: e, stdout: "", stderr: "", exitCode: this.topFrame.lastExitCode, cwd: this.cwd, host: this.host, env: { ...this.env } };
    this.history.push(i);
    const o = this.topFrame, t = o.env.HOSTNAME || this.profile.loginHost, c = o.cwd, n = /^(?:exit|logout)(?:\s+(\d+))?$/.exec(i);
    if (n) {
      const a = n[1] ? Number.parseInt(n[1], 10) : 0, p = await this.exitInteractiveShell(a);
      return this.commandLog.push({ command: i, host: t, cwd: c, exitCode: p.exitCode }), p;
    }
    const x = this.activeEditorState;
    this.markTurnStart();
    const u = { ...o.env, PWD: o.cwd, __HPC_PREV_EXIT: String(o.lastExitCode), BASH_HISTORY: JSON.stringify(this.history) }, l = `${It}
${e}
__hpc_turn_done "$?"`, r = await this.bash.exec(l, { cwd: o.cwd, env: u, replaceEnv: !0, rawScript: !0 }), $ = {};
    for (const [a, p] of Object.entries(r.env)) a === "?" || a === "__HPC_PREV_EXIT" || a === "BASH_HISTORY" || ($[a] = p);
    $.HOSTNAME || ($.HOSTNAME = t), $.HOME || ($.HOME = this.profile.homeDir), $.USER || ($.USER = this.profile.user), $.PATH || ($.PATH = se), o.cwd = $.PWD || o.cwd, o.env = $, o.lastExitCode = r.exitCode;
    const { pushed: k, cancelled: d } = this.consumeFrameTransitions();
    k && this.frames.push(k);
    let f = r.stdout, m = "";
    o.jobId !== void 0 && d.includes(o.jobId) && (m = `srun: Job step aborted: allocation ${o.jobId} cancelled.
`);
    const w = /^bash: (?:syntax error:|line \d+:|execution limit|security violation)/m.test(r.stderr) || r.exitCode === 124 || r.exitCode === 126;
    if (!this.didTurnSurvive() && !w && !k) if (this.frames.length > 1) {
      const a = await this.exitInteractiveShell(r.exitCode);
      f = `${f}${a.stdout}`;
    } else m = `${m}logout: primary ${this.profile.loginHost} session stays open (use Reset to start fresh).
`;
    if (this.commandLog.push({ command: i, host: t, cwd: c, exitCode: r.exitCode }), this.mission) {
      const a = await this.readFile(this.mission.editableFile.path);
      a !== null && this.writeDraftStorage(a);
    } else await this.persistPlaygroundStorage();
    const S = this.activeEditorState && this.activeEditorState !== x ? this.activeEditorState : void 0;
    return this.notify(), { command: e, stdout: f, stderr: `${r.stderr}${m}`, exitCode: r.exitCode, cwd: this.cwd, host: this.host, env: { ...this.env }, openedEditor: S };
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
    const i = this.fs.resolvePath(this.cwd, e);
    return this.fs.exists(i);
  }
  async isDirectory(e) {
    await this.ready();
    const i = this.fs.resolvePath(this.cwd, e);
    try {
      return (await this.fs.stat(i)).isDirectory;
    } catch {
      return !1;
    }
  }
  async readFile(e) {
    await this.ready();
    const i = this.fs.resolvePath(this.cwd, e);
    try {
      return await this.fs.readFile(i);
    } catch {
      return null;
    }
  }
  async writeFile(e, i) {
    await this.ready();
    const o = this.fs.resolvePath(this.cwd, e), t = o.lastIndexOf("/");
    t > 0 && await this.fs.mkdir(o.slice(0, t), { recursive: !0 }), await this.fs.writeFile(o, i), this.mission && o === this.mission.editableFile.path ? this.writeDraftStorage(i) : this.mission || await this.persistPlaygroundStorage(), this.notify();
  }
  async listTree(e, i = 48) {
    await this.ready();
    const o = this.fs.resolvePath(this.cwd, e), t = [], c = async (n) => {
      if (t.length >= i) return;
      let x;
      try {
        x = [...await this.fs.readdir(n)].sort();
      } catch {
        return;
      }
      for (const u of x) {
        if (t.length >= i) return;
        if (u.startsWith(".")) continue;
        const l = n === "/" ? `/${u}` : `${n}/${u}`;
        try {
          const r = await this.fs.stat(l);
          r.isDirectory ? (t.push({ path: l, kind: "dir" }), await c(l)) : t.push({ path: l, kind: "file", sizeBytes: r.size });
        } catch {
        }
      }
    };
    return await c(o), t;
  }
  async complete(e, i = e.length) {
    await this.ready();
    const o = e.slice(0, i).split(/\s+/), t = o.at(-1) ?? "";
    if (o.length <= 1 && !t.includes("/")) return Dt.filter((m) => m.startsWith(t)).sort();
    const c = o[0], n = o[1], x = ["avail", "list", "load", "unload", "swap", "purge", "show", "spider"], u = ["load", "add", "show", "display", "unload", "rm", "del", "swap", "switch", "avail", "av", "spider"], l = ["unload", "rm", "del"], r = ["list", "purge", "reset", "help", "-h", "--help"];
    if (c === "module" && o.length === 2) return x.filter((m) => m.startsWith(t));
    if (c === "module" && l.includes(n ?? "")) return this.loadedModules.filter((m) => m.startsWith(t));
    if (c === "module" && (n === "swap" || n === "switch") && o.length === 3) return this.loadedModules.filter((m) => m.startsWith(t));
    if (c === "module" && u.includes(n ?? "")) return this.profile.modules.map((m) => m.id).filter((m) => m.startsWith(t));
    if (c === "ml" && o.length === 2) return t.startsWith("-") ? (this.loadedModules.length ? this.loadedModules : this.profile.modules.map((m) => m.id)).map((m) => `-${m}`).filter((m) => m.startsWith(t)) : [...x, ...this.profile.modules.map((m) => m.id)].filter((m) => m.startsWith(t));
    if (c === "ml" && o.length >= 3) return r.includes(n ?? "") ? [] : l.includes(n ?? "") ? this.loadedModules.filter((m) => m.startsWith(t)) : (n === "swap" || n === "switch") && o.length === 3 ? this.loadedModules.filter((m) => m.startsWith(t)) : t.startsWith("-") && !u.includes(n ?? "") ? (this.loadedModules.length ? this.loadedModules : this.profile.modules.map((m) => m.id)).map((m) => `-${m}`).filter((m) => m.startsWith(t)) : this.profile.modules.map((m) => m.id).filter((m) => m.startsWith(t));
    if (c === "spack" && o.length === 2) return ["find", "info", "spec", "load", "unload", "help"].filter((m) => m.startsWith(t));
    if (c === "spack" && o.length >= 3) return n === "find" && t.startsWith("-") ? ["-p", "-l", "-v", "-d", "-lp", "--paths", "--loaded"].filter((m) => m.startsWith(t)) : [...new Set(this.profile.modules.flatMap((m) => [m.id.split("/")[0], `${m.id.split("/")[0]}@${m.version}`]))].filter((m) => m.startsWith(t));
    if (c === "ssh" && o.length === 2) return this.profile.nodes.map((m) => m.name).filter((m) => m.startsWith(t));
    if (c === "perf" && o.length === 2) return ["stat", "list"].filter((m) => m.startsWith(t));
    if (c === "numactl" && t.startsWith("-")) return ["--hardware", "--show", "--cpunodebind=0", "--cpunodebind=1", "--membind=0", "--membind=1", "--interleave=all"].filter((m) => m.startsWith(t));
    if (c === "gemm_bench") {
      if (o.at(-2) === "-k" || o.at(-2) === "--kernel") return ["naive_ijk", "reordered_ikj", "tiled_b32", "simd128", "wgsl_naive", "wgsl_workgroup_tiled", "wgsl_coarsened_4x4"].filter((m) => m.startsWith(t));
      if (t.startsWith("-")) return ["--kernel", "--n", "--tile", "--precision", "--wgsl", "--csv", "--csv-header", "--help"].filter((m) => m.startsWith(t));
    }
    if (o.at(-2) === "-p" || o.at(-2) === "--partition") return this.profile.partitions.map((m) => m.name).filter((m) => m.startsWith(t));
    const $ = t.lastIndexOf("/"), k = $ >= 0 ? t.slice(0, $ + 1) : "", d = $ >= 0 ? t.slice($ + 1) : t, f = k ? this.fs.resolvePath(this.cwd, k.replace(/^~(?=\/|$)/, this.profile.homeDir)) : this.cwd;
    try {
      const m = await this.fs.readdir(f), w = [];
      for (const S of m.sort()) {
        if (!d && S.startsWith(".") || !S.startsWith(d)) continue;
        const a = f === "/" ? `/${S}` : `${f}/${S}`, p = await this.fs.stat(a);
        w.push(`${k}${S}${p.isDirectory ? "/" : ""}`);
      }
      return w;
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
    const e = await this.listTree(this.profile.homeDir, 24), i = await this.listTree(this.profile.scratchDir, 24), o = this.loadedModules, t = (this.env.PATH || se).split(":").filter(Boolean), c = this.frames.map((l) => {
      const r = l.env.HOSTNAME || this.profile.loginHost;
      return l.jobId ? `${r} (job ${l.jobId})` : r;
    }).join(" -> "), n = { kind: "table", id: "slurm-queue", title: "Slurm Jobs", subtitle: "Live sbatch & srun allocations (PD -> R -> CD / F)", columns: ["JobID", "Name", "Part", "Node", "GPUs", "State", "Exit"], rows: [...this.jobs].reverse().map((l) => ({ cells: [String(l.id), l.name, l.partition, l.nodelist, String(l.gpusPerNode * l.nodes), l.state, `${l.exitCode}:0`], tone: l.state === "CD" ? "good" : l.state === "F" || l.state === "CA" ? "bad" : "warn" })), emptyText: 'No Slurm jobs yet. Try "sbatch" or "srun -p gpu-a30 -G 1 --pty /bin/bash".' }, x = { kind: "fields", id: "shell-env", title: "Shell & Lmod State", subtitle: this.frames.length > 1 ? `Interactive compute allocation on ${this.host} (type "exit" to return to ${this.profile.loginHost})` : `Active shell on ${this.host} (sbatch jobs start a separate shell)`, fields: [{ key: "SESSION STACK", value: c, tone: this.frames.length > 1 ? "warn" : "neutral" }, { key: "HOST · CWD", value: `${this.host}:${this.cwd}`, tone: "neutral" }, { key: "LOADEDMODULES", value: o.length ? o.join(", ") : "(none loaded in active shell)", tone: o.length ? "good" : "neutral" }, { key: "CUDA_VISIBLE_DEVICES", value: this.env.CUDA_VISIBLE_DEVICES ? this.env.CUDA_VISIBLE_DEVICES : "(none on this shell)", tone: this.env.CUDA_VISIBLE_DEVICES ? "good" : "neutral" }, ...this.env.OMP_NUM_THREADS || this.env.OMP_PROC_BIND ? [{ key: "OPENMP AFFINITY", value: `OMP_NUM_THREADS=${this.env.OMP_NUM_THREADS ?? "auto"} · OMP_PROC_BIND=${this.env.OMP_PROC_BIND ?? "unset"}`, tone: this.env.OMP_PROC_BIND ? "good" : "warn" }] : [], { key: "PATH", value: t.join(":"), sub: `${t.length} search directories`, tone: "neutral" }] }, u = { kind: "tree", id: "shared-fs", title: "Shared Storage (/home & /scratch)", subtitle: "Click any file to preview, or edit via nano / vim", entries: [{ path: this.profile.homeDir, kind: "dir" }, ...e, { path: this.profile.scratchDir, kind: "dir" }, ...i] };
    if (this.benchmarkRuns.length > 0) {
      const l = this.benchmarkRuns.at(-1), r = this.profile.nodes.find(($) => $.name === l.host) ?? this.profile.nodes.find(($) => $.role === "compute") ?? this.profile.nodes[0];
      return [lt(this.benchmarkRuns, r), n, x, u];
    }
    return [n, x, u];
  }
}
export {
  se as B,
  At as S,
  gt as h,
  ue as p
};
