import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { AnimatePresence, motion } from 'framer-motion'
import { TRANSITION_PHASES } from '../../lib/site'
import { QUALITY } from '../../lib/quality'
import { selectTier, useStore } from '../../lib/store'
import { clamp } from '../../lib/math'

gsap.registerPlugin(ScrollTrigger)

const ease = [0.16, 1, 0.3, 1]

/**
 * DOM layer of the immersive transition (the particles themselves live in the WebGL scene):
 * phase titles, live particle telemetry and a progress rail, pinned while the sculpture
 * deconstructs, flows through a strange attractor and reassembles.
 */
export default function ParticleTransition() {
  const root = useRef(null)
  const bar = useRef(null)
  const pct = useRef(null)
  const [phase, setPhase] = useState(0)
  const tier = useStore(selectTier)
  const count = tier === 'none' ? 0 : (QUALITY[tier] ?? QUALITY.low).particles
  const touch = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          const t = self.progress
          const next = t < 0.3 ? 0 : t < 0.62 ? 1 : 2
          setPhase((prev) => (prev === next ? prev : next))
          if (bar.current) bar.current.style.transform = `scaleX(${clamp(t)})`
          if (pct.current) pct.current.textContent = String(Math.round(t * 100)).padStart(3, '0')
        },
      })
      gsap.fromTo(
        '.pt-ui',
        { autoAlpha: 0 },
        { autoAlpha: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 55%', end: 'top top', scrub: true } },
      )
      gsap.to('.pt-ui', {
        autoAlpha: 0,
        ease: 'none',
        immediateRender: false,
        scrollTrigger: { trigger: root.current, start: 'bottom 140%', end: 'bottom 100%', scrub: true },
      })
    },
    { scope: root },
  )

  const current = TRANSITION_PHASES[phase]

  return (
    <section id="transition" ref={root} className="relative h-[430vh]" aria-label="Metamorphosis">
      <div className="sticky top-0 h-svh w-full touch-pan-y select-none overflow-hidden">
        <div className="pt-ui absolute inset-0">
          <div className="absolute left-6 top-24 md:left-[5.5vw] md:top-28">
            <div className="eyebrow">(04) — Metamorphosis</div>
            <div className="mt-2 hidden font-mono text-[10px] uppercase tracking-[0.2em] text-white/35 sm:block">
              {count.toLocaleString('en-US')} particles · GPU simulated
            </div>
          </div>

          <div className="absolute bottom-[12svh] left-6 right-6 md:bottom-[11svh] md:left-[5.5vw] md:right-auto md:max-w-[min(74vw,1120px)]">
            <AnimatePresence mode="wait">
              <motion.div key={current.id}>
                <div className="mb-4 overflow-hidden">
                  <motion.div
                    className="font-mono text-[11px] tracking-[0.22em] text-plasma"
                    initial={{ y: '110%' }}
                    animate={{ y: '0%', transition: { duration: 0.8, ease } }}
                    exit={{ y: '-110%', transition: { duration: 0.3 } }}
                  >
                    PHASE 0{phase + 1} / 03
                  </motion.div>
                </div>
                <h2 className="display overflow-hidden pb-[0.06em] text-[clamp(1.85rem,6.1vw,7.4rem)] text-white [text-shadow:0_0_40px_rgba(3,3,5,0.6)]">
                  <motion.span
                    className="block"
                    initial={{ y: '105%' }}
                    animate={{ y: '0%', transition: { duration: 1, ease } }}
                    exit={{ y: '-105%', transition: { duration: 0.4, ease: [0.7, 0, 0.84, 0] } }}
                  >
                    {current.title}
                  </motion.span>
                </h2>
                <motion.p
                  className="mt-4 max-w-[36ch] text-[15px] leading-relaxed text-white/65 md:text-[18px]"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.9, ease, delay: 0.1 } }}
                  exit={{ opacity: 0, transition: { duration: 0.25 } }}
                >
                  {current.line}
                </motion.p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="absolute right-6 top-24 flex flex-col items-end gap-3 md:right-[5.5vw] md:top-28">
            {TRANSITION_PHASES.map((p, i) => (
              <span
                key={p.id}
                className={`font-mono text-[10px] uppercase tracking-[0.2em] transition-colors duration-500 ${
                  i === phase ? 'text-white' : 'text-white/30'
                }`}
              >
                {p.title} 0{i + 1}
              </span>
            ))}
          </div>

          <div className="absolute bottom-7 left-6 right-6 flex items-center gap-5 md:left-auto md:right-[5.5vw] md:w-[300px]">
            <span className="font-mono text-[10px] tracking-[0.2em] text-white/45">
              <span ref={pct}>000</span>%
            </span>
            <span className="relative block h-px flex-1 overflow-hidden bg-white/10">
              <span
                ref={bar}
                className="absolute inset-0 origin-left bg-[linear-gradient(90deg,#3d6bff,#a855f7,#5ee7ff)]"
                style={{ transform: 'scaleX(0)' }}
              />
            </span>
          </div>

          <div className="absolute left-1/2 top-[18svh] hidden -translate-x-1/2 items-center gap-3 md:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan shadow-[0_0_10px_#5ee7ff]" />
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">
              {touch ? 'Touch the particles' : 'Move your cursor through the particles'}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
