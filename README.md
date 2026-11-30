# `@malsuryc/sandbox`

Zero-backend HPC cluster & micro-kernel sandbox (**Engine A**: `just-bash` + **Slurm** (`-n`/`--ntasks`, `--gpus-per-task`) + **Spack** (`spack find -p`/`info`/`spec`) + **Lmod** (`module show`/`load`) + `/home` & `/scratch` (`df -h`, `quota -s`, `gpu_train`) + `srun --pty` + `vim`/`nano` + **`numactl` / `perf stat` / `stream` / `stencil` / `gemm_bench`** & live **Roofline SVG** inspector; **Engine B**: freestanding `wasm32+simd128` Worker + WebGPU `WGSL` Compute Kernel Arena) designed for static sites and zero-config embedding into `hkust-asc/hub`.

## Package Entrypoints

| Import specifier | Purpose | DOM / CSS? |
| --- | --- | --- |
| `@malsuryc/sandbox` | Headless core: `SandboxSession`, `CompatShell`, `hpc4Profile`, and TypeScript contracts (`ClusterProfile`, `MissionSpec`, `Panel`, etc.) | None (runs in Node & browser) |
| `@malsuryc/sandbox/ui` | Embeddable UI widgets: `mountSandbox(el, options)` (2-pane Terminal + Live Inspector with in-terminal `vim`/`nano` modal buffers; optional `showScriptEditor: true` 3-pane mode) and `mountTerminalEditor` | Browser DOM only |
| `@malsuryc/sandbox/ui/styles.css` | Strictly `.sb-root`-scoped stylesheet (zero `:root`/`body`/global leaks; customizable via `--sb-*` CSS variables; zero bundled fonts) | Scoped CSS |
| `@malsuryc/sandbox/missions` | Reference missions (`firstGpuSweepMission`, `gemmRooflineSweepMission`) | None |
| `@malsuryc/sandbox/kernels` | Compute Kernel Arena (**Engine B**): freestanding `wasm32+simd128` Worker + WebGPU `WGSL` runner (`naive`, `var<workgroup>`, `4×4` register-coarsened), live `Tile B` explorer, SVG Roofline, and `climbTheRooflineMission` | Headless session + `.sb-root` Arena UI |

---

## Embedding in Another Repo (e.g. `hkust-asc/hub`)

### 1. Install (local path or GitHub repo)

```sh
# Local sibling checkout during development:
npm install file:../sandbox

# Or directly from GitHub:
npm install github:malsuryc/sandbox
```

`prepare` builds `dist-lib/` automatically with `node:zlib` pre-shimmed — **no `vite.config.ts` aliases or `tsconfig.json` changes are required in the host repo**.

### 2. Option A — Mount the Free Playground or a Guided Mission UI (lazy-loaded)

```ts
import '@malsuryc/sandbox/ui/styles.css'
import { mountSandbox } from '@malsuryc/sandbox/ui'

// Free Play mode (2-pane Terminal + Live Cluster Inspector; /home/cadet saved in localStorage):
const handle = await mountSandbox(container, {
  chrome: 'embedded', // omits standalone topbar so it fits inside Hub's layout
  storageKeyPrefix: 'hub-sandbox',
})

// Or Guided Practice mode (2-pane Terminal + Inspector + live checkpoints; edit scripts via vim/nano):
const missionHandle = await mountSandbox(container, {
  chrome: 'embedded',
  mission: myCustomMission,
  onComplete(evaluation) {
    console.log('Completed!', evaluation.summary)
  },
})
```

### 3. Option B — Author a Custom `MissionSpec` in the Host Repo

