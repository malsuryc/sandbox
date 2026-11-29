import '@fontsource/ibm-plex-sans/400.css'
import '@fontsource/ibm-plex-sans/500.css'
import '@fontsource/ibm-plex-sans/600.css'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'
import '@fontsource/ibm-plex-mono/600.css'
import './ui/workbench.css'
import './demo.css'
import {
  climbTheRooflineMission,
  mountKernelArena,
  type KernelArenaHandle,
} from './kernels/index.ts'
import { firstGpuSweepMission, gemmRooflineSweepMission } from './missions/index.ts'
import { mountSandbox, type SandboxWorkbenchHandle } from './ui/index.ts'

const app = document.querySelector<HTMLElement>('#app')
if (!app) throw new Error('Missing #app container')

app.innerHTML = `
  <nav class="demo-switcher" aria-label="Sandbox demo mode">
    <span><strong>@malsuryc/sandbox</strong> · Standalone Demo</span>
    <div class="demo-switcher-tabs">
      <a href="#practice" data-mode-link="practice">Guided Practice (first-gpu-sweep)</a>
      <a href="#gemm-sweep" data-mode-link="gemm-sweep">Cluster-to-Silicon (gemm_bench)</a>
      <a href="#playground" data-mode-link="playground">Free Cluster Playground</a>
      <a href="#kernels" data-mode-link="kernels">Compute Kernel Arena (Wasm SIMD128 + WebGPU)</a>
    </div>
  </nav>
  <div id="sandbox-mount"></div>
`

const mountEl = app.querySelector<HTMLElement>('#sandbox-mount')!
const links = [...app.querySelectorAll<HTMLAnchorElement>('[data-mode-link]')]
let currentHandle: SandboxWorkbenchHandle | KernelArenaHandle | null = null

async function renderRoute(): Promise<void> {
  const hash = window.location.hash
  const mode =
    hash === '#playground'
      ? 'playground'
      : hash === '#kernels'
        ? 'kernels'
        : hash === '#gemm-sweep'
          ? 'gemm-sweep'
          : 'practice'
  for (const link of links) {
    if (link.dataset.modeLink === mode) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }
  currentHandle?.dispose()
  if (mode === 'kernels') {
    currentHandle = await mountKernelArena(mountEl, {
      chrome: 'standalone',
      mission: climbTheRooflineMission,
    })
  } else {
    const mission =
      mode === 'practice'
        ? firstGpuSweepMission
        : mode === 'gemm-sweep'
          ? gemmRooflineSweepMission
          : undefined
    currentHandle = await mountSandbox(mountEl, {
      mission,
      chrome: 'standalone',
    })
  }
}

window.addEventListener('hashchange', () => {
  void renderRoute()
})

void renderRoute()
