import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import gsap from 'gsap'
import { useStore } from '../../lib/store'
import { NAV_LINKS } from '../../lib/site'
import { navigateTo } from '../../lib/navigation'
import { scroll } from '../../lib/scrollState'
import MagneticButton from '../ui/MagneticButton'
import MobileMenu from './MobileMenu'

export function Logo({ className = '' }) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <span className="logo-mark relative block h-[18px] w-[18px]" aria-hidden="true">
        <span className="absolute inset-0 rounded-full bg-[conic-gradient(from_210deg,#3d6bff,#a855f7,#5ee7ff,#3d6bff)] opacity-90 blur-[0.5px]" />
        <span className="absolute inset-[3px] rounded-full bg-[#030305]" />
        <span className="absolute inset-[6px] rounded-full bg-white/90" />
      </span>
      <span className="font-display text-[15px] font-bold uppercase tracking-[0.32em] text-white">Genesis</span>
    </span>
  )
}

/** Fixed, transparent glass navigation with an active-section pill and magnetic CTA. */
export default function Navbar() {
  const active = useStore((s) => s.activeSection)
  const menuOpen = useStore((s) => s.menuOpen)
  const setMenuOpen = useStore((s) => s.setMenuOpen)
  const setContactOpen = useStore((s) => s.setContactOpen)
  const introDone = useStore((s) => s.introDone)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    let last = null
    const tick = () => {
      const next = scroll.y > 40
      if (next !== last) {
        last = next
        setScrolled(next)
      }
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-[100]"
        initial={{ y: -24, opacity: 0 }}
        animate={introDone ? { y: 0, opacity: 1 } : { y: -24, opacity: 0 }}
        transition={{ duration: 1.2, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
      >
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#030305]/80 to-transparent transition-opacity duration-700 ${
            scrolled && !menuOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <nav className="relative mx-auto flex items-center justify-between px-5 py-4 md:px-8 md:py-5" aria-label="Main">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="group -m-2 rounded-full p-2"
            aria-label="GENESIS — back to top"
          >
            <Logo />
          </button>

          <div className="glass hidden items-center gap-0.5 rounded-full p-1.5 md:flex">
            {NAV_LINKS.map((link) => {
              const isActive = active === link.id
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => navigateTo(link.id)}
                  className={`group relative rounded-full px-4 py-2 text-[12.5px] font-medium tracking-[0.02em] transition-colors duration-500 ${
                    isActive ? 'text-white' : 'text-white/55 hover:text-white'
                  }`}
                  aria-current={isActive ? 'true' : undefined}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full border border-white/10 bg-white/[0.08]"
                      transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                    />
                  )}
                  <span className="roll relative">
                    <span>{link.label}</span>
                    <span aria-hidden="true">{link.label}</span>
                  </span>
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-2">
            <MagneticButton
              variant="ghost"
              size="sm"
              zoneClassName="hidden md:inline-flex"
              onClick={() => setContactOpen(true)}
              icon={<span className="h-1.5 w-1.5 rounded-full bg-cyan shadow-[0_0_10px_#5ee7ff]" />}
            >
              Let&apos;s talk
            </MagneticButton>

            <button
              type="button"
              className="glass relative grid h-11 w-11 place-items-center rounded-full md:hidden"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <span className="relative block h-3 w-[18px]">
                <span
                  className={`absolute left-0 h-px w-full bg-white transition-all duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
                    menuOpen ? 'top-1/2 rotate-45' : 'top-0'
                  }`}
                />
                <span
                  className={`absolute left-0 h-px bg-white transition-all duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
                    menuOpen ? 'top-1/2 w-full -rotate-45' : 'top-full w-2/3'
                  }`}
                />
              </span>
            </button>
          </div>
        </nav>
      </motion.header>
      <MobileMenu />
    </>
  )
}
