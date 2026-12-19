import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { ABOUT } from '../../lib/site'
import { useStore } from '../../lib/store'
import { SplitWords } from '../ui/SplitText'

gsap.registerPlugin(ScrollTrigger)

/**
 * "We don't follow the future." — scroll-scrubbed word reveal, parallax layers, animated
 * statistics and a capabilities marquee, floating over the 3D geometric objects.
 */
export default function About() {
  const root = useRef(null)
  const reduced = useStore((s) => s.reducedMotion)

  useGSAP(
    () => {
      // headline: each word lights up in sync with the scroll
      gsap.fromTo(
        '.about-word',
        { opacity: 0.1, yPercent: 40, filter: 'blur(6px)' },
        {
          opacity: 1,
          yPercent: 0,
          filter: 'blur(0px)',
          ease: 'none',
          stagger: 0.12,
          scrollTrigger: { trigger: '.about-headline', start: 'top 88%', end: 'bottom 52%', scrub: 0.8 },
        },
      )

      // parallax layers
      if (!reduced) {
        gsap.utils.toArray('[data-speed]', root.current).forEach((el) => {
          const speed = parseFloat(el.dataset.speed)
          gsap.fromTo(
            el,
            { yPercent: speed * 20 },
            {
              yPercent: -speed * 20,
              ease: 'none',
              scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
            },
          )
        })
      }

      // paragraphs & principles rise in
      gsap.utils.toArray('.about-rise', root.current).forEach((el) => {
        gsap.from(el, {
          autoAlpha: 0,
          y: 50,
          duration: 1.4,
          ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' },
        })
      })

      // statistics count up
      gsap.utils.toArray('.about-stat', root.current).forEach((el) => {
        const target = Number(el.dataset.value)
        const out = el.querySelector('.about-stat-value')
        const state = { v: 0 }
        gsap.to(state, {
          v: target,
          duration: 2.2,
          ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 90%', toggleActions: 'play none none reverse' },
          onUpdate: () => {
            out.textContent = Math.round(state.v)
          },
        })
      })

      // divider lines draw
      gsap.utils.toArray('.about-rule', root.current).forEach((el) => {
        gsap.fromTo(
          el,
          { scaleX: 0 },
          { scaleX: 1, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', toggleActions: 'play none none reverse' } },
        )
      })
    },
    { scope: root, dependencies: [reduced] },
  )

  return (
    <section id="about" ref={root} className="relative px-6 pb-[28vh] pt-[34vh] md:px-[5.5vw]" aria-label="About GENESIS">
      <div className="mb-10 flex items-center gap-4 md:mb-14">
        <span className="eyebrow">(02) — About</span>
        <span className="h-px w-16 bg-white/20" />
      </div>

      <h2 className="about-headline display max-w-[16ch] text-[clamp(2.5rem,7vw,8.4rem)] text-white">
        <span className="block">
          <SplitWords text="We don't follow the future." wordClassName="about-word inline-block" masked={false} />
        </span>
        <span className="mt-[0.08em] block">
          <SplitWords text="We create it." wordClassName="about-word inline-block" masked={false} gradient />
        </span>
      </h2>

      <div className="mt-[16vh] grid gap-14 md:mt-[22vh] md:grid-cols-12 md:gap-10">
        <div className="md:col-span-5 md:col-start-1" data-speed="0.6">
          <p className="about-rise text-[19px] leading-[1.55] text-white/85 md:text-[23px]">{ABOUT.body[0]}</p>
        </div>
        <div className="md:col-span-4 md:col-start-8 md:pt-[22vh]" data-speed="1.1">
          <p className="about-rise text-[15px] leading-[1.7] text-white/55 md:text-[16px]">{ABOUT.body[1]}</p>
        </div>
      </div>

      {/* principles */}
      <div className="mt-[18vh] grid gap-4 md:mt-[24vh] md:grid-cols-3 md:gap-5">
        {ABOUT.principles.map((p, i) => (
          <article
            key={p.k}
            className="about-rise glass group relative overflow-hidden rounded-[22px] p-7 md:p-9"
            data-speed={String(0.25 + i * 0.35)}
          >
            <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(94,231,255,0.18),transparent_65%)] opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] tracking-[0.22em] text-cyan">{p.k}</span>
              <span className="h-px w-10 bg-white/15 transition-all duration-700 group-hover:w-16 group-hover:bg-white/40" />
            </div>
            <h3 className="display mt-10 text-[clamp(1.9rem,3vw,2.8rem)] text-white md:mt-16">{p.t}</h3>
            <p className="mt-4 max-w-[28ch] text-[15px] leading-relaxed text-white/55">{p.d}</p>
          </article>
        ))}
      </div>

      {/* stats */}
      <div className="mt-[16vh] md:mt-[20vh]">
        <div className="about-rule hairline origin-left" />
        <div className="grid grid-cols-2 md:grid-cols-4">
          {ABOUT.stats.map((s) => (
            <div key={s.label} className="about-stat border-white/[0.07] py-9 pr-4 md:border-r md:py-12 md:pl-6 md:first:pl-0 md:last:border-r-0" data-value={s.value}>
              <div className="display flex items-baseline text-[clamp(2.8rem,5.4vw,5.6rem)] text-white">
                <span className="about-stat-value">0</span>
                <span className="ml-1 text-[0.42em] text-white/45">{s.suffix}</span>
              </div>
              <div className="mt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">{s.label}</div>
            </div>
          ))}
        </div>
        <div className="about-rule hairline origin-left" />
      </div>

      {/* capabilities marquee */}
      <div className="relative -mx-6 mt-[14vh] overflow-hidden md:-mx-[5.5vw]" aria-label="Capabilities">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-[#030305] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-[#030305] to-transparent" />
        <div className="marquee flex w-max">
          {[0, 1].map((dup) => (
            <ul key={dup} className="flex shrink-0 items-center" aria-hidden={dup === 1 ? 'true' : undefined}>
              {ABOUT.capabilities.map((c) => (
                <li key={c} className="flex items-center">
                  <span className="display whitespace-nowrap px-8 text-[clamp(2.2rem,4.6vw,4.4rem)] text-outline transition-colors duration-500 hover:text-white">
                    {c}
                  </span>
                  <span className="h-2 w-2 rotate-45 bg-[linear-gradient(135deg,#3d6bff,#a855f7)]" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  )
}