```ts
import type { MissionSpec } from '@malsuryc/sandbox'

export const logDetectiveMission: MissionSpec = {
  id: 'log-detective',
  eyebrow: 'Week 01 · Stage 1',
  title: 'Verify the Speedup Claim',
  summary: 'Inspect cache hierarchy with lscpu and audit three benchmark run logs.',
  objective: 'Copy only the numerically verified log to ~/bench/submission.log.',
  initialCwd: '/home/cadet/bench',
  editableFile: {
    path: '/home/cadet/bench/notes.sh',
    label: '~/bench/notes.sh',
    initialContent: '#!/bin/bash\n# Optional scratch script\nlscpu\n',
  },
  seedFiles: {
    '/home/cadet/bench/ijk_baseline.log': 'time_s: 0.028\nmax_rel_error: 9.4e-16 [PASS]\n',
    '/home/cadet/bench/ikj_reordered.log': 'time_s: 0.0041\nmax_rel_error: 1.1e-15 [PASS]\n',
    '/home/cadet/bench/fast_unverified.log': 'time_s: 0.0039\nmax_rel_error: 4.2e-01 [FAIL]\n',
  },
  starterCommands: ['lscpu', 'ls -l', 'grep max_rel_error *.log'],
  hints: ['Compare `max_rel_error` across all three `.log` files with `grep`.'],
  checkpoints: [
    { id: 'hw', label: 'Inspect cache topology', detail: 'Run `lscpu` to check L1d/L2/L3 sizes.' },
    { id: 'submit', label: 'Stage verified log', detail: 'Copy `ikj_reordered.log` to `submission.log`.' },
  ],
  async evaluate(state) {
    const sawHw = state.commands.some(c => c.exitCode === 0 && /\blscpu\b/.test(c.command))
    const sub = await state.readFile('/home/cadet/bench/submission.log')
    const okSub = Boolean(sub?.includes('1.1e-15 [PASS]'))
    const checkpoints = [
      { ...this.checkpoints[0]!, passed: sawHw },
      { ...this.checkpoints[1]!, passed: okSub },
    ]
    return {
      completed: sawHw && okSub,
      checkpoints,
      summary: sawHw && okSub ? 'Verified log staged!' : 'Keep investigating.',
    }
  },
}
```

### Persistence, Styling & Bundling Notes for Host Apps

- **Reload persistence (`storageKeyPrefix`)**:
  - **Persisted in `localStorage`**: the active mission's `editableFile` draft (`<prefix>:draft:<missionId>`) or Free Play `/home/cadet` text files (`<prefix>:playground-files`).
  - **Ephemeral per reload**: Slurm `jobs` (`sbatch`, `srun`, `srun --pty`), `commands` / `commandHistory`, loaded Lmod modules, and `/scratch/cadet`. Host apps should record completed mission IDs in their own progress store inside `onComplete(evaluation)`.
- **Bounded scrolling & container queries**:
  - `.sb-shell` uses `@container sandbox` queries and bounds pane heights via `--sb-workbench-height` (default `clamp(480px, 68dvh, 720px)` in mission mode, `clamp(500px, 76dvh, 780px)` in playground mode), so long `cat` / `seq` outputs scroll strictly inside the terminal without stretching the host webpage.
- **Theming**:
  - Pass `theme: 'dark'` to `mountSandbox(el, { chrome: 'embedded', theme: 'dark' })` or override `--sb-surface`, `--sb-ink`, `--sb-line`, `--sb-blue`, `--sb-font-sans`, `--sb-font-mono`, and `--sb-workbench-height` on `.sb-root` (does not attach `:root[data-theme="dark"]` selectors, avoiding double-inversion in CSS-filtered hosts).
- **Async runtime chunk**:
  - `index.js` and `ui.js` are lightweight (`< 30 kB`) and dynamically load `bash-runtime.js` (`~375 kB` gzipped, fully self-contained with zero external runtime dependencies). If your Vite build checks pre-gzip chunk limits below `1.3 MB`, set `build.chunkSizeWarningLimit: 1400`.

### 4. Option C — Headless `SandboxSession` or Legacy `CompatShell`

```ts
import { SandboxSession, CompatShell } from '@malsuryc/sandbox'

const session = new SandboxSession({ interactiveEditors: false })
await session.run('srun --partition=gpu-a30 --gpus-per-node=1 --pty /bin/bash')
console.log(session.prompt) // "cadet@gpu01:~$ "
const smi = await session.run('nvidia-smi -L')
await session.run('exit')   // returns to "cadet@login01:~$ "

// Or drop-in CompatShell matching hkust-asc/hub's legacy Shell shape:
const shell = new CompatShell()
const { stdout, stderr, code } = await shell.run('seq 1 5 | awk "{s+=\$1} END {print s}"')
```

### 5. Option D — Mount the Compute Kernel Arena (`@malsuryc/sandbox/kernels`)

```ts
import {
  climbTheRooflineMission,
  mountKernelArena,
} from '@malsuryc/sandbox/kernels'

const arena = await mountKernelArena(container, {
  chrome: 'embedded',
  mission: climbTheRooflineMission, // omit for Free Kernel Arena mode
  storageKeyPrefix: 'hub-kernels',
  onComplete(evaluation) {
    console.log('Completed Roofline lab!', evaluation.summary)
  },
})
```

---

## Standalone Development

```sh
npm install
npm run dev      # standalone demo (#practice, #gemm-sweep, #playground, and #kernels)
npm run check    # unit tests + dist-lib package build + standalone Vite build
```
