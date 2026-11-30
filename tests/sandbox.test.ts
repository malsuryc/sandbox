import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, it } from 'node:test'
import { CompatShell, SandboxSession } from '../src/index.ts'
import {
  firstGpuSweepMission,
  gemmRooflineSweepMission,
  STARTER_JOB_SCRIPT,
} from '../src/missions/index.ts'
import { WGSL_WORKGROUP_TILED_SHADER } from '../src/kernels/index.ts'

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

  it('supports Lmod ml subcommands (av, avail, spider, show, purge) and +/- shorthand load/unload', async () => {
    const session = new SandboxSession({
      mission: firstGpuSweepMission,
      slurmDelaysMs: { pending: 0, run: 0 },
    })

    const emptyList = await session.run('ml')
    assert.equal(emptyList.exitCode, 0)
    assert.equal(emptyList.stdout, 'No modules loaded\n')

    const avShort = await session.run('ml av')
    assert.equal(avShort.exitCode, 0)
    assert.match(avShort.stdout, /\/etc\/modulefiles/)
    assert.match(avShort.stdout, /cuda\/12\.8 \(D\)/)

    // "ml av" satisfies the mission's software-inspection checkpoint
    const evalAfterMlAv = await session.evaluateMission()
    assert.equal(evalAfterMlAv?.checkpoints[0]?.passed, true)

    const avFiltered = await session.run('ml avail cuda')
    assert.equal(avFiltered.exitCode, 0)
    assert.match(avFiltered.stdout, /cuda\/11\.8/)
    assert.doesNotMatch(avFiltered.stdout, /openmpi/)

    // Shorthand load + -module unload in one command
    const mlLoad = await session.run('ml gcc/13.2 cuda/12.8')
    assert.equal(mlLoad.exitCode, 0)
    assert.deepEqual(session.loadedModules, ['gcc/13.2', 'cuda/12.8'])

    const mlSwapAndUnload = await session.run('ml -gcc cuda/11.8')
    assert.equal(mlSwapAndUnload.exitCode, 0)
    assert.match(mlSwapAndUnload.stderr, /replacing "cuda\/12\.8" with "cuda\/11\.8"/)
    assert.deepEqual(session.loadedModules, ['cuda/11.8'])

    const mlUnload = await session.run('ml -cuda/11.8')
    assert.equal(mlUnload.exitCode, 0)
    assert.deepEqual(session.loadedModules, [])

    const mlUnknown = await session.run('ml unknown_pkg')
    assert.equal(mlUnknown.exitCode, 1)
    assert.match(mlUnknown.stderr, /The following module\(s\) are unknown: "unknown_pkg"/)

    // Tab completion handles subcommands, module IDs, and -module unload shorthand
    assert.deepEqual(await session.complete('ml av'), ['avail'])
    assert.deepEqual(await session.complete('ml cu'), ['cuda/11.8', 'cuda/12.8'])
    assert.deepEqual(await session.complete('ml -cu'), ['-cuda/11.8', '-cuda/12.8'])

    // Later-loaded modules prepend in front of earlier ones in PATH & CMAKE_PREFIX_PATH
    await session.run('module load gcc/13.2 && module load cuda/12.8')
    const pathParts = (session.env.PATH ?? '').split(':')
    assert.ok(pathParts.indexOf('/opt/spack/cuda-12.8/bin') < pathParts.indexOf('/opt/spack/gcc-13.2/bin'))
    assert.equal(session.env.CMAKE_PREFIX_PATH, '/opt/spack/cuda-12.8:/opt/spack/gcc-13.2')

    // module unload / swap completion narrows to currently loaded modules
    assert.deepEqual(await session.complete('module unload '), ['gcc/13.2', 'cuda/12.8'])
    assert.deepEqual(await session.complete('ml -cu'), ['-cuda/12.8'])

    // module swap rejects unloaded old-module and enforces family conflict checks
    const badSwap = await session.run('module swap openmpi cuda/11.8')
    assert.equal(badSwap.exitCode, 1)
    assert.match(badSwap.stderr, /not currently loaded/)
    const goodSwap = await session.run('module swap cuda/12.8 cuda/11.8')
    assert.equal(goodSwap.exitCode, 0)
    assert.deepEqual(session.loadedModules, ['gcc/13.2', 'cuda/11.8'])

    // Simulated compilers validate missing inputs, emit runnable binaries, and mpirun executes across ranks
    const missingSrc = await session.run('gcc missing.c -o app')
    assert.equal(missingSrc.exitCode, 1)
    assert.match(missingSrc.stderr, /No such file or directory/)

    await session.writeFile('/home/cadet/hello.c', '#include <stdio.h>\nint main(){ printf("Hello HPC4!\\n"); return 0; }\n')
    const compileRun = await session.run('gcc /home/cadet/hello.c -o /home/cadet/hello && /home/cadet/hello')
    assert.equal(compileRun.exitCode, 0)
    assert.equal(compileRun.stdout, 'Hello HPC4!\n')

    const mpiRun = await session.run('module load openmpi/5.0 && mpirun -np 3 hostname')
    assert.equal(mpiRun.exitCode, 0)
    assert.equal(mpiRun.stdout, 'login01\nlogin01\nlogin01\n')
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

    // Revert editable file closes any stale vim/nano buffer on that script and restores starter template
    const activeEditor = () => session.editor
    await session.run('vim job.sh')
    assert.equal(activeEditor()?.path, firstGpuSweepMission.editableFile.path)
    await session.revertEditableFile()
    assert.equal(activeEditor(), null)
    assert.equal(await session.readFile(firstGpuSweepMission.editableFile.path), STARTER_JOB_SCRIPT)

    // Reverting editable file does not close an editor buffer opened on an unrelated file
    await session.run('nano notes.txt')
    assert.equal(activeEditor()?.path, '/home/cadet/week2-first-job/notes.txt')
    await session.revertEditableFile()
    assert.equal(activeEditor()?.path, '/home/cadet/week2-first-job/notes.txt')
    session.closeEditor()
  })
})

