import { lazy, Suspense, useEffect, useRef } from 'react'
import { MotionConfig } from 'framer-motion'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { selectTier, useStore } from './lib/store'
import { initSmoothScroll, lockScroll } from './lib/smoothScroll'
import { useMousePosition } from './hooks/useMousePosition'
import { useScrollProgress } from './hooks/useScrollProgress'
import Navbar from './components/Navbar/Navbar'
import Hero from './components/Hero/Hero'
import Experience from './components/Experience/Experience'
import About from './components/About/About'
import Projects from './components/Projects/Projects'
import ParticleTransition from './components/ParticleTransition/ParticleTransition'
import FinalCTA from './components/FinalCTA/FinalCTA'
import ProjectOverlay from './components/Projects/ProjectOverlay'
import ContactModal from './components/ui/ContactModal'
import Cursor from './components/ui/Cursor'
import ScrollProgress from './components/ui/ScrollProgress'
import PageCurtain from './components/ui/PageCurtain'
import Preloader from './components/ui/Preloader'
import StaticFallback from './components/ui/StaticFallback'

// The whole WebGL stack (three, R3F, drei, postprocessing) is code-split and streamed in
// while the preloader runs.
const MainScene = lazy(() =>
  import('./scenes/MainScene').then((module) => {
    useStore.getState().setSceneLoaded()
    return module
  }),
)

export default function App() {
  const root = useRef(null)
  const tier = useStore(selectTier)
  const reducedMotion = useStore((s) => s.reducedMotion)
  const locked = useStore((s) => !s.introDone || s.menuOpen || s.contactOpen || !!s.activeProject)

  useMousePosition()
  useScrollProgress()

  // Smooth scrolling (Lenis ⇄ GSAP ticker), native when the visitor prefers reduced motion.
  useEffect(() => {
    const cleanup = initSmoothScroll(!reducedMotion)
    ScrollTrigger.refresh()
    return cleanup
  }, [reducedMotion])

  useEffect(() => {
    lockScroll(locked)
  }, [locked])

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reducedMotion)
  }, [reducedMotion])

  // Follow OS-level motion preference changes live.
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => useStore.getState().setReducedMotion(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'never'}>
      <div ref={root} className="relative min-h-svh">
        {tier === 'none' ? (
          <StaticFallback />
        ) : (
          <Suspense fallback={null}>
            <MainScene eventSource={root} />
          </Suspense>
        )}

        <Navbar />
        <ScrollProgress />

        <main className="relative z-10">
          <Hero />
          <Experience />
          <About />
          <Projects />
          <ParticleTransition />
          <FinalCTA />
        </main>

        <ProjectOverlay />
        <ContactModal />
        <PageCurtain />
        <Preloader />
        <Cursor />
        <div className="grain" aria-hidden="true" />
      </div>
    </MotionConfig>
  )
}
