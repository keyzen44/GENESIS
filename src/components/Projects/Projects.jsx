import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { PROJECTS } from '../../lib/site'
import { SplitChars } from '../ui/SplitText'
import ProjectCard from './ProjectCard'

export default function Projects() {
  const root = useRef(null)

  useGSAP(
    () => {
      gsap.fromTo(
        '.pj-char',
        { yPercent: 115 },
        {
          yPercent: 0,
          duration: 1.4,
          ease: 'expo.out',
          stagger: 0.03,
          scrollTrigger: { trigger: '.pj-head', start: 'top 80%', toggleActions: 'play none none reverse' },
        },
      )
      gsap.fromTo(
        '.pj-fade',
        { autoAlpha: 0, y: 20 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 1.2,
          ease: 'expo.out',
          stagger: 0.1,
          scrollTrigger: { trigger: '.pj-head', start: 'top 80%', toggleActions: 'play none none reverse' },
        },
      )
    },
    { scope: root },
  )

  return (
    <section id="projects" ref={root} className="relative px-4 pb-[30vh] pt-[24vh] md:px-[5.5vw]" aria-label="Selected work">
      <header className="pj-head mb-[12vh] flex flex-col gap-8 px-2 md:mb-[16vh] md:flex-row md:items-end md:justify-between md:px-0">
        <div>
          <div className="pj-fade mb-8 flex items-center gap-4">
            <span className="eyebrow">(03) — Selected Work</span>
            <span className="h-px w-16 bg-white/20" />
          </div>
          <h2 className="display text-[clamp(2.8rem,8vw,8.8rem)] text-white">
            <span className="block">
              <SplitChars text="Worlds we" charClassName="pj-char inline-block" />
            </span>
            <span className="block">
              <SplitChars text="brought to life." charClassName="pj-char inline-block" gradient />
            </span>
          </h2>
        </div>
        <p className="pj-fade max-w-[34ch] text-[15px] leading-relaxed text-white/55 md:text-right md:text-[16px]">
          Three recent explorations at the edge of real-time graphics, interaction and generative systems.
        </p>
      </header>

      <div className="flex flex-col gap-[14vh] md:gap-[20vh]">
        {PROJECTS.map((project, i) => (
          <ProjectCard key={project.id} project={project} index={i} />
        ))}
      </div>
    </section>
  )
}
