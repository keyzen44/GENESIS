import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { AnimatePresence, motion } from 'framer-motion'
import { STAGES } from '../../lib/site'
import { scrollToSectionProgress } from '../../lib/navigation'
import { clamp } from '../../lib/math'

gsap.registerPlugin(ScrollTrigger)

const ease = [0.16, 1, 0.3, 1]

/**
 * Pinned (CSS sticky) 5-stage sequence. The 3D director reads the same scroll progress, so
 * the copy, the progress rail and the camera choreography stay frame-perfectly in sync.
 */
export default function Experience() {
  const root = useRef(null)
  const ticks = useRef([])
  const [stage, setStage] = useState(0)

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          const p = self.progress
          const index = clamp(Math.floor(p * 5), 0, 4)
          setStage((prev) => (prev === index ? prev : index))
          ticks.current.forEach((el, i) => {
            if (el) el.style.transform = `scaleX(${clamp(p * 5 - i)})`
          })
        },
      })

      // Section intro / outro fades so the copy never collides with neighbours.
      gsap.fromTo(
        '.exp-ui',
        { autoAlpha: 0 },
        { autoAlpha: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 60%', end: 'top top', scrub: true } },
      )
      gsap.to('.exp-ui', {
        autoAlpha: 0,
        ease: 'none',
        immediateRender: false,
        scrollTrigger: { trigger: root.current, start: 'bottom 135%', end: 'bottom bottom', scrub: true },
      })
    },
    { scope: root },
  )

  const current = STAGES[stage]

  return (
    <section id="experience" ref={root} className="relative h-[520vh]" aria-label="The experience">
      <div className="sticky top-0 h-svh w-full touch-pan-y select-none overflow-hidden">
        <div className="exp-ui absolute inset-0">
          {/* header */}
          <div className="absolute left-6 top-24 md:left-[5.5vw] md:top-28">
            <div className="eyebrow">(01) — The Experience</div>
            <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">Five stages of reality</div>
          </div>

          {/* stage copy */}
          <div className="absolute bottom-[11svh] left-6 right-6 md:bottom-[10svh] md:left-[5.5vw] md:right-auto md:max-w-[min(74vw,1120px)]">
            <AnimatePresence mode="wait">
              <motion.div key={current.id} className="relative">
                <div className="mb-3 flex items-center gap-4 md:mb-5">
                  <span className="overflow-hidden">
                    <motion.span
                      className="block font-mono text-[11px] tracking-[0.22em] text-cyan"
                      initial={{ y: '110%' }}
                      animate={{ y: '0%', transition: { duration: 0.8, ease } }}
                      exit={{ y: '-110%', transition: { duration: 0.35, ease: [0.7, 0, 0.84, 0] } }}
                    >
                      STAGE 0{stage + 1} / 05
                    </motion.span>
                  </span>
                </div>
                <h2 className="display overflow-hidden pb-[0.06em] text-[clamp(1.85rem,6.1vw,7.4rem)] text-white [text-shadow:0_0_40px_rgba(3,3,5,0.55)]">
                  <motion.span
                    className="block"
                    initial={{ y: '105%', rotate: 2 }}
                    animate={{ y: '0%', rotate: 0, transition: { duration: 1, ease } }}
                    exit={{ y: '-105%', transition: { duration: 0.4, ease: [0.7, 0, 0.84, 0] } }}
                  >
                    {current.title}
                  </motion.span>
                </h2>
                <motion.p
                  className="mt-4 max-w-[34ch] text-[15px] leading-relaxed text-white/70 md:mt-6 md:text-[18px]"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.9, ease, delay: 0.12 } }}
                  exit={{ opacity: 0, y: -10, transition: { duration: 0.3 } }}
                >
                  {current.line}
                </motion.p>
                <motion.p
                  className="mt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-white/35"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: 0.9, delay: 0.25 } }}
                  exit={{ opacity: 0, transition: { duration: 0.2 } }}
                >
                  {current.meta}
                </motion.p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* chapter timeline */}
          <nav
            aria-label="Experience stages"
            className="absolute left-6 right-6 top-[9.4rem] grid grid-cols-5 gap-2 md:left-auto md:right-[5.5vw] md:top-28 md:w-[min(42vw,560px)] md:gap-3"
          >
            {STAGES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => scrollToSectionProgress('experience', (i + 0.55) / 5)}
                className="group flex flex-col gap-2.5 text-left"
                aria-current={i === stage ? 'step' : undefined}
                aria-label={`Stage ${i + 1}: ${s.title}`}
              >
                <span
                  className={`truncate font-mono text-[9.5px] uppercase tracking-[0.18em] transition-colors duration-500 ${
                    i === stage ? 'text-white' : 'text-white/35 group-hover:text-white/75'
                  }`}
                >
                  0{i + 1}
                  <span className="hidden lg:inline"> {s.title}</span>
                </span>
                <span className="stage-tick">
                  <i ref={(el) => (ticks.current[i] = el)} style={{ transform: 'scaleX(0)' }} />
                </span>
              </button>
            ))}
          </nav>

        </div>
      </div>
    </section>
  )
}
