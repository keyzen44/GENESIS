import { useId, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion'
import { useStore } from '../../lib/store'
import { SplitChars } from '../ui/SplitText'
import MagneticButton, { ArrowIcon } from '../ui/MagneticButton'

gsap.registerPlugin(ScrollTrigger)

const fine = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

/**
 * A large visual card with real depth: it tilts toward the cursor (spring physics), its
 * layers sit at different Z depths, a spotlight reveals a richer grade of the image, a
 * glare follows the pointer and a liquid displacement ripples through on hover.
 */
export default function ProjectCard({ project, index }) {
  const root = useRef(null)
  const card = useRef(null)
  const media = useRef(null)
  const disp = useRef(null)
  const openProject = useStore((s) => s.openProject)
  const reduced = useStore((s) => s.reducedMotion)
  const filterId = `distort-${useId().replace(/[^\w-]/g, '')}`

  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const srx = useSpring(rx, { stiffness: 150, damping: 18, mass: 0.6 })
  const sry = useSpring(ry, { stiffness: 150, damping: 18, mass: 0.6 })
  const mx = useMotionValue(50)
  const my = useMotionValue(50)
  const smx = useSpring(mx, { stiffness: 220, damping: 30 })
  const smy = useSpring(my, { stiffness: 220, damping: 30 })
  const glare = useMotionTemplate`radial-gradient(520px circle at ${smx}% ${smy}%, rgba(255,255,255,0.16), transparent 45%)`
  const spot = useMotionTemplate`radial-gradient(360px circle at ${smx}% ${smy}%, black 0%, rgba(0,0,0,0.65) 35%, transparent 70%)`

  useGSAP(
    () => {
      // reveal: the frame opens, the image settles, the title rises char by char
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: 'top 82%', toggleActions: 'play none none reverse' },
        defaults: { ease: 'expo.out' },
      })
      tl.fromTo(media.current, { clipPath: 'inset(14% 10% 14% 10% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 22px)', duration: 1.6 })
        .fromTo('.pc-img', { scale: 1.35 }, { scale: 1.12, duration: 2 }, 0)
        .fromTo('.pc-char', { yPercent: 115 }, { yPercent: 0, duration: 1.3, stagger: 0.035 }, 0.35)
        .fromTo('.pc-fade', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.08 }, 0.5)

      // the image drifts inside its frame while scrolling (depth parallax)
      if (!reduced) {
        gsap.fromTo(
          '.pc-parallax',
          { yPercent: -6 },
          { yPercent: 6, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } },
        )
      }
    },
    { scope: root, dependencies: [reduced] },
  )

  const onMove = (e) => {
    if (!fine() || reduced) return
    const r = card.current.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    rx.set((0.5 - py) * 9)
    ry.set((px - 0.5) * 12)
    mx.set(px * 100)
    my.set(py * 100)
  }

  const onEnter = () => {
    if (!fine() || reduced || !disp.current) return
    // liquid ripple through the image
    const img = media.current?.querySelector('.pc-img')
    if (img) img.style.filter = `url(#${filterId})`
    gsap.killTweensOf(disp.current)
    gsap.fromTo(
      disp.current,
      { attr: { scale: 0 } },
      {
        attr: { scale: 38 },
        duration: 0.45,
        ease: 'power2.out',
        yoyo: true,
        repeat: 1,
        onComplete: () => {
          if (img) img.style.filter = ''
        },
      },
    )
  }

  const onLeave = () => {
    rx.set(0)
    ry.set(0)
    mx.set(50)
    my.set(50)
  }

  const open = () => {
    const r = media.current.getBoundingClientRect()
    rx.set(0)
    ry.set(0)
    openProject({ id: project.id, rect: { top: r.top, left: r.left, width: r.width, height: r.height } })
  }

  const alignRight = index % 2 === 1

  return (
    <article ref={root} className={`relative w-full md:w-[84%] ${alignRight ? 'md:ml-auto' : ''}`} style={{ perspective: '1600px' }}>
      <svg className="absolute h-0 w-0" aria-hidden="true" focusable="false">
        <filter id={filterId} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.008 0.022" numOctaves="2" seed={index * 7 + 3} result="noise" />
          <feDisplacementMap ref={disp} in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      <motion.div
        ref={card}
        className="group relative cursor-pointer"
        style={{ rotateX: srx, rotateY: sry, transformStyle: 'preserve-3d' }}
        onPointerMove={onMove}
        onPointerEnter={onEnter}
        onPointerLeave={onLeave}
        onClick={open}
        data-cursor="view"
        data-cursor-label="Explore"
      >
        {/* media */}
        <div ref={media} className="relative aspect-[4/5] overflow-hidden rounded-[22px] bg-[#07070d] sm:aspect-[16/11] md:aspect-[16/9]">
          <div className="pc-parallax absolute inset-[-7%_0]">
            <img
              className="pc-img absolute inset-0 h-full w-full object-cover brightness-[0.78] saturate-[0.85] transition-[scale] duration-[1.6s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
              src={project.image.src}
              srcSet={project.image.srcSet}
              sizes="(min-width: 768px) 84vw, 100vw"
              alt={`${project.title} — ${project.tagline}`}
              loading="lazy"
              decoding="async"
              draggable="false"
            />
            {/* spotlight: a richer grade revealed around the cursor */}
            <motion.img
              className="pc-img pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0 brightness-110 saturate-[1.25] transition-[opacity,scale] duration-[1.6s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06] group-hover:opacity-100"
              style={{ maskImage: spot, WebkitMaskImage: spot }}
              src={project.image.src}
              srcSet={project.image.srcSet}
              sizes="(min-width: 768px) 84vw, 100vw"
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              draggable="false"
            />
          </div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030305]/90 via-[#030305]/20 to-transparent" />
          <motion.div className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-700 group-hover:opacity-100" style={{ background: glare }} />
          <div className="pointer-events-none absolute inset-0 rounded-[22px] ring-1 ring-inset ring-white/10 transition-[box-shadow] duration-700 group-hover:ring-white/20" />
        </div>

        {/* floating content layers */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-4 p-5 md:p-9" style={{ transform: 'translateZ(40px)' }}>
          <div className="pc-fade flex min-w-0 items-center gap-3">
            <span className="font-mono text-[11px] tracking-[0.22em] text-white/90">{project.index}</span>
            <span className="hidden h-px w-8 shrink-0 bg-white/40 sm:block" />
            <span className="truncate font-mono text-[10px] uppercase tracking-[0.2em] text-white/60">{project.category}</span>
          </div>
          <span className="pc-fade shrink-0 font-mono text-[10px] tracking-[0.2em] text-white/60">{project.year}</span>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-5 p-5 md:flex-row md:items-end md:justify-between md:p-9" style={{ transform: 'translateZ(70px)' }}>
          <div>
            <h3 className="display text-[clamp(3rem,9vw,9.5rem)] text-white transition-[letter-spacing] duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:tracking-[-0.01em]">
              <SplitChars text={project.title} charClassName="pc-char inline-block" />
            </h3>
            <p className="pc-fade mt-3 max-w-[38ch] text-[14px] leading-relaxed text-white/70 md:text-[16px]">{project.tagline}</p>
          </div>
          <div className="pc-fade pointer-events-auto shrink-0" style={{ transform: 'translateZ(30px)' }}>
            <MagneticButton
              variant="ghost"
              size="md"
              strength={0.4}
              onClick={(e) => {
                e.stopPropagation()
                open()
              }}
              icon={<ArrowIcon direction="up-right" />}
              aria-label={`Explore ${project.title}`}
              data-cursor="hover"
            >
              Explore
            </MagneticButton>
          </div>
        </div>
      </motion.div>
    </article>
  )
}