describe('Engine A — Interactive srun --pty, ssh pam_slurm_adopt, cache lscpu, and vim/nano', () => {
  it('pushes and pops interactive compute shells via srun --pty and enforces pam_slurm_adopt on ssh', async () => {
    const session = new SandboxSession({ slurmDelaysMs: { pending: 0, run: 0 } })

    // ssh to gpu01 without an active allocation is denied by pam_slurm_adopt
    const denied = await session.run('ssh gpu01')
    assert.equal(denied.exitCode, 255)
    assert.match(denied.stderr, /pam_slurm_adopt/)
    assert.equal(session.host, 'login01')

    // Allocate 2 GPUs interactively on gpu-a30
    const enter = await session.run('srun --partition=gpu-a30 --gpus-per-node=2 --pty /bin/bash')
    assert.equal(enter.exitCode, 0)
    assert.equal(session.host, 'gpu01')
    assert.equal(session.prompt, 'cadet@gpu01:~$ ')
    assert.equal(session.shellStack.length, 2)
    assert.equal(session.jobs[0]?.state, 'R')

    const smi = await session.run('nvidia-smi -L')
    assert.equal(smi.exitCode, 0)
    assert.match(smi.stdout, /GPU 0: NVIDIA A30/)
    assert.match(smi.stdout, /GPU 1: NVIDIA A30/)

    const cpu = await session.run('lscpu')
    assert.match(cpu.stdout, /CPU\(s\):\s+64/)
    assert.match(cpu.stdout, /L1d cache:\s+48 KiB/)
    assert.match(cpu.stdout, /L3 cache:\s+60 MiB/)
    assert.match(cpu.stdout, /NUMA node0 CPU\(s\):\s+0-31/)
    assert.match(cpu.stdout, /NUMA node1 CPU\(s\):\s+32-63/)

    // Exit interactive shell -> job transitions to CD and prompt returns to login01
    const leave = await session.run('exit')
    assert.equal(leave.exitCode, 0)
    assert.match(leave.stdout, /Relinquishing job allocation/)
    assert.equal(session.host, 'login01')
    assert.equal(session.shellStack.length, 1)
    assert.equal(session.jobs[0]?.state, 'CD')
  })

  it('opens vim/nano buffer sessions, saves to shared filesystem, and keeps CSS strictly scoped', async () => {
    const session = new SandboxSession()

    const openRes = await session.run('vim ~/hello_cluster.sh')
    assert.equal(openRes.exitCode, 0)
    assert.equal(openRes.openedEditor?.kind, 'vim')
    assert.equal(openRes.openedEditor?.isNewFile, true)
    assert.equal(session.editor?.path, '/home/cadet/hello_cluster.sh')

    await session.saveEditor('#!/bin/bash\necho "edited-in-vim"\n')
    session.closeEditor()
    assert.equal(session.editor, null)

    const execRes = await session.run('chmod +x ~/hello_cluster.sh && ~/hello_cluster.sh')
    assert.equal(execRes.exitCode, 0)
    assert.equal(execRes.stdout, 'edited-in-vim\n')

    // Verify exported UI stylesheet never leaks unscoped :root, body, or bare element rules
    const css = readFileSync(new URL('../src/ui/workbench.css', import.meta.url), 'utf8')
    assert.doesNotMatch(css, /(^|\})\s*(:root|html|body|\*|button)\s*[,{]/m)
    // Default workbench uses 2-column Terminal + Inspector; 3-column rules are scoped to [data-editor-pane='true']
    assert.doesNotMatch(css, /\.sb-workbench\[data-layout='mission'\]\s*\.sb-pane:nth-child/)
    assert.match(css, /\.sb-workbench\[data-editor-pane='true'\]\s*\{/)
  })

  it('records one-shot srun jobs, structured command logs, and compound && exit semantics', async () => {
    const session = new SandboxSession({ slurmDelaysMs: { pending: 0, run: 0 } })

    const oneShot = await session.run('srun -p gpu-a30 -G 1 nvidia-smi -L')
    assert.equal(oneShot.exitCode, 0)
    assert.equal(session.jobs.length, 1)
    assert.equal(session.jobs[0]?.stdoutPath, '(srun)')
    assert.equal(session.jobs[0]?.state, 'CD')
    assert.equal(session.jobs[0]?.gpusPerNode, 1)
    assert.equal(session.commandLog.at(-1)?.host, 'login01')
    assert.equal(session.commandLog.at(-1)?.exitCode, 0)

    // Enter interactive compute shell on gpu01
    await session.run('srun -p gpu-a30 -G 1 --pty /bin/bash')
    assert.equal(session.host, 'gpu01')

    // Short-circuited `false && exit` and subshell `(exit 3)` must NOT pop gpu01
    const shortCircuit = await session.run('false && exit')
    assert.equal(shortCircuit.exitCode, 1)
    assert.equal(session.host, 'gpu01')

    const subshellExit = await session.run('(exit 3)')
    assert.equal(subshellExit.exitCode, 3)
    assert.equal(session.host, 'gpu01')

    // Compound `nvidia-smi -L && exit` preserves command stdout AND pops gpu01 -> login01
    const compoundExit = await session.run('nvidia-smi -L && exit')
    assert.equal(compoundExit.exitCode, 0)
    assert.match(compoundExit.stdout, /GPU 0: NVIDIA A30/)
    assert.match(compoundExit.stdout, /Relinquishing job allocation/)
    assert.equal(session.host, 'login01')
    assert.equal(session.jobs[1]?.state, 'CD')
  })

  it('tracks live node state (idle, mix, alloc) across sinfo, sinfo -Nl, and scontrol show node', async () => {
    const session = new SandboxSession({ slurmDelaysMs: { pending: 0, run: 0 } })

    // Fresh cluster: both gpu-a30 nodes are idle
    const initialSinfo = await session.run('sinfo -p gpu-a30')
    assert.equal(initialSinfo.exitCode, 0)
    assert.match(initialSinfo.stdout, /gpu-a30\*\s+up\s+1-00:00:00\s+2\s+idle\s+gpu\[01,02\]/)

    // Allocate 1/4 GPUs interactively -> gpu01 becomes mix while gpu02 stays idle
    await session.run('srun -p gpu-a30 -G 1 --pty /bin/bash')
    assert.equal(session.host, 'gpu01')

    const partialSinfo = await session.run('sinfo -p gpu-a30')
    assert.match(partialSinfo.stdout, /gpu-a30\*\s+up\s+1-00:00:00\s+1\s+mix\s+gpu01/)
    assert.match(partialSinfo.stdout, /gpu-a30\*\s+up\s+1-00:00:00\s+1\s+idle\s+gpu02/)

    const nodeView = await session.run('sinfo -Nl -p gpu-a30')
    assert.match(nodeView.stdout, /gpu01\s+1\s+gpu-a30\s+mix\s+64/)
    assert.match(nodeView.stdout, /gpu02\s+1\s+gpu-a30\s+idle\s+64/)

    const scontrolMix = await session.run('scontrol show node gpu01')
    assert.match(scontrolMix.stdout, /CPUAlloc=1 CPUTot=64.*State=MIXED/)
    assert.match(scontrolMix.stdout, /AllocTRES=cpu=1,mem=16384M,gres\/gpu=1/)

    const scontrolPart = await session.run('scontrol show partition gpu-a30')
    assert.equal(scontrolPart.exitCode, 0)
    assert.match(scontrolPart.stdout, /PartitionName=gpu-a30/)
    assert.match(scontrolPart.stdout, /Nodes=gpu\[01,02\]/)
    assert.match(scontrolPart.stdout, /TRES=cpu=128,mem=1024G,node=2,gres\/gpu=8/)

    // Second 1-GPU allocation prefers idle gpu02 -> both nodes now mix (gpu[01,02])
    const secondAlloc = await session.run('srun -p gpu-a30 -G 1 --pty /bin/bash')
    assert.equal(secondAlloc.exitCode, 0)
    assert.equal(session.host, 'gpu02')

    const bothMix = await session.run('sinfo -p gpu-a30')
    assert.match(bothMix.stdout, /gpu-a30\*\s+up\s+1-00:00:00\s+2\s+mix\s+gpu\[01,02\]/)

    // Exit both interactive shells -> both nodes return to idle
    await session.run('exit')
    await session.run('exit')
    assert.equal(session.host, 'login01')

    const backToIdle = await session.run('sinfo -p gpu-a30')
    assert.match(backToIdle.stdout, /gpu-a30\*\s+up\s+1-00:00:00\s+2\s+idle\s+gpu\[01,02\]/)

    // Full 4-GPU allocation marks gpu01 as alloc; exhausting all 8 GPUs blocks further srun
    await session.run('srun -p gpu-a30 -G 4 --pty /bin/bash')
    const fullOne = await session.run('sinfo -p gpu-a30')
    assert.match(fullOne.stdout, /gpu-a30\*\s+up\s+1-00:00:00\s+1\s+alloc\s+gpu01/)
    assert.match(fullOne.stdout, /gpu-a30\*\s+up\s+1-00:00:00\s+1\s+idle\s+gpu02/)

    await session.run('srun -p gpu-a30 -G 4 --pty /bin/bash')
    const fullBoth = await session.run('sinfo -p gpu-a30')
    assert.match(fullBoth.stdout, /gpu-a30\*\s+up\s+1-00:00:00\s+2\s+alloc\s+gpu\[01,02\]/)

    const busyFail = await session.run('srun -p gpu-a30 -G 1 hostname')
    assert.equal(busyFail.exitCode, 1)
    assert.match(busyFail.stderr, /currently busy/)

    // scancel -u $USER releases both allocations and restores idle state
    await session.run('scancel -u cadet')
    assert.equal(session.host, 'login01')
    const afterCancel = await session.run('sinfo -p gpu-a30')
    assert.match(afterCancel.stdout, /gpu-a30\*\s+up\s+1-00:00:00\s+2\s+idle\s+gpu\[01,02\]/)
  })

  it('calibrates numactl, perf stat, stream, stencil First-Touch, and Roofline SVG panel', async () => {
    const session = new SandboxSession({ slurmDelaysMs: { pending: 0, run: 0 } })

    // On single-socket login01: numactl --hardware shows 1 node (0); --membind=1 and benchmarks are rejected
    const loginNuma = await session.run('numactl --hardware')
    assert.equal(loginNuma.exitCode, 0)
    assert.match(loginNuma.stdout, /available: 1 nodes \(0\)/)

    const badLoginBind = await session.run('numactl --cpunodebind=0 --membind=1 hostname')
    assert.equal(badLoginBind.exitCode, 1)
    assert.match(badLoginBind.stderr, /out of range/)

    const refusedLoginBench = await session.run('stencil --n 4096')
    assert.equal(refusedLoginBench.exitCode, 2)
    assert.match(refusedLoginBench.stderr, /refused on shared login node/)

    // Allocate dual-socket cpu01 (2 sockets x 32 cores = 64 cores)
    const enterCpu = await session.run('srun -p cpu -c 64 --pty /bin/bash')
    assert.equal(enterCpu.exitCode, 0)
    assert.equal(session.host, 'cpu01')

    const cpuNuma = await session.run('numactl --hardware')
    assert.equal(cpuNuma.exitCode, 0)
    assert.match(cpuNuma.stdout, /available: 2 nodes \(0-1\)/)
    assert.match(cpuNuma.stdout, /0:\s+10\s+21/)

    // 1. Remote NUMA hop: CPUs on node 0, DRAM forced onto node 1 (compose perf stat + numactl)
    const remoteRun = await session.run(
      'perf stat -e cycles,instructions,cache-references,cache-misses,LLC-load-misses numactl --cpunodebind=0 --membind=1 stencil --n 4096',
    )
    assert.equal(remoteRun.exitCode, 0)
    assert.match(remoteRun.stdout, /bottleneck="remote NUMA hop"/)
    assert.match(remoteRun.stderr, /LLC-load-misses.*remote NUMA DRAM across UPI/)

    // 2. Local 1-socket DRAM: CPUs & DRAM both on node 0 (~2x faster than remote NUMA hop)
    const local1sRun = await session.run('numactl --cpunodebind=0 --membind=0 stencil 4096')
    assert.equal(local1sRun.exitCode, 0)
    assert.match(local1sRun.stdout, /bottleneck="1-socket DRAM"/)

    // 3. 64-thread Serial First-Touch trap: 64 threads across 2 sockets, but Core 0 faulted 100% of pages onto node 0!
    const serialFtRun = await session.run('OMP_NUM_THREADS=64 OMP_PROC_BIND=close stencil --n 4096 --init serial')
    assert.equal(serialFtRun.exitCode, 0)
    assert.match(serialFtRun.stdout, /bottleneck="1-socket DRAM"/)
    assert.match(serialFtRun.stdout, /Serial first-touch trap/)

    // 4. 64-thread Parallel First-Touch + OMP_PROC_BIND=close unlocks full 2-socket DDR5 roof!
    const parallelFtRun = await session.run('OMP_NUM_THREADS=64 OMP_PROC_BIND=close stencil --n 4096 --init parallel')
    assert.equal(parallelFtRun.exitCode, 0)
    assert.match(parallelFtRun.stdout, /bottleneck="2-socket DRAM"/)

    // 5. STREAM Triad & small cache-resident stencil (--n 512 -> compute bottleneck)
    const streamRun = await session.run('OMP_NUM_THREADS=64 OMP_PROC_BIND=close stream')
    assert.equal(streamRun.exitCode, 0)
    assert.match(streamRun.stdout, /Bottleneck: 2-socket DRAM/)

    const computeRun = await session.run('OMP_NUM_THREADS=64 OMP_PROC_BIND=close stencil --n 512 --init parallel')
    assert.equal(computeRun.exitCode, 0)
    assert.match(computeRun.stdout, /bottleneck="compute"/)

    const runs = session.benchmarkRuns
    assert.equal(runs.length, 6)
    const [rRemote, rLocal1S, rSerialFt, rParallelFt, rStream, rCompute] = runs
    assert.ok(rRemote!.achievedBandwidthGBps < 95)
    assert.ok(rLocal1S!.achievedBandwidthGBps > rRemote!.achievedBandwidthGBps * 1.9)
    assert.ok(rSerialFt!.achievedBandwidthGBps < rLocal1S!.achievedBandwidthGBps)
    assert.ok(rParallelFt!.achievedBandwidthGBps > rSerialFt!.achievedBandwidthGBps * 2.4)
    assert.ok(rStream!.achievedBandwidthGBps > 350)
    assert.equal(rCompute!.bottleneck, 'compute')

    // Roofline SVG panel appears at top of session.panels() with SVG plot and telemetry rows
    const panels = await session.panels()
    const roof = panels[0]!
    assert.equal(roof.kind, 'svg')
    assert.equal(roof.id, 'stage1-roofline')
    if (roof.kind === 'svg') {
      assert.match(roof.svg, /<svg viewBox="0 0 360 192"/)
      assert.equal(roof.rows?.length, 6)
    }

    await session.run('exit')
    assert.equal(session.host, 'login01')
  })
})

describe('Milestone B — Cluster-to-Silicon Bridge (gemm_bench + Slurm + Lmod + perf stat)', () => {
  it('enforces login/module/GPU boundaries, runs real freestanding Wasm + custom FS WGSL shaders, and grades gemmRooflineSweepMission', async () => {
    const session = new SandboxSession({
      mission: gemmRooflineSweepMission,
      slurmDelaysMs: { pending: 0, run: 0 },
    })

    try {
      // 1. Without gcc/13.2 or cuda/* loaded, gemm_bench is not on PATH
      const notLoaded = await session.run('gemm_bench --help')
      assert.equal(notLoaded.exitCode, 127)

      // 2. Loading gcc/13.2 exposes gemm_bench, but login01 refuses compute benchmarks
      const loginBlocked = await session.run('module load gcc/13.2 && gemm_bench -k simd128 --n 64')
      assert.equal(loginBlocked.exitCode, 2)
      assert.match(loginBlocked.stderr, /refused on shared login node login01/)

      // 3. Allocate cpu01 interactively: CPU Wasm + perf stat L1d miss reduction works, while GPU WGSL is blocked without CUDA/GPU
      await session.run('srun -p cpu -c 4 --pty /bin/bash')
      assert.equal(session.host, 'cpu01')
      await session.run('module load gcc/13.2')

      const gpuOnCpuFail = await session.run('gemm_bench -k wgsl_workgroup_tiled --n 64')
      assert.equal(gpuOnCpuFail.exitCode, 1)
      assert.match(gpuOnCpuFail.stderr, /requires a CUDA toolkit module/)

      const perfNaive = await session.run(
        'perf stat -e cycles,instructions,L1-dcache-load-misses gemm_bench -k naive_ijk --n 128',
      )
      assert.equal(perfNaive.exitCode, 0)
      assert.match(perfNaive.stdout, /backend=wasm32-simd128/)
      assert.match(perfNaive.stdout, /\[PASS\]/)

      const perfTiled = await session.run(
        'perf stat -e cycles,instructions,L1-dcache-load-misses gemm_bench -k tiled_b32 --tile 32 --n 128',
      )
      assert.equal(perfTiled.exitCode, 0)
      const [naiveRec, tiledRec] = session.benchmarkRuns.slice(-2)
      assert.ok(
        tiledRec!.l1dLoadMisses! < naiveRec!.l1dLoadMisses! / 10,
        'L1-tiled B=32 must slash L1d cache load misses by >10x vs stride-N naive_ijk',
      )

      await session.run('exit')
      assert.equal(session.host, 'login01')

      // 4. Allocate gpu01 with cuda/12.8 and benchmark a custom .wgsl shader saved in /home/cadet!
      await session.writeFile('/home/cadet/custom_tiled.wgsl', WGSL_WORKGROUP_TILED_SHADER)
      const gpuCustom = await session.run(
        'srun -p gpu-a30 -G 1 bash -c "module load cuda/12.8 && gemm_bench -k wgsl_workgroup_tiled --wgsl /home/cadet/custom_tiled.wgsl --n 64"',
      )
      assert.equal(gpuCustom.exitCode, 0)
      assert.match(gpuCustom.stdout, /\[PASS\]/)

      // 5. Complete gemmRooflineSweepMission end-to-end via sbatch -> /scratch/cadet/results/gemm_roofline.csv
      await session.run('lscpu && mkdir -p /scratch/cadet/results')
      const fixedSweepScript = `#!/bin/bash
#SBATCH --job-name=gemm-roofline
#SBATCH --partition=cpu
#SBATCH --nodes=1
#SBATCH --cpus-per-task=4
#SBATCH --time=00:10:00
#SBATCH --output=/scratch/cadet/results/slurm-%j.out

module load gcc/13.2

OUT_CSV="/scratch/cadet/results/gemm_roofline.csv"
gemm_bench --csv-header > "$OUT_CSV"

for k in naive_ijk reordered_ikj tiled_b32 simd128; do
  gemm_bench --csv --kernel "$k" --n 256 --tile 32 >> "$OUT_CSV"
done
`
      await session.writeFile(gemmRooflineSweepMission.editableFile.path, fixedSweepScript)
      const subRes = await session.run('sbatch gemm_job.sh')
      assert.equal(subRes.exitCode, 0)
      await session.flushJobs()

      const evalFinal = await session.evaluateMission()
      assert.equal(evalFinal?.completed, true, evalFinal?.summary)
      assert.ok(evalFinal?.checkpoints.every(c => c.passed))

      const csv = await session.readFile('/scratch/cadet/results/gemm_roofline.csv')
      assert.match(csv ?? '', /^kernel,precision,n,tile,host,backend,median_ms/m)
      assert.match(csv ?? '', /^simd128,f64,256,32,cpu01,wasm32-simd128,.*,PASS$/m)

      const panels = await session.panels()
      assert.equal(panels[0]?.id, 'stage1-roofline')
    } finally {
      session.dispose()
    }
  })
})

describe('Week 02 — Spack -> Lmod prefixes, df/quota storage caps, & multi-rank GPU placement', () => {
  it('traces Spack /opt/spack prefixes into Lmod module show/load and warns on spack load for batch scripts', async () => {
    const session = new SandboxSession({ slurmDelaysMs: { pending: 0, run: 0 } })

    const spackFind = await session.run('spack find -p')
    assert.equal(spackFind.exitCode, 0)
    assert.match(spackFind.stdout, /cuda@12\.8\.61\s+\/opt\/spack\/cuda-12\.8/)
    assert.match(spackFind.stdout, /openmpi@5\.0\.5\s+\/opt\/spack\/openmpi-5\.0/)

    const spackInfo = await session.run('spack info cuda')
    assert.equal(spackInfo.exitCode, 0)
    assert.match(spackInfo.stdout, /\/opt\/spack\/cuda-12\.8/)
    assert.match(spackInfo.stdout, /module load cuda\/12\.8/)

    const spackSpec = await session.run('spack spec cuda@12.8')
    assert.equal(spackSpec.exitCode, 0)
    assert.match(spackSpec.stdout, /\[\+\]\s+cuda@12\.8\.61%gcc@13\.2\.0.*\+nccl/)
    assert.match(spackSpec.stdout, /prefix:\s+\/opt\/spack\/cuda-12\.8/)
    assert.match(spackSpec.stdout, /\^nccl@2\.23/)

    // Read-only binary cache blocks spack install on shared nodes
    const spackInstall = await session.run('spack install cuda@12.8')
    assert.equal(spackInstall.exitCode, 1)
    assert.match(spackInstall.stderr, /read-only/)

    // module show links directly to the same /opt/spack/cuda-12.8 prefix, PATH, and CUDA_HOME
    const modShow = await session.run('module show cuda/12.8')
    assert.equal(modShow.exitCode, 0)
    assert.match(modShow.stdout, /Install Prefix: \/opt\/spack\/cuda-12\.8/)
    assert.match(modShow.stdout, /Spack Spec: cuda@12\.8\.61/)
    assert.match(modShow.stdout, /prepend_path\("PATH", "\/opt\/spack\/cuda-12\.8\/bin"\)/)
    assert.match(modShow.stdout, /setenv\("CUDA_HOME", "\/opt\/spack\/cuda-12\.8"\)/)

    // spack load mutates current shell env AND prints reproducibility note pointing batch scripts to module load
    const spackLoad = await session.run('spack load cuda@12.8')
    assert.equal(spackLoad.exitCode, 0)
    assert.match(spackLoad.stderr, /prefer "module load cuda\/12\.8"/)
    assert.equal(session.env.CUDA_HOME, '/opt/spack/cuda-12.8')
    assert.ok((session.env.PATH ?? '').startsWith('/opt/spack/cuda-12.8/bin:'))

    const spackUnload = await session.run('spack unload cuda@12.8')
    assert.equal(spackUnload.exitCode, 0)
    assert.equal(session.env.CUDA_HOME, undefined)
  })

  it('reports byte and inode quotas via df -h and quota -s and contrasts GPU 0 collision + /home EDQUOT vs 1-rank-per-GPU + /scratch', async () => {
    const session = new SandboxSession({ slurmDelaysMs: { pending: 0, run: 0 } })

    const dfRes = await session.run('df -h')
    assert.equal(dfRes.exitCode, 0)
    assert.match(dfRes.stdout, /200G.*49\.4k\s+50\.0k\s+99%\s+\/home\/cadet/)
    assert.match(dfRes.stdout, /500G.*1\.2k\s+2\.0M\s+1%\s+\/scratch\/cadet/)

    const quotaBefore = await session.run('quota -s')
    assert.equal(quotaBefore.exitCode, 0)
    assert.match(quotaBefore.stdout, /\/home\/cadet\s+142G\s+190G\s+200G.*\s+49500\s+50000/)
    assert.match(quotaBefore.stdout, /\/scratch\/cadet\s+18G\s+480G\s+500G.*\s+1800000\s+2000000/)

    // 1. Misconfigured multi-rank batch job: 4 ranks on --gres=gpu:1 + /home checkpoint dir -> collision + /home EDQUOT
    await session.writeFile(
      '/home/cadet/bad_multi.sbatch',
      `#!/bin/bash
#SBATCH --job-name=bad-ddp
#SBATCH --partition=gpu-a30
#SBATCH --nodes=1
#SBATCH --ntasks=4
#SBATCH --cpus-per-task=4
#SBATCH --gres=gpu:1
#SBATCH --output=/home/cadet/bad-%j.out

module load cuda/12.8
srun gpu_train --steps 250 --ckpt-dir /home/cadet/bad_ckpts
`,
    )
    await session.run('sbatch /home/cadet/bad_multi.sbatch')
    await session.flushJobs()

    const badJob = session.jobs.at(-1)!
    assert.equal(badJob.state, 'F')
    assert.equal(badJob.ntasks, 4)
    assert.equal(badJob.gpusPerNode, 1)
    const badLog = (await session.readFile(badJob.stdoutPath)) ?? ''
    assert.match(badLog, /\[WARN: shares GPU-gpu01-00 with rank 0\]/)
    assert.match(badLog, /Disk quota exceeded[\s\S]*50000 inode hard limit/)

    // quota -s reflects live /home inode exhaustion until partial shards are removed
    const quotaExceeded = await session.run('quota -s')
    assert.match(quotaExceeded.stdout, /50000\*\s+49500\s+50000\s+EXCEEDED.*\[QUOTA EXCEEDED\]/)

    await session.run('rm -rf /home/cadet/bad_ckpts /home/cadet/bad-*.out')
    const quotaCleaned = await session.run('quota -s')
    assert.doesNotMatch(quotaCleaned.stdout, /QUOTA EXCEEDED/)

    // 2. Fixing /scratch alone while keeping 4 ranks without --gpus-per-task=1 still fails on 4-rank GPU 0 collision
    await session.run('mkdir -p /scratch/cadet/ddp')
    const collisionSrun = await session.run(
      'module load cuda/12.8 && srun -p gpu-a30 --ntasks=4 --gpus-per-node=4 gpu_train --steps 10 --ckpt-dir /scratch/cadet/ddp/c1',
    )
    assert.equal(collisionSrun.exitCode, 4)
    assert.match(collisionSrun.stderr, /GPU placement collision — 4 ranks stacked onto 1 physical GPU/)

    // 3. Clean 1-rank-per-GPU binding (--ntasks=4 --gpus-per-task=1) + /scratch checkpoints + compact /home summary
    await session.writeFile(
      '/home/cadet/good_multi.sbatch',
      `#!/bin/bash
#SBATCH --job-name=good-ddp
#SBATCH --partition=gpu-a30
#SBATCH --nodes=1
#SBATCH --ntasks=4
#SBATCH --cpus-per-task=4
#SBATCH --gpus-per-task=1
#SBATCH --output=/scratch/cadet/ddp/good-%j.out

module load cuda/12.8
srun gpu_train --steps 250 --ckpt-dir /scratch/cadet/ddp/ckpts --summary-out /home/cadet/ddp_summary.txt
`,
    )
    await session.run('sbatch /home/cadet/good_multi.sbatch')
    await session.flushJobs()

    const goodJob = session.jobs.at(-1)!
    assert.equal(goodJob.state, 'CD')
    assert.equal(goodJob.exitCode, 0)
    assert.equal(goodJob.ntasks, 4)
    assert.equal(goodJob.gpusPerNode, 4)
    assert.equal(goodJob.gpusPerTask, 1)

    const sacctOut = await session.run('sacct')
    assert.match(sacctOut.stdout, new RegExp(`${goodJob.id}\\s+good-ddp\\s+gpu-a30\\s+4\\s+4\\s+COMPLETED\\s+0:0`))

    const summary = (await session.readFile('/home/cadet/ddp_summary.txt')) ?? ''
    assert.match(summary, new RegExp(`job_id=${goodJob.id} host=gpu01`))
    assert.match(summary, /ranks=4 unique_gpus=4/)
    assert.match(summary, /gpu_uuids=GPU-gpu01-00,GPU-gpu01-01,GPU-gpu01-02,GPU-gpu01-03/)
    assert.match(summary, /shards_written=1000/)
    assert.match(summary, /\[PASS\]/)

    const shardCount = await session.run('ls /scratch/cadet/ddp/ckpts | wc -l')
    assert.equal(shardCount.stdout.trim(), '1000')
  })
})

describe('Package dist-lib invariants', () => {
  it('ships self-contained ESM chunks without bare external imports or .ts specifier leaks in .d.ts', () => {
    const distLibDir = fileURLToPath(new URL('../dist-lib', import.meta.url))
    if (!existsSync(distLibDir)) return

    const walk = (dir: string): string[] =>
      readdirSync(dir).flatMap(name => {
        const full = join(dir, name)
        return statSync(full).isDirectory() ? walk(full) : [full]
      })

    const files = walk(distLibDir)
    // Walk only the reachable public .d.ts graph from the 4 exported entrypoints
    const entryDts = [
      join(distLibDir, 'types/index.d.ts'),
      join(distLibDir, 'types/missions/index.d.ts'),
      join(distLibDir, 'types/ui/index.d.ts'),
      join(distLibDir, 'types/kernels/index.d.ts'),
    ]
    const visitedDts = new Set<string>()
    const checkDtsGraph = (dtsPath: string) => {
      if (visitedDts.has(dtsPath)) return
      visitedDts.add(dtsPath)
      const content = readFileSync(dtsPath, 'utf8')
      assert.doesNotMatch(content, /from\s+['"][^'"]+\.ts['"]/, `.ts extension leaked in ${dtsPath}`)
      assert.doesNotMatch(content, /just-bash/, `internal dependency type leaked in ${dtsPath}`)
      for (const m of content.matchAll(/from\s+['"](\.\.?\/[^'"]+)\.js['"]/g)) {
        const nextDts = join(dtsPath, '..', `${m[1]}.d.ts`)
        checkDtsGraph(nextDts)
      }
    }
    for (const entry of entryDts) checkDtsGraph(entry)
    assert.ok(visitedDts.size >= 5)

    const jsFiles = files.filter(f => f.endsWith('.js'))
    for (const jsFile of jsFiles) {
      const content = readFileSync(jsFile, 'utf8')
      const specifiers = [
        ...content.matchAll(/(?:^|[;\n])\s*(?:import|export)\s+(?:[\w*{}\s,$]+from\s+)?['"]([^'"]+)['"]/g),
      ].map(m => m[1]!)
      for (const spec of specifiers) {
        assert.ok(spec.startsWith('./') || spec.startsWith('../'), `undeclared bare import "${spec}" in ${jsFile}`)
      }
    }

    // Entrypoints index.js and ui.js stay lightweight (< 50 KB) with bash-runtime split out
    assert.ok(statSync(join(distLibDir, 'index.js')).size < 50_000)
    assert.ok(statSync(join(distLibDir, 'ui.js')).size < 50_000)

    const uiIndexDts = readFileSync(join(distLibDir, 'types/ui/index.d.ts'), 'utf8')
    assert.match(uiIndexDts, /\bmountTerminalEditor\b/)
    assert.match(uiIndexDts, /\bmountSandbox\b/)
    const workbenchDts = readFileSync(join(distLibDir, 'types/ui/workbench.d.ts'), 'utf8')
    assert.match(workbenchDts, /\bshowScriptEditor\?:\s*boolean/)
  })
})
