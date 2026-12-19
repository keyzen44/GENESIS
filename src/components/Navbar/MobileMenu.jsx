import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useStore } from '../../lib/store'
import { NAV_LINKS, SITE } from '../../lib/site'
import { navigateTo } from '../../lib/navigation'

const ease = [0.76, 0, 0.24, 1]

/** Full-screen animated menu for small screens. */
export default function MobileMenu() {
  const open = useStore((s) => s.menuOpen)
  const setMenuOpen = useStore((s) => s.setMenuOpen)
  const setContactOpen = useStore((s) => s.setContactOpen)
  const active = useStore((s) => s.activeSection)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false)
    const onResize = () => window.innerWidth >= 768 && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [open, setMenuOpen])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="mobile-menu"
          data-ui
          className="fixed inset-0 z-[95] flex flex-col md:hidden"
          initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
          animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          exit={{ clipPath: 'inset(0% 0% 100% 0%)', transition: { duration: 0.7, ease, delay: 0.15 } }}
          transition={{ duration: 0.8, ease }}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <div className="absolute inset-0 bg-[#04040a]/95 backdrop-blur-xl" />
          <div className="absolute -right-1/3 top-1/4 h-[70vw] w-[70vw] rounded-full bg-[radial-gradient(circle,rgba(61,107,255,0.28),transparent_65%)] blur-2xl" />
          <div className="absolute -left-1/4 bottom-0 h-[60vw] w-[60vw] rounded-full bg-[radial-gradient(circle,rgba(168,85,247,0.22),transparent_65%)] blur-2xl" />

          <nav className="relative flex flex-1 flex-col justify-center px-6 pt-20" aria-label="Mobile">
            <ul className="flex flex-col gap-1">
              {NAV_LINKS.map((link, i) => (
                <li key={link.id} className="overflow-hidden">
                  <motion.button
                    type="button"
                    onClick={() => navigateTo(link.id)}
                    className="group flex w-full items-baseline gap-4 py-1.5 text-left"
                    initial={{ y: '110%' }}
                    animate={{ y: '0%', transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.25 + i * 0.06 } }}
                    exit={{ y: '-110%', transition: { duration: 0.5, ease, delay: i * 0.03 } }}
                  >
                    <span className="font-mono text-[11px] tracking-[0.2em] text-white/35">0{i + 1}</span>
                    <span
                      className={`display text-[clamp(2.2rem,10.5vw,4.5rem)] transition-colors duration-500 ${
                        active === link.id ? 'text-gradient' : 'text-white'
                      }`}
                    >
                      {link.label}
                    </span>
                  </motion.button>
                </li>
              ))}
            </ul>
          </nav>

          <motion.div
            className="relative flex items-end justify-between gap-6 px-6 pb-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 0.6, duration: 0.8 } }}
            exit={{ opacity: 0, transition: { duration: 0.3 } }}
          >
            <div className="flex flex-col gap-2">
              <span className="eyebrow">Start a project</span>
              <button type="button" onClick={() => setContactOpen(true)} className="text-left text-[15px] text-white underline decoration-white/30 underline-offset-4">
                {SITE.email}
              </button>
            </div>
            <span className="eyebrow max-w-[16ch] text-right">{SITE.tagline}</span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
