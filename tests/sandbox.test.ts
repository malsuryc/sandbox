import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { CompatShell, SandboxSession, firstGpuSweepMission, STARTER_JOB_SCRIPT } from '../src/index.ts'

describe('Engine A — CompatShell & Bash scripting', () => {
  it('persists cwd, exports, exit codes ($?), multi-stage pipes, and loops across turns', async () => {
    const shell = new CompatShell()

    const r1 = await shell.run('mkdir -p work/sub && cd work/sub && export TEAM=hkust-asc')
    assert.equal(r1.code, 0)
    assert.equal(shell.cwd, '/home/cadet/work/sub')
    assert.equal(shell.prompt, 'cadet@login01:~/work/sub$ ')

    const r2 = await shell.run('pwd && echo "$TEAM"')
    assert.equal(r2.stdout, '/home/cadet/work/sub\nhkust-asc\n')

    // Multi-pipe + awk + sort (impossible in legacy 1-pipe parser)
    const r3 = await shell.run('printf "b 2\\na 5\\nc 9\\n" | awk \'$2 >= 5 { print $1 }\' | sort | tr "\\n" ","')
    assert.equal(r3.code, 0)
    assert.equal(r3.stdout, 'a,c,')

    // Preserves $? across turns
    const fail = await shell.run('nonexistent_cmd_xyz')
    assert.equal(fail.code, 127)
    const checkCode = await shell.run('echo $?')
    assert.equal(checkCode.stdout, '127\n')
  })
})

describe('Engine A — Lmod environment management', () => {
  it('activates Spack binaries via PATH, auto-swaps conflicting families, and purges cleanly', async () => {
    const session = new SandboxSession({ slurmDelaysMs: { pending: 0, run: 0 } })

    const miss = await session.run('nvcc --version')
    assert.equal(miss.exitCode, 127)
    assert.match(miss.stderr, /nvcc: command not found/)

    const load128 = await session.run('module load cuda/12.8 && which nvcc && nvcc --version')
    assert.equal(load128.exitCode, 0)
    assert.match(load128.stdout, /\/opt\/spack\/cuda-12\.8\/bin\/nvcc/)
    assert.match(load128.stdout, /release 12\.8/)
    assert.deepEqual(session.loadedModules, ['cuda/12.8'])
    assert.equal(session.env.CUDA_HOME, '/opt/spack/cuda-12.8')

    // Loading cuda/11.8 automatically replaces cuda/12.8 in the cuda family
    const swap118 = await session.run('module load cuda/11.8')
    assert.equal(swap118.exitCode, 0)
    assert.match(swap118.stderr, /replacing "cuda\/12\.8" with "cuda\/11\.8"/)
    assert.deepEqual(session.loadedModules, ['cuda/11.8'])

    const check118 = await session.run('nvcc --version')
    assert.match(check118.stdout, /release 11\.8/)

    await session.run('module purge')
    assert.deepEqual(session.loadedModules, [])
    assert.equal(session.env.CUDA_HOME, undefined)
    const afterPurge = await session.run('nvcc --version')
    assert.equal(afterPurge.exitCode, 127)
  })
})

