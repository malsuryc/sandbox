import '@fontsource/ibm-plex-sans/400.css'
import '@fontsource/ibm-plex-sans/500.css'
import '@fontsource/ibm-plex-sans/600.css'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'
import '@fontsource/ibm-plex-mono/600.css'
import './ui/workbench.css'
import './demo.css'
import { firstGpuSweepMission } from './missions/index.ts'
import { mountSandbox, type SandboxWorkbenchHandle } from './ui/index.ts'

const app = document.querySelector<HTMLElement>('#app')
if (!app) throw new Error('Missing #app container')

app.innerHTML = `
  <nav class="demo-switcher" aria-label="Sandbox demo mode">
    <span><strong>@malsuryc/sandbox</strong> · Standalone Demo</span>
    <div class="demo-switcher-tabs">
      <a href="#practice" data-mode-link="practice">Guided Practice (first-gpu-sweep)</a>
      <a href="#playground" data-mode-link="playground">Free Cluster Playground</a>
    </div>
  </nav>
  <div id="sandbox-mount"></div>
`

const mountEl = app.querySelector<HTMLElement>('#sandbox-mount')!
const links = [...app.querySelectorAll<HTMLAnchorElement>('[data-mode-link]')]
let currentHandle: SandboxWorkbenchHandle | null = null

async function renderRoute(): Promise<void> {
  const mode = window.location.hash === '#playground' ? 'playground' : 'practice'
  for (const link of links) {
    if (link.dataset.modeLink === mode) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }
  currentHandle?.dispose()
  currentHandle = await mountSandbox(mountEl, {
    mission: mode === 'practice' ? firstGpuSweepMission : undefined,
    chrome: 'standalone',
  })
}

window.addEventListener('hashchange', () => {
  void renderRoute()
})

void renderRoute()
