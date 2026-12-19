import { useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useStore } from '../../lib/store'
import { interaction } from '../../lib/scrollState'
import { SITE } from '../../lib/site'
import MagneticButton, { ArrowIcon } from '../ui/MagneticButton'
import { SplitChars } from '../ui/SplitText'
import Footer from './Footer'

/** Final call to action, floating in front of the glowing orb. */
export default function FinalCTA() {
  const root = useRef(null)
  const setContactOpen = useStore((s) => s.setContactOpen)
  const [copied, setCopied] = useState(false)

  useGSAP(
    () => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: 'top 45%', toggleActions: 'play none none reverse' },
        defaults: { ease: 'expo.out' },
      })
      tl.fromTo('.cta-char', { yPercent: 115 }, { yPercent: 0, duration: 1.4, stagger: 0.025 })
        .fromTo('.cta-fade', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.1 }, 0.4)
    },
    { scope: root },
  )

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      window.location.href = `mailto:${SITE.email}`
    }
  }

  return (
    <section id="contact" ref={root} className="relative flex min-h-svh flex-col" aria-label="Contact">
      <div className="relative flex flex-1 flex-col items-center justify-center px-6 pb-8 pt-24 text-center md:pb-10 md:pt-28">
        <div className="cta-fade mb-6 flex items-center gap-4 md:mb-8">
          <span className="hidden h-px w-10 bg-white/25 sm:block" />
          <span className="eyebrow whitespace-nowrap rounded-full border border-white/[0.08] bg-void/55 px-4 py-1.5 backdrop-blur-md">(05) — The next dimension</span>
          <span className="hidden h-px w-10 bg-white/25 sm:block" />
        </div>

        <h2 className="display text-[clamp(2rem,6.7vw,8.2rem)] text-white [text-shadow:0_0_60px_rgba(3,3,5,0.6)]">
          <span className="block">
            <SplitChars text="Ready to enter" charClassName="cta-char inline-block" />
          </span>
          <span className="block">
            <SplitChars text="the next dimension?" charClassName="cta-char inline-block" gradient />
          </span>
        </h2>

        <div className="cta-fade mt-8 md:mt-12">
          <MagneticButton
            variant="primary"
            size="lg"
            strength={0.38}
            onClick={() => setContactOpen(true)}
            onHoverChange={(h) => (interaction.ctaHover = h)}
            icon={<ArrowIcon direction="up-right" />}
          >
            Let&apos;s create something
          </MagneticButton>
        </div>

        <div className="cta-fade mt-7 flex flex-wrap md:mt-9 items-center justify-center gap-3 rounded-full border border-white/[0.08] bg-void/55 py-1.5 pl-5 pr-1.5 text-[13px] text-white/55 backdrop-blur-md">
          <span>or write to</span>
          <a href={`mailto:${SITE.email}`} className="text-white/85 underline decoration-white/25 underline-offset-[6px] transition-colors hover:decoration-white">
            {SITE.email}
          </a>
          <button
            type="button"
            onClick={copy}
            className="rounded-full border border-white/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-white/60 transition-colors hover:border-white/30 hover:text-white"
            aria-live="polite"
          >
            {copied ? 'Copied ✓' : 'Copy'}
          </button>
        </div>
      </div>
      <Footer />
    </section>
  )
}
