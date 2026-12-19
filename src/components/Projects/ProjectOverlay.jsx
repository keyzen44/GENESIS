import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useStore } from '../../lib/store'
import { PROJECTS } from '../../lib/site'
import MagneticButton, { ArrowIcon } from '../ui/MagneticButton'

const ease = [0.76, 0, 0.24, 1]
const easeOut = [0.16, 1, 0.3, 1]

const HERO_VH = 0.78

function rectToInset(rect) {
  if (!rect || typeof window === 'undefined') return 'inset(0px 0px 0px 0px round 0px)'
  const vw = window.innerWidth
  const heroH = window.innerHeight * HERO_VH
  const top = Math.max(0, rect.top)
  const left = Math.max(0, rect.left)
  const right = Math.max(0, vw - (rect.left + rect.width))
  const bottom = Math.max(0, heroH - (rect.top + rect.height))
  return `inset(${top}px ${right}px ${bottom}px ${left}px round 22px)`
}

/** Full-screen case study. The cover image expands out of the card the user clicked. */
export default function ProjectOverlay() {
  const active = useStore((s) => s.activeProject)
  const closeProject = useStore((s) => s.closeProject)
  const openProject = useStore((s) => s.openProject)
  const scroller = useRef(null)
  const closeBtn = useRef(null)
  const lastFocus = useRef(null)

  const project = active ? PROJECTS.find((p) => p.id === active.id) : null
  const index = project ? PROJECTS.indexOf(project) : -1
  const next = index > -1 ? PROJECTS[(index + 1) % PROJECTS.length] : null

  useEffect(() => {
    if (!project) return
    lastFocus.current = lastFocus.current ?? document.activeElement
    const onKey = (e) => e.key === 'Escape' && closeProject()
    window.addEventListener('keydown', onKey)
    const id = setTimeout(() => closeBtn.current?.focus({ preventScroll: true }), 400)
    return () => {
      window.removeEventListener('keydown', onKey)
      clearTimeout(id)
    }
  }, [project, closeProject])

  useEffect(() => {
    if (!active && lastFocus.current) {
      lastFocus.current.focus?.({ preventScroll: true })
      lastFocus.current = null
    }
  }, [active])

  const goNext = () => {
    if (!next) return
    scroller.current?.scrollTo({ top: 0, behavior: 'smooth' })
    setTimeout(() => openProject({ id: next.id, rect: null }), 250)
  }

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-overlay"
          data-ui
          className="fixed inset-0 z-[160]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-title"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.6, ease } }}
        >
          <motion.div
            className="absolute inset-0 bg-[#030305]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.6 } }}
          />

          <div ref={scroller} className="absolute inset-0 overflow-y-auto overscroll-contain" data-lenis-prevent>
            <AnimatePresence mode="wait">
              <motion.article
                key={project.id}
                initial={{ opacity: 1 }}
                exit={{ opacity: 0, y: -30, transition: { duration: 0.35 } }}
              >
                {/* cover */}
                <motion.div
                  className="relative w-full overflow-hidden"
                  style={{ height: `${HERO_VH * 100}svh` }}
                  initial={{ clipPath: active.rect ? rectToInset(active.rect) : 'inset(0px 0px 100% 0px round 0px)' }}
                  animate={{ clipPath: 'inset(0px 0px 0px 0px round 0px)', transition: { duration: 1.15, ease } }}
                >
                  <motion.img
                    src={project.image.src}
                    srcSet={project.image.srcSet}
                    sizes="100vw"
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover"
                    initial={{ scale: 1.2 }}
                    animate={{ scale: 1, transition: { duration: 1.8, ease: easeOut } }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#030305] via-[#030305]/25 to-[#030305]/30" />
                  <div className="absolute inset-x-0 bottom-0 px-6 pb-10 md:px-[5.5vw] md:pb-14">
                    <motion.div
                      className="mb-5 flex flex-wrap items-center gap-3"
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0, transition: { delay: 0.7, duration: 0.9, ease: easeOut } }}
                    >
                      <span className="font-mono text-[11px] tracking-[0.22em] text-cyan">{project.index}</span>
                      <span className="h-px w-8 bg-white/40" />
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/70">{project.category}</span>
                    </motion.div>
                    <h2 id="project-title" className="display overflow-hidden pb-[0.05em] text-[clamp(3.4rem,12vw,13rem)] text-white">
                      <motion.span
                        className="block"
                        initial={{ y: '105%' }}
                        animate={{ y: '0%', transition: { delay: 0.55, duration: 1.2, ease: easeOut } }}
                      >
                        {project.title}
                      </motion.span>
                    </h2>
                    <motion.p
                      className="mt-4 max-w-[40ch] text-[16px] text-white/75 md:text-[20px]"
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0, transition: { delay: 0.85, duration: 0.9, ease: easeOut } }}
                    >
                      {project.tagline}
                    </motion.p>
                  </div>
                </motion.div>

                {/* body */}
                <motion.div
                  className="px-6 pb-24 pt-16 md:px-[5.5vw] md:pt-24"
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0, transition: { delay: 0.9, duration: 1, ease: easeOut } }}
                >
                  <dl className="grid grid-cols-2 gap-y-8 border-y border-white/10 py-8 md:grid-cols-4 md:py-10">
                    {[
                      ['Client', project.client],
                      ['Role', project.role],
                      ['Year', project.year],
                      ['Duration', project.duration],
                    ].map(([k, v]) => (
                      <div key={k} className="pr-6">
                        <dt className="eyebrow">{k}</dt>
                        <dd className="mt-2 text-[15px] text-white/85">{v}</dd>
                      </div>
                    ))}
                  </dl>

                  <div className="mt-16 grid gap-12 md:mt-24 md:grid-cols-12">
                    <p className="text-[21px] leading-[1.5] text-white/90 md:col-span-7 md:text-[28px]">{project.summary}</p>
                    <div className="flex flex-col gap-10 md:col-span-4 md:col-start-9">
                      <div>
                        <h3 className="eyebrow mb-3">The challenge</h3>
                        <p className="text-[15px] leading-relaxed text-white/60">{project.challenge}</p>
                      </div>
                      <div>
                        <h3 className="eyebrow mb-3">The solution</h3>
                        <p className="text-[15px] leading-relaxed text-white/60">{project.solution}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-20 grid gap-4 md:mt-28 md:grid-cols-3">
                    {project.metrics.map((m) => (
                      <div key={m.label} className="glass rounded-[20px] p-7 md:p-9">
                        <div className="display text-[clamp(2.8rem,5vw,4.6rem)]" style={{ color: project.accent }}>
                          {m.value}
                        </div>
                        <div className="mt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-white/50">{m.label}</div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-16 flex flex-wrap gap-2">
                    {project.stack.map((t) => (
                      <span key={t} className="rounded-full border border-white/10 px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-white/65">
                        {t}
                      </span>
                    ))}
                  </div>

                  {next && (
                    <button
                      type="button"
                      onClick={goNext}
                      className="group mt-24 flex w-full flex-col gap-4 border-t border-white/10 pt-10 text-left md:mt-32"
                      data-cursor="view"
                      data-cursor-label="Next"
                    >
                      <span className="eyebrow">Next project</span>
                      <span className="display flex items-center gap-6 text-[clamp(2.8rem,9vw,9rem)] text-white/30 transition-colors duration-700 group-hover:text-white">
                        {next.title}
                        <ArrowIcon className="!h-[0.5em] !w-[0.5em]" />
                      </span>
                    </button>
                  )}
                </motion.div>
              </motion.article>
            </AnimatePresence>
          </div>

          <div className="pointer-events-none fixed inset-x-0 top-0 flex items-center justify-between px-5 py-4 md:px-8 md:py-5">
            <motion.span
              className="eyebrow pointer-events-none text-white/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.8 } }}
            >
              Case study — {project.index} / 0{PROJECTS.length}
            </motion.span>
            <motion.div
              className="pointer-events-auto"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1, transition: { delay: 0.6, duration: 0.6, ease: easeOut } }}
            >
              <MagneticButton ref={closeBtn} variant="ghost" size="sm" onClick={closeProject} aria-label="Close case study">
                Close ✕
              </MagneticButton>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
