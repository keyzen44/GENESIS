import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useStore } from '../../lib/store'
import { navigateTo } from '../../lib/navigation'
import { interaction, pointer } from '../../lib/scrollState'
import { SITE } from '../../lib/site'
import MagneticButton, { ArrowIcon } from '../ui/MagneticButton'
import { SplitChars } from '../ui/SplitText'

/** Live telemetry readout — cursor coordinates and frame rate, written straight to the DOM. */
function Telemetry() {
  const xRef = useRef(null)
  const yRef = useRef(null)
  const fpsRef = useRef(null)
  useEffect(() => {
    let frames = 0
    let last = performance.now()
    let raf = 0
    const loop = (now) => {
      frames += 1
      if (now - last > 500) {
        if (fpsRef.current) fpsRef.current.textContent = String(Math.round((frames * 1000) / (now - last))).padStart(2, '0')
        frames = 0
        last = now
      }
      if (xRef.current) xRef.current.textContent = (pointer.x >= 0 ? '+' : '−') + Math.abs(pointer.x).toFixed(3)
      if (yRef.current) yRef.current.textContent = (pointer.y >= 0 ? '+' : '−') + Math.abs(pointer.y).toFixed(3)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])
  return (
    <div className="font-mono text-[10px] leading-[1.9] tracking-[0.18em] text-white/40">
      <div>
        X <span ref={xRef} className="text-white/70">+0.000</span>
      </div>
      <div>
        Y <span ref={yRef} className="text-white/70">+0.000</span>
      </div>
      <div>
        FPS <span ref={fpsRef} className="text-white/70">60</span>
      </div>
    </div>
  )
}

export default function Hero() {
  const root = useRef(null)
  const introDone = useStore((s) => s.introDone)
  const reduced = useStore((s) => s.reducedMotion)

  // Hidden until the preloader hands over.
  useGSAP(
    () => {
      gsap.set('.hero-char', { yPercent: 115 })
      gsap.set('.hero-fade', { autoAlpha: 0, y: 24 })
      gsap.set('.hero-line', { scaleX: 0 })
    },
    { scope: root },
  )

  // Intro choreography.
  useGSAP(
    () => {
      if (!introDone) return
      if (reduced) {
        gsap.set('.hero-char', { yPercent: 0 })
        gsap.to('.hero-fade', { autoAlpha: 1, y: 0, duration: 0.6 })
        gsap.set('.hero-line', { scaleX: 1 })
        return
      }
      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .to('.hero-char', { yPercent: 0, duration: 1.5, stagger: { each: 0.032 } }, 0.05)
        .to('.hero-line', { scaleX: 1, duration: 1.4 }, 0.3)
        .to('.hero-fade', { autoAlpha: 1, y: 0, duration: 1.3, stagger: 0.08 }, 0.55)
    },
    { scope: root, dependencies: [introDone, reduced] },
  )

  // Scroll-out: the copy lifts away with parallax as the camera starts its approach.
  useGSAP(
    () => {
      gsap.to('.hero-copy', {
        yPercent: -22,
        autoAlpha: 0,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: '75% top', scrub: true },
      })
      gsap.to('.hero-hud', {
        autoAlpha: 0,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: '35% top', scrub: true },
      })
    },
    { scope: root },
  )

  return (
    <section
      id="home"
      ref={root}
      className="relative h-svh min-h-[620px] w-full touch-pan-y select-none overflow-hidden"
      aria-label="Genesis — introduction"
    >
      {/* legibility gradient under the copy */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#030305]/85 via-[#030305]/30 to-transparent md:h-1/2" />

      <div className="hero-copy relative z-10 flex h-full flex-col justify-end px-6 pb-[11svh] md:px-[5.5vw] md:pb-[10svh]">
        <div className="hero-fade mb-6 flex items-center gap-3 md:mb-8">
          <span className="relative flex h-2 w-2">
            <span className="animate-pulse-dot absolute inset-0 rounded-full bg-cyan" />
            <span className="relative h-2 w-2 rounded-full bg-cyan" />
          </span>
          <span className="eyebrow text-white/70">{SITE.tagline}</span>
        </div>

        <h1 className="display text-[clamp(2.55rem,7.15vw,9.6rem)] text-white">
          <span className="block">
            <SplitChars text="Reality is" charClassName="hero-char inline-block" />
          </span>
          <span className="block">
            <SplitChars text="just the" charClassName="hero-char inline-block" />{' '}
            <SplitChars text="beginning." charClassName="hero-char inline-block" gradient />
          </span>
        </h1>

        <div className="hero-line mt-8 h-px w-full max-w-[1100px] origin-left bg-[linear-gradient(90deg,rgba(255,255,255,0.35),rgba(255,255,255,0.06)_70%,transparent)] md:mt-10" />

        <div className="mt-7 flex flex-col gap-7 md:mt-9 md:flex-row md:items-center md:justify-between md:gap-12">
          <p className="hero-fade max-w-[30ch] text-[15px] leading-relaxed text-white/65 md:max-w-[36ch] md:text-[17px]">
            An immersive exploration of design, technology, and imagination.
          </p>
          <div className="hero-fade flex flex-wrap items-center gap-3 md:gap-4">
            <MagneticButton variant="primary" size="md" onClick={() => navigateTo('experience')} icon={<ArrowIcon direction="down" />}>
              Enter Experience
            </MagneticButton>
            <MagneticButton variant="ghost" size="md" onClick={() => navigateTo('about')}>
              Explore More
            </MagneticButton>
          </div>
        </div>
      </div>

      {/* HUD */}
      <div className="hero-hud pointer-events-none absolute inset-0 z-10">
        <div className="hero-fade absolute left-6 top-24 hidden md:left-[5.5vw] md:top-28 md:block">
          <div className="eyebrow mb-3 text-white/35">N° 001 — Real-time</div>
          <Telemetry />
        </div>

        <div className="hero-fade absolute right-6 top-24 hidden text-right md:right-[5.5vw] md:top-28 md:block">
          <div className="eyebrow text-white/35">Object</div>
          <div className="mt-2 font-mono text-[10px] tracking-[0.18em] text-white/70">LIQUID CHROME / ∞ STATES</div>
        </div>

        <div className="hero-fade absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex">
          <span className="eyebrow text-[9.5px] text-white/40">Scroll</span>
          <span className="relative block h-10 w-px overflow-hidden bg-white/10">
            <span className="animate-scroll-line absolute inset-0 bg-white/80" />
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            interaction.morphRequests += 1
          }}
          className="hero-fade pointer-events-auto absolute bottom-7 right-6 hidden items-center gap-3 rounded-full border border-white/10 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-white/55 transition-colors duration-500 hover:border-white/30 hover:text-white md:right-[5.5vw] md:flex"
          aria-label="Morph the sculpture"
        >
          <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
            <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2.5" />
            <circle cx="10" cy="10" r="2.5" fill="currentColor" />
          </svg>
          Drag · Click to morph
        </button>
      </div>
    </section>
  )
}
