import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { selectTier, useStore } from '../../lib/store'

const STATUS = ['Initialising void', 'Compiling shaders', 'Calibrating light', 'Bending reality']
const MIN_DURATION = 1900
const MAX_DURATION = 14000

/**
 * Boot sequence. Progress reflects real milestones — fonts, the lazily-loaded 3D chunk and
 * the first rendered frames after shader compilation — then the void splits open.
 */
export default function Preloader() {
  const fontsReadyInit = typeof document !== 'undefined' && document.fonts?.status === 'loaded'
  const [fontsReady, setFontsReady] = useState(fontsReadyInit)
  const [gone, setGone] = useState(false)
  const sceneLoaded = useStore((s) => s.sceneLoaded)
  const sceneReady = useStore((s) => s.sceneReady)
  const tier = useStore(selectTier)
  const reduced = useStore((s) => s.reducedMotion)

  const root = useRef(null)
  const counter = useRef(null)
  const bar = useRef(null)
  const status = useRef(null)
  const target = useRef(0.08)
  const exiting = useRef(false)

  const noScene = tier === 'none'
  target.current =
    0.1 + (fontsReady ? 0.2 : 0) + (noScene || sceneLoaded ? 0.3 : 0) + (noScene || sceneReady ? 0.4 : 0)

  useEffect(() => {
    let alive = true
    document.fonts?.ready?.then(() => alive && setFontsReady(true))
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    const start = performance.now()
    let shown = 0
    let raf = 0
    let statusIndex = -1

    const exit = () => {
      if (exiting.current) return
      exiting.current = true
      const done = () => {
        useStore.getState().setIntroDone()
        setGone(true)
      }
      if (reduced) {
        gsap.to(root.current, { autoAlpha: 0, duration: 0.5, onComplete: done })
        return
      }
      const q = gsap.utils.selector(root.current)
      gsap
        .timeline({ onComplete: done })
        .to(q('.pl-meta'), { autoAlpha: 0, y: -10, duration: 0.4, ease: 'power2.in', stagger: 0.04 })
        .to(q('.pl-char'), { yPercent: -110, duration: 0.7, ease: 'expo.in', stagger: 0.035 }, '<0.1')
        .to(q('.pl-line'), { scaleX: 0, duration: 0.5, ease: 'expo.in' }, '<')
        .addLabel('split')
        // hand the stage to the hero a beat before the void finishes opening
        .call(() => useStore.getState().setIntroDone(), null, 'split+=0.25')
        .to(q('.pl-top'), { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, 'split')
        .to(q('.pl-bottom'), { yPercent: 100, duration: 1.1, ease: 'expo.inOut' }, 'split')
    }

    const loop = () => {
      const elapsed = performance.now() - start
      const timeCap = Math.min(1, elapsed / MIN_DURATION)
      const goal = elapsed > MAX_DURATION ? 1 : Math.min(target.current, 0.12 + timeCap * 0.88)
      shown += (goal - shown) * 0.07
      if (goal - shown < 0.002) shown = goal
      if (counter.current) counter.current.textContent = String(Math.floor(shown * 100)).padStart(3, '0')
      if (bar.current) bar.current.style.transform = `scaleX(${shown})`
      const si = Math.min(STATUS.length - 1, Math.floor(shown * STATUS.length))
      if (si !== statusIndex && status.current) {
        statusIndex = si
        status.current.textContent = STATUS[si]
      }
      if (shown >= 0.999 && elapsed >= MIN_DURATION) {
        exit()
        return
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [reduced])

  if (gone) return null

  return (
    <div ref={root} className="fixed inset-0 z-[200] select-none" role="status" aria-live="polite" aria-label="Loading GENESIS">
      <div className="pl-top absolute inset-x-0 top-0 h-1/2 bg-[#030305]" />
      <div className="pl-bottom absolute inset-x-0 bottom-0 h-1/2 bg-[#030305]" />

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="flex overflow-hidden pb-1">
          {'GENESIS'.split('').map((c, i) => (
            <span key={i} className="pl-char display inline-block text-[clamp(2.6rem,9vw,7.5rem)] tracking-[0.02em] text-white">
              {c}
            </span>
          ))}
        </div>
        <div className="pl-meta mt-6 flex items-center gap-4">
          <span className="eyebrow">Beyond the Boundaries of Reality</span>
        </div>
      </div>

      <div className="pl-meta absolute bottom-10 left-6 right-6 flex items-end justify-between md:left-10 md:right-10">
        <span ref={status} className="eyebrow">
          {STATUS[0]}
        </span>
        <span className="font-mono text-[clamp(2rem,5vw,3.5rem)] font-light leading-none tracking-tight text-white/90">
          <span ref={counter}>000</span>
          <span className="text-white/35">%</span>
        </span>
      </div>
      <div className="absolute bottom-6 left-6 right-6 h-px bg-white/10 md:left-10 md:right-10">
        <div
          ref={bar}
          className="pl-line h-full origin-left bg-[linear-gradient(90deg,#3d6bff,#a855f7,#5ee7ff)]"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>
    </div>
  )
}
