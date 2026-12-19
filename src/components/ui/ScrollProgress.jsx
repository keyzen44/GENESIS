import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { motion } from 'framer-motion'
import { scroll } from '../../lib/scrollState'
import { useStore } from '../../lib/store'
import { SECTIONS } from '../../lib/site'
import { navigateTo } from '../../lib/navigation'

/** Hairline progress bar across the top of the viewport + a section rail on the right. */
export default function ScrollProgress() {
  const bar = useRef(null)
  const counter = useRef(null)
  const active = useStore((s) => s.activeSection)
  const introDone = useStore((s) => s.introDone)

  useEffect(() => {
    let last = -1
    const tick = () => {
      const p = scroll.progress || 0
      if (Math.abs(p - last) < 0.0002) return
      last = p
      if (bar.current) bar.current.style.transform = `scaleX(${p})`
      if (counter.current) counter.current.textContent = String(Math.round(p * 100)).padStart(3, '0')
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[120] h-[2px]" aria-hidden="true">
        <div
          ref={bar}
          className="h-full origin-left bg-[linear-gradient(90deg,#3d6bff,#a855f7_55%,#5ee7ff)] shadow-[0_0_12px_rgba(94,231,255,0.6)]"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      <motion.nav
        aria-label="Sections"
        className="fixed right-5 top-1/2 z-[90] hidden -translate-y-1/2 flex-col items-end gap-3.5 lg:flex"
        initial={{ opacity: 0, x: 12 }}
        animate={introDone ? { opacity: 1, x: 0 } : { opacity: 0, x: 12 }}
        transition={{ duration: 1.2, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        {SECTIONS.map((section, i) => {
          const isActive = section.id === active
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => navigateTo(section.id)}
              className="group flex items-center gap-3 py-0.5"
              aria-label={`Go to ${section.label}`}
              aria-current={isActive ? 'true' : undefined}
            >
              <span
                className={`font-mono text-[9.5px] uppercase tracking-[0.22em] opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 ${
                  isActive ? 'translate-x-1 text-white/85' : 'translate-x-2 text-white/45'
                }`}
              >
                {String(i).padStart(2, '0')} {section.label}
              </span>
              <span
                className={`block h-px transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isActive ? 'w-9 bg-white' : 'w-4 bg-white/30 group-hover:w-6 group-hover:bg-white/70'
                }`}
              />
            </button>
          )
        })}
        <span className="mt-3 font-mono text-[10px] tracking-[0.2em] text-white/45">
          <span ref={counter}>000</span>%
        </span>
      </motion.nav>
    </>
  )
}
