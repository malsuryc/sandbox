import '@fontsource/ibm-plex-sans/400.css'
import '@fontsource/ibm-plex-sans/500.css'
import '@fontsource/ibm-plex-sans/600.css'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'
import '@fontsource/ibm-plex-mono/600.css'
import './ui/workbench.css'
import { mountSandbox } from './ui/workbench.ts'

const app = document.querySelector<HTMLElement>('#app')
if (!app) throw new Error('Missing #app container')

void mountSandbox(app)
