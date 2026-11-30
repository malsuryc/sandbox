import type { MissionSpec } from '../engine/types.ts'

export const STARTER_GEMM_SWEEP_SCRIPT = `#!/bin/bash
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
`

export const gemmRooflineSweepMission: MissionSpec = {
  id: 'gemm-roofline-sweep',
  eyebrow: 'Cluster-to-Silicon Bridge · Slurm + Lmod + Freestanding Wasm SIMD128',
  title: 'GEMM Roofline Batch Sweep on Compute Nodes',
  summary:
    'Inspect per-core L1d cache size with lscpu, activate gcc/13.2 inside a Slurm batch job, sweep all four freestanding Wasm SIMD128 GEMM micro-kernels on a compute node, and verify numerical accuracy in /scratch.',
  objective:
    'Submit gemm_job.sh to execute naive_ijk, reordered_ikj, tiled_b32, and simd128 (N = 256, Tile B = 32) via gemm_bench, writing verified PASS rows to /scratch/cadet/results/gemm_roofline.csv and plotting the trajectory onto the live Roofline SVG.',
  initialCwd: '/home/cadet/week3-gemm-sweep',
  editableFile: {
    path: '/home/cadet/week3-gemm-sweep/gemm_job.sh',
    label: '~/week3-gemm-sweep/gemm_job.sh',
    initialContent: STARTER_GEMM_SWEEP_SCRIPT,
  },
  seedFiles: {
    '/home/cadet/week3-gemm-sweep/README.txt': [
      'HPC4 Sandbox Brief — Cluster-to-Silicon GEMM Roofline Sweep',
      '===========================================================',
      '',
      'gemm_bench executes real freestanding wasm32+simd128 micro-kernels',
      '(and WebGPU WGSL shaders when cuda/12.8 + a GPU node are allocated).',
      '',
      'Steps:',
      '  1. Check cache sizes and compiler modules ("lscpu", "module avail").',
      '  2. Create /scratch/cadet/results for Slurm logs and CSV artifacts.',
      '  3. Update gemm_job.sh:',
      '       - Set #SBATCH --output=/scratch/cadet/results/slurm-%j.out',
      '       - Add "module load gcc/13.2"',
      '       - Loop over: naive_ijk reordered_ikj tiled_b32 simd128',
      '  4. Submit "sbatch gemm_job.sh" and inspect /scratch/cadet/results/gemm_roofline.csv.',
      '',
    ].join('\n'),
  },
  starterCommands: [
    'lscpu',
    'module avail',
    'mkdir -p /scratch/cadet/results',
    'vim gemm_job.sh',
    'sbatch gemm_job.sh',
    'sacct',
    'cat /scratch/cadet/results/gemm_roofline.csv',
  ],
  hints: [
    'Run `lscpu` or `module avail` first. Notice `gemm_bench` is refused on `login01` and requires loading `gcc/13.2` (or `cuda/12.8`).',
    'Create the scratch output directory before submitting: `mkdir -p /scratch/cadet/results`.',
    'Open `gemm_job.sh` with `vim gemm_job.sh` (or `nano gemm_job.sh`), update `#SBATCH --output=/scratch/cadet/results/slurm-%j.out`, and add `module load gcc/13.2` before calling `gemm_bench`.',
    'Replace the single `gemm_bench` line with `for k in naive_ijk reordered_ikj tiled_b32 simd128; do gemm_bench --csv --kernel "$k" --n 256 --tile 32 >> "$OUT_CSV"; done`.',
  ],
  checkpoints: [
    {
      id: 'inspect-cache-or-modules',
      label: 'Inspect cache hierarchy or Spack toolchains',
      detail: 'Run `lscpu`, `sinfo`, or `module avail` to check L1d cache capacity (`48 KiB`) and compiler modules.',
    },
    {
      id: 'prepare-scratch-dir',
      label: 'Create /scratch/cadet/results directory',
      detail: 'Keep Slurm stdout logs and benchmark CSVs on `/scratch/cadet/results/`.',
    },
    {
      id: 'complete-gemm-sbatch',
      label: 'Complete a Slurm batch sweep with gcc/13.2 (or cuda/12.8)',
      detail: 'Submit `sbatch gemm_job.sh` with output routed to `/scratch/cadet/results/` and exit code `0:0`.',
    },
    {
      id: 'verify-gemm-roofline-csv',
      label: 'Verify all 4 GEMM kernels PASS & cross into compute regime',
      detail: '`/scratch/cadet/results/gemm_roofline.csv` records verified `PASS` rows for `naive_ijk`, `reordered_ikj`, `tiled_b32`, and `simd128` at `N >= 256`.',
    },
  ],
  async evaluate(state) {
    const inspected = state.commandHistory.some(cmd =>
      /\b(lscpu|sinfo|scontrol|(?:module|ml)\s+(avail|av|spider))\b/.test(cmd),
    )

    const scratchReady = await state.isDirectory('/scratch/cadet/results')

    const matchingJob = state.jobs.find(
      job =>
        job.state === 'CD' &&
        job.exitCode === 0 &&
        job.stdoutPath.startsWith('/scratch/cadet/results/') &&
        (job.loadedModulesAtFinish ?? []).some(m => m === 'gcc/13.2' || m.startsWith('cuda/')),
    )

    const csv = await state.readFile('/scratch/cadet/results/gemm_roofline.csv')
    const lines = (csv ?? '')
      .trim()
      .split(/\r?\n/)
      .map(l => l.trim())
      .filter(Boolean)

    const requiredKernels = ['naive_ijk', 'reordered_ikj', 'tiled_b32', 'simd128']
    const hasAllVerifiedRows = requiredKernels.every(k =>
      lines.some(line => {
        const cols = line.split(',')
        const nVal = Number.parseInt(cols[2] ?? '', 10)
        const gflops = Number.parseFloat(cols[8] ?? '')
        return (
          cols[0] === k &&
          Number.isFinite(nVal) &&
          nVal >= 256 &&
          cols[5] === 'wasm32-simd128' &&
          Number.isFinite(gflops) &&
          gflops > 0 &&
          cols[11] === 'PASS'
        )
      }),
    )

    const reachedComputeInSession = state.benchmarkRuns.some(
      r => r.kernel === 'gemm' && r.gemmKernelId === 'simd128' && r.bottleneck === 'compute',
    )

    const statuses = [
      { ...this.checkpoints[0]!, passed: inspected },
      { ...this.checkpoints[1]!, passed: scratchReady },
      { ...this.checkpoints[2]!, passed: Boolean(matchingJob) },
      {
        ...this.checkpoints[3]!,
        passed: Boolean(matchingJob) && hasAllVerifiedRows && reachedComputeInSession,
      },
    ]
    const passedCount = statuses.filter(s => s.passed).length
    const completed = passedCount === statuses.length

    return {
      completed,
      checkpoints: statuses,
      summary: completed
        ? 'Cluster-to-Silicon sweep verified! All 4 freestanding Wasm SIMD128 GEMM kernels ran via Slurm, passed Frobenius verification, and climbed onto the compute Roofline.'
        : `${passedCount} / ${statuses.length} checkpoints complete`,
    }
  },
}
