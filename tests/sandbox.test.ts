import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, it } from 'node:test'
import { CompatShell, SandboxSession } from '../src/index.ts'
import { firstGpuSweepMission, STARTER_JOB_SCRIPT } from '../src/missions/index.ts'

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
    // Walk only the reachable public .d.ts graph from the 3 exported entrypoints
    const entryDts = [
      join(distLibDir, 'types/index.d.ts'),
      join(distLibDir, 'types/missions/index.d.ts'),
      join(distLibDir, 'types/ui/index.d.ts'),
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
  })
})
