import type { MissionSpec } from '../engine/types.ts'

export const STARTER_JOB_SCRIPT = `#!/bin/bash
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
`

export const firstGpuSweepMission: MissionSpec = {
  id: 'first-gpu-sweep',
  eyebrow: 'Practice POC · Slurm + Lmod + Bash Scripting',
  title: 'First GPU Batch Sweep on HPC4',
  summary:
    'Diagnose why GPU tools fail on login01, prepare /scratch output storage, fix a broken #SBATCH script with Lmod and a Bash loop, and verify the multi-size A30 sweep.',
  objective:
    'Complete a 3-point vec_bench bandwidth sweep (N = 1024, 4096, 16384) on partition gpu-a30 using cuda/12.8, writing both the Slurm job log and sweep.csv under /scratch/cadet/results/.',
  initialCwd: '/home/cadet/week2-first-job',
  editableFile: {
    path: '/home/cadet/week2-first-job/job.sh',
    label: '~/week2-first-job/job.sh',
    initialContent: STARTER_JOB_SCRIPT,
  },
  seedFiles: {
    '/home/cadet/week2-first-job/README.txt': [
      'HPC4 Sandbox Brief — Week 02: First GPU Batch Sweep',
      '===================================================',
      '',
      'You are logged into login01 (shared SSH entry node, 0 GPUs).',
      'Compute nodes gpu01 & gpu02 live in partition "gpu-a30" (4x NVIDIA A30 each).',
      '',
      'Goal:',
      '  1. Inspect partitions and available CUDA modules ("sinfo", "module avail").',
      '  2. Create /scratch/cadet/results so high-volume job outputs stay off /home.',
      '  3. Fix job.sh:',
      '       - Request 1 GPU (--gpus-per-node=1)',
      '       - Write Slurm stdout to /scratch/cadet/results/slurm-%j.out',
      '       - Load cuda/12.8 inside job.sh',
      '       - Loop over sizes 1024 4096 16384 and append vec_bench output to sweep.csv',
      '  4. Submit with "sbatch job.sh" and inspect /scratch/cadet/results/sweep.csv.',
      '',
    ].join('\n'),
  },
  starterCommands: [
    'sinfo',
    'module avail',
    'nvidia-smi',
    'mkdir -p /scratch/cadet/results',
    'vim job.sh',
    'sbatch job.sh',
    'sacct',
  ],
  hints: [
    'Try running `sinfo` and `module avail` first. Notice `nvidia-smi` fails on `login01` because login nodes have no GPUs attached.',
    'Before submitting a job whose `--output` points into `/scratch/cadet/results/`, create that directory with `mkdir -p /scratch/cadet/results`.',
    'Remember that `sbatch` starts a fresh shell on `gpu01`! Even if you ran `module load cuda/12.8` on `login01`, `job.sh` itself must contain `module load cuda/12.8`.',
    'Open `job.sh` with `vim job.sh` (or `nano job.sh`), set `#SBATCH --gpus-per-node=1` and `#SBATCH --output=/scratch/cadet/results/slurm-%j.out`, add `module load cuda/12.8`, and loop: `for n in 1024 4096 16384; do vec_bench --n "$n" >> "$OUT_CSV"; done`.',
  ],
  checkpoints: [
    {
      id: 'inspect-cluster',
      label: 'Inspect cluster & software stack',
      detail: 'Check partitions (`sinfo`) or available Spack modules (`module avail`) from login01.',
    },
    {
      id: 'prepare-scratch',
      label: 'Create /scratch/cadet/results directory',
      detail: 'Keep job logs and benchmark CSV outputs on high-speed /scratch storage.',
    },
    {
      id: 'gpu-batch-job',
      label: 'Complete a GPU batch job on gpu-a30 with cuda/12.8',
      detail: 'Submit `sbatch job.sh` with >= 1 GPU, `cuda/12.8` loaded inside the batch script, and Slurm output routed to `/scratch/cadet/results/`.',
    },
    {
      id: 'verify-sweep-csv',
      label: 'Generate 3-point bandwidth table in sweep.csv',
      detail: '`/scratch/cadet/results/sweep.csv` records valid NVIDIA A30 `cuda-12.8` rows for N = 1024, 4096, and 16384.',
    },
  ],
  async evaluate(state) {
    const inspected = state.commandHistory.some(cmd =>
      /\b(sinfo|scontrol|(?:module|ml)\s+(avail|av|spider))\b/.test(cmd),
    )

    const scratchReady = await state.isDirectory('/scratch/cadet/results')

    const matchingJob = state.jobs.find(
      job =>
        job.state === 'CD' &&
        job.exitCode === 0 &&
        job.partition === 'gpu-a30' &&
        job.gpusPerNode >= 1 &&
        job.stdoutPath.startsWith('/scratch/cadet/results/') &&
        (job.loadedModulesAtFinish ?? []).includes('cuda/12.8'),
    )

    const csv = await state.readFile('/scratch/cadet/results/sweep.csv')
    const lines = (csv ?? '')
      .trim()
      .split(/\r?\n/)
      .map(l => l.trim())
      .filter(Boolean)

    const requiredSizes = ['1024', '4096', '16384']
    const hasAllSizes = requiredSizes.every(sz =>
      lines.some(line => {
        const cols = line.split(',')
        return (
          cols[0] === sz &&
          /^gpu0[12]$/.test(cols[1] ?? '') &&
          cols[2] === 'NVIDIA_A30' &&
          cols[3] === 'cuda-12.8' &&
          Number.isFinite(Number.parseFloat(cols[4] ?? ''))
        )
      }),
    )

    const statuses = [
      { ...this.checkpoints[0]!, passed: inspected },
      { ...this.checkpoints[1]!, passed: scratchReady },
      { ...this.checkpoints[2]!, passed: Boolean(matchingJob) },
      { ...this.checkpoints[3]!, passed: Boolean(matchingJob) && hasAllSizes },
    ]
    const passedCount = statuses.filter(s => s.passed).length
    const completed = passedCount === statuses.length

    return {
      completed,
      checkpoints: statuses,
      summary: completed
        ? 'Sweep verified! Job ran on gpu-a30 with cuda/12.8 and wrote all three A30 bandwidth points to /scratch/cadet/results/sweep.csv.'
        : `${passedCount} / ${statuses.length} checkpoints complete`,
    }
  },
}