describe('Engine A — Login vs Compute boundary & Slurm scheduler', () => {
  it('blocks GPU commands on login01, runs srun on gpu01, and isolates batch shell environments', async () => {
    const session = new SandboxSession({ slurmDelaysMs: { pending: 0, run: 0 } })

    const loginSmi = await session.run('nvidia-smi')
    assert.notEqual(loginSmi.exitCode, 0)
    assert.match(loginSmi.stderr, /login01 is a login node with 0 GPUs/)

    const computeSmi = await session.run('srun --partition=gpu-a30 --gpus-per-node=1 nvidia-smi -L')
    assert.equal(computeSmi.exitCode, 0)
    assert.match(computeSmi.stdout, /GPU 0: NVIDIA A30 \(UUID: GPU-gpu01-00\)/)

    // Reject impossible GPU allocation on CPU-only partition
    await session.writeFile('/home/cadet/bad.sh', '#!/bin/bash\n#SBATCH --partition=cpu\n#SBATCH --gpus-per-node=1\nhostname\n')
    const badPart = await session.run('sbatch /home/cadet/bad.sh')
    assert.equal(badPart.exitCode, 1)
    assert.match(badPart.stderr, /unavailable in partition "cpu"/)

    // Classic HPC trap: loading cuda on login01 does NOT load it inside sbatch's fresh batch shell
    await session.run('module load cuda/12.8')
    await session.writeFile('/home/cadet/forgot-module.sh', '#!/bin/bash\n#SBATCH --partition=gpu-a30\n#SBATCH --gpus-per-node=1\nnvcc --version\n')
    const subTrap = await session.run('sbatch /home/cadet/forgot-module.sh')
    assert.equal(subTrap.exitCode, 0)
    await session.flushJobs()

    const trapJob = session.jobs.at(-1)!
    assert.equal(trapJob.state, 'F')
    assert.equal(trapJob.exitCode, 127)
    const trapOut = await session.readFile(trapJob.stdoutPath)
    assert.match(trapOut ?? '', /nvcc: command not found/)
  })
})

describe('Mission POC — First GPU Batch Sweep', () => {
  it('grades all 4 checkpoints end-to-end and supports Reset machine vs Revert code', async () => {
    const session = new SandboxSession({
      mission: firstGpuSweepMission,
      slurmDelaysMs: { pending: 0, run: 0 },
    })

    const initialEval = await session.evaluateMission()
    assert.equal(initialEval?.completed, false)
    assert.equal(initialEval?.checkpoints.filter(c => c.passed).length, 0)

    // Submitting starter broken script fails (--gpus-per-node=0 + no module load)
    await session.run('sbatch job.sh')
    await session.flushJobs()
    assert.equal(session.jobs[0]?.state, 'F')

    // Complete mission steps
    await session.run('sinfo && module avail')
    await session.run('mkdir -p /scratch/cadet/results')

    const fixedScript = `#!/bin/bash
#SBATCH --job-name=vec-sweep
#SBATCH --partition=gpu-a30
#SBATCH --nodes=1
#SBATCH --cpus-per-task=4
#SBATCH --gpus-per-node=1
#SBATCH --time=00:10:00
#SBATCH --output=/scratch/cadet/results/slurm-%j.out

module load cuda/12.8

OUT_CSV="/scratch/cadet/results/sweep.csv"
echo "n,host,gpu,cuda,bandwidth_gbps" > "$OUT_CSV"

for size in 1024 4096 16384; do
  vec_bench --n "$size" >> "$OUT_CSV"
done
`
    await session.writeFile(firstGpuSweepMission.editableFile.path, fixedScript)
    const subOk = await session.run('sbatch job.sh')
    assert.equal(subOk.exitCode, 0)
    await session.flushJobs()

    const finalEval = await session.evaluateMission()
    assert.equal(finalEval?.completed, true, finalEval?.summary)
    assert.ok(finalEval?.checkpoints.every(c => c.passed))

    const csv = await session.readFile('/scratch/cadet/results/sweep.csv')
    assert.match(csv ?? '', /1024,gpu01,NVIDIA_A30,cuda-12\.8,/)
    assert.match(csv ?? '', /4096,gpu01,NVIDIA_A30,cuda-12\.8,/)
    assert.match(csv ?? '', /16384,gpu01,NVIDIA_A30,cuda-12\.8,/)

    // Reset machine keeps edited job.sh, clears jobs & /scratch
    await session.resetMachine()
    assert.equal(session.jobs.length, 0)
    assert.equal(await session.readFile(firstGpuSweepMission.editableFile.path), fixedScript)

    // Revert editable file restores broken starter template
    await session.revertEditableFile()
    assert.equal(await session.readFile(firstGpuSweepMission.editableFile.path), STARTER_JOB_SCRIPT)
  })
})
