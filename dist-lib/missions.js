const b = `#!/bin/bash
#SBATCH --job-name=vec-sweep
#SBATCH --partition=gpu-a30
#SBATCH --nodes=1
#SBATCH --cpus-per-task=4
#SBATCH --gpus-per-node=0
#SBATCH --time=00:10:00
#SBATCH --output=/home/cadet/week2-first-job/slurm-%j.out

# Week 02 Practice: First GPU Batch Sweep on HPC4
# Fix three issues before submitting with "sbatch job.sh":
#   1. Request 1 A30 GPU and route Slurm logs to /scratch/cadet/results/slurm-%j.out
#   2. Activate cuda/12.8 inside this batch shell (remember: sbatch starts a fresh shell!)
#   3. Sweep problem sizes 1024, 4096, and 16384 into /scratch/cadet/results/sweep.csv

OUT_CSV="/scratch/cadet/results/sweep.csv"
echo "n,host,gpu,cuda,bandwidth_gbps" > "$OUT_CSV"

# TODO: replace this single call with a loop over 1024 4096 16384
vec_bench --n 1024 >> "$OUT_CSV"
`, S = { id: "first-gpu-sweep", eyebrow: "Practice POC · Slurm + Lmod + Bash Scripting", title: "First GPU Batch Sweep on HPC4", summary: "Diagnose why GPU tools fail on login01, prepare /scratch output storage, fix a broken #SBATCH script with Lmod and a Bash loop, and verify the multi-size A30 sweep.", objective: "Complete a 3-point vec_bench bandwidth sweep (N = 1024, 4096, 16384) on partition gpu-a30 using cuda/12.8, writing both the Slurm job log and sweep.csv under /scratch/cadet/results/.", initialCwd: "/home/cadet/week2-first-job", editableFile: { path: "/home/cadet/week2-first-job/job.sh", label: "~/week2-first-job/job.sh", initialContent: b }, seedFiles: { "/home/cadet/week2-first-job/README.txt": ["HPC4 Sandbox Brief — Week 02: First GPU Batch Sweep", "===================================================", "", "You are logged into login01 (shared SSH entry node, 0 GPUs).", 'Compute nodes gpu01 & gpu02 live in partition "gpu-a30" (4x NVIDIA A30 each).', "", "Goal:", '  1. Inspect partitions and available CUDA modules ("sinfo", "module avail").', "  2. Create /scratch/cadet/results so high-volume job outputs stay off /home.", "  3. Fix job.sh:", "       - Request 1 GPU (--gpus-per-node=1)", "       - Write Slurm stdout to /scratch/cadet/results/slurm-%j.out", "       - Load cuda/12.8 inside job.sh", "       - Loop over sizes 1024 4096 16384 and append vec_bench output to sweep.csv", '  4. Submit with "sbatch job.sh" and inspect /scratch/cadet/results/sweep.csv.', ""].join(`
`) }, starterCommands: ["sinfo", "module avail", "nvidia-smi", "mkdir -p /scratch/cadet/results", "vim job.sh", "sbatch job.sh", "sacct"], hints: ["Try running `sinfo` and `module avail` first. Notice `nvidia-smi` fails on `login01` because login nodes have no GPUs attached.", "Before submitting a job whose `--output` points into `/scratch/cadet/results/`, create that directory with `mkdir -p /scratch/cadet/results`.", "Remember that `sbatch` starts a fresh shell on `gpu01`! Even if you ran `module load cuda/12.8` on `login01`, `job.sh` itself must contain `module load cuda/12.8`.", 'Open `job.sh` with `vim job.sh` (or `nano job.sh`), set `#SBATCH --gpus-per-node=1` and `#SBATCH --output=/scratch/cadet/results/slurm-%j.out`, add `module load cuda/12.8`, and loop: `for n in 1024 4096 16384; do vec_bench --n "$n" >> "$OUT_CSV"; done`.'], checkpoints: [{ id: "inspect-cluster", label: "Inspect cluster & software stack", detail: "Check partitions (`sinfo`) or available Spack modules (`module avail`) from login01." }, { id: "prepare-scratch", label: "Create /scratch/cadet/results directory", detail: "Keep job logs and benchmark CSV outputs on high-speed /scratch storage." }, { id: "gpu-batch-job", label: "Complete a GPU batch job on gpu-a30 with cuda/12.8", detail: "Submit `sbatch job.sh` with >= 1 GPU, `cuda/12.8` loaded inside the batch script, and Slurm output routed to `/scratch/cadet/results/`." }, { id: "verify-sweep-csv", label: "Generate 3-point bandwidth table in sweep.csv", detail: "`/scratch/cadet/results/sweep.csv` records valid NVIDIA A30 `cuda-12.8` rows for N = 1024, 4096, and 16384." }], async evaluate(s) {
  const n = s.commandHistory.some((t) => /\b(sinfo|scontrol|(?:module|ml)\s+(avail|av|spider))\b/.test(t)), l = await s.isDirectory("/scratch/cadet/results"), c = s.jobs.find((t) => t.state === "CD" && t.exitCode === 0 && t.partition === "gpu-a30" && t.gpusPerNode >= 1 && t.stdoutPath.startsWith("/scratch/cadet/results/") && (t.loadedModulesAtFinish ?? []).includes("cuda/12.8")), m = (await s.readFile("/scratch/cadet/results/sweep.csv") ?? "").trim().split(/\r?\n/).map((t) => t.trim()).filter(Boolean), u = ["1024", "4096", "16384"].every((t) => m.some((e) => {
    const a = e.split(",");
    return a[0] === t && /^gpu0[12]$/.test(a[1] ?? "") && a[2] === "NVIDIA_A30" && a[3] === "cuda-12.8" && Number.isFinite(Number.parseFloat(a[4] ?? ""));
  })), o = [{ ...this.checkpoints[0], passed: n }, { ...this.checkpoints[1], passed: l }, { ...this.checkpoints[2], passed: !!c }, { ...this.checkpoints[3], passed: !!c && u }], i = o.filter((t) => t.passed).length, r = i === o.length;
  return { completed: r, checkpoints: o, summary: r ? "Sweep verified! Job ran on gpu-a30 with cuda/12.8 and wrote all three A30 bandwidth points to /scratch/cadet/results/sweep.csv." : `${i} / ${o.length} checkpoints complete` };
} }, g = `#!/bin/bash
#SBATCH --job-name=gemm-roofline
#SBATCH --partition=cpu
#SBATCH --nodes=1
#SBATCH --cpus-per-task=4
#SBATCH --time=00:10:00
#SBATCH --output=/home/cadet/week3-gemm-sweep/slurm-%j.out

# Milestone B Practice: Real Silicon GEMM Roofline Sweep via Slurm
# Fix three issues before submitting with "sbatch gemm_job.sh":
#   1. Route Slurm stdout to /scratch/cadet/results/slurm-%j.out (create dir first!)
#   2. Load gcc/13.2 inside this batch script so gemm_bench is on PATH
#   3. Sweep all 4 CPU kernels (naive_ijk reordered_ikj tiled_b32 simd128) at --n 256 --tile 32

OUT_CSV="/scratch/cadet/results/gemm_roofline.csv"
gemm_bench --csv-header > "$OUT_CSV"

# TODO: loop over naive_ijk reordered_ikj tiled_b32 simd128
gemm_bench --csv --kernel naive_ijk --n 256 --tile 32 >> "$OUT_CSV"
`, w = { id: "gemm-roofline-sweep", eyebrow: "Cluster-to-Silicon Bridge · Slurm + Lmod + Freestanding Wasm SIMD128", title: "GEMM Roofline Batch Sweep on Compute Nodes", summary: "Inspect per-core L1d cache size with lscpu, activate gcc/13.2 inside a Slurm batch job, sweep all four freestanding Wasm SIMD128 GEMM micro-kernels on a compute node, and verify numerical accuracy in /scratch.", objective: "Submit gemm_job.sh to execute naive_ijk, reordered_ikj, tiled_b32, and simd128 (N = 256, Tile B = 32) via gemm_bench, writing verified PASS rows to /scratch/cadet/results/gemm_roofline.csv and plotting the trajectory onto the live Roofline SVG.", initialCwd: "/home/cadet/week3-gemm-sweep", editableFile: { path: "/home/cadet/week3-gemm-sweep/gemm_job.sh", label: "~/week3-gemm-sweep/gemm_job.sh", initialContent: g }, seedFiles: { "/home/cadet/week3-gemm-sweep/README.txt": ["HPC4 Sandbox Brief — Cluster-to-Silicon GEMM Roofline Sweep", "===========================================================", "", "gemm_bench executes real freestanding wasm32+simd128 micro-kernels", "(and WebGPU WGSL shaders when cuda/12.8 + a GPU node are allocated).", "", "Steps:", '  1. Check cache sizes and compiler modules ("lscpu", "module avail").', "  2. Create /scratch/cadet/results for Slurm logs and CSV artifacts.", "  3. Update gemm_job.sh:", "       - Set #SBATCH --output=/scratch/cadet/results/slurm-%j.out", '       - Add "module load gcc/13.2"', "       - Loop over: naive_ijk reordered_ikj tiled_b32 simd128", '  4. Submit "sbatch gemm_job.sh" and inspect /scratch/cadet/results/gemm_roofline.csv.', ""].join(`
`) }, starterCommands: ["lscpu", "module avail", "mkdir -p /scratch/cadet/results", "vim gemm_job.sh", "sbatch gemm_job.sh", "sacct", "cat /scratch/cadet/results/gemm_roofline.csv"], hints: ["Run `lscpu` or `module avail` first. Notice `gemm_bench` is refused on `login01` and requires loading `gcc/13.2` (or `cuda/12.8`).", "Create the scratch output directory before submitting: `mkdir -p /scratch/cadet/results`.", "Open `gemm_job.sh` with `vim gemm_job.sh` (or `nano gemm_job.sh`), update `#SBATCH --output=/scratch/cadet/results/slurm-%j.out`, and add `module load gcc/13.2` before calling `gemm_bench`.", 'Replace the single `gemm_bench` line with `for k in naive_ijk reordered_ikj tiled_b32 simd128; do gemm_bench --csv --kernel "$k" --n 256 --tile 32 >> "$OUT_CSV"; done`.'], checkpoints: [{ id: "inspect-cache-or-modules", label: "Inspect cache hierarchy or Spack toolchains", detail: "Run `lscpu`, `sinfo`, or `module avail` to check L1d cache capacity (`48 KiB`) and compiler modules." }, { id: "prepare-scratch-dir", label: "Create /scratch/cadet/results directory", detail: "Keep Slurm stdout logs and benchmark CSVs on `/scratch/cadet/results/`." }, { id: "complete-gemm-sbatch", label: "Complete a Slurm batch sweep with gcc/13.2 (or cuda/12.8)", detail: "Submit `sbatch gemm_job.sh` with output routed to `/scratch/cadet/results/` and exit code `0:0`." }, { id: "verify-gemm-roofline-csv", label: "Verify all 4 GEMM kernels PASS & cross into compute regime", detail: "`/scratch/cadet/results/gemm_roofline.csv` records verified `PASS` rows for `naive_ijk`, `reordered_ikj`, `tiled_b32`, and `simd128` at `N >= 256`." }], async evaluate(s) {
  const n = s.commandHistory.some((e) => /\b(lscpu|sinfo|scontrol|(?:module|ml)\s+(avail|av|spider))\b/.test(e)), l = await s.isDirectory("/scratch/cadet/results"), c = s.jobs.find((e) => e.state === "CD" && e.exitCode === 0 && e.stdoutPath.startsWith("/scratch/cadet/results/") && (e.loadedModulesAtFinish ?? []).some((a) => a === "gcc/13.2" || a.startsWith("cuda/"))), m = (await s.readFile("/scratch/cadet/results/gemm_roofline.csv") ?? "").trim().split(/\r?\n/).map((e) => e.trim()).filter(Boolean), u = ["naive_ijk", "reordered_ikj", "tiled_b32", "simd128"].every((e) => m.some((a) => {
    const d = a.split(","), h = Number.parseInt(d[2] ?? "", 10), p = Number.parseFloat(d[8] ?? "");
    return d[0] === e && Number.isFinite(h) && h >= 256 && d[5] === "wasm32-simd128" && Number.isFinite(p) && p > 0 && d[11] === "PASS";
  })), o = s.benchmarkRuns.some((e) => e.kernel === "gemm" && e.gemmKernelId === "simd128" && e.bottleneck === "compute"), i = [{ ...this.checkpoints[0], passed: n }, { ...this.checkpoints[1], passed: l }, { ...this.checkpoints[2], passed: !!c }, { ...this.checkpoints[3], passed: !!c && u && o }], r = i.filter((e) => e.passed).length, t = r === i.length;
  return { completed: t, checkpoints: i, summary: t ? "Cluster-to-Silicon sweep verified! All 4 freestanding Wasm SIMD128 GEMM kernels ran via Slurm, passed Frobenius verification, and climbed onto the compute Roofline." : `${r} / ${i.length} checkpoints complete` };
} };
export {
  g as STARTER_GEMM_SWEEP_SCRIPT,
  b as STARTER_JOB_SCRIPT,
  S as firstGpuSweepMission,
  w as gemmRooflineSweepMission
};
