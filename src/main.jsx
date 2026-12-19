import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/syne'
import '@fontsource-variable/inter-tight'
import '@fontsource-variable/jetbrains-mono'
import 'lenis/dist/lenis.css'
import './styles/global.css'
import App from './App'
import { scroll } from './lib/scrollState'
import { useStore } from './lib/store'

// Dev-only handle used by automated visual checks (snap the 3D scene to its scroll targets).
if (import.meta.env.DEV) window.__genesis = { scroll, useStore }

if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
window.scrollTo(0, 0)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
