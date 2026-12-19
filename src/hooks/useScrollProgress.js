import { useLayoutEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { triggers } from '../lib/scrollState'
import { useStore } from '../lib/store'
import { SECTIONS } from '../lib/site'

gsap.registerPlugin(ScrollTrigger)

/*
  Section → progress map consumed by the 3D director. Boundaries are chosen so that one
  trigger ends exactly where the next begins, which keeps the camera path continuous:

    hero      #home        top top     → bottom top     (hero scrolls away)
    exp       #experience  top top     → bottom bottom  (pinned 5-stage sequence)
    about     #about       top bottom  → bottom bottom
    projects  #projects    top bottom  → bottom bottom
    transIn   #transition  top bottom  → top top
    trans     #transition  top top     → bottom bottom  (pinned metamorphosis)
    cta       #contact     top bottom  → bottom bottom
*/
const MAP = [
  ['hero', 'home', 'top top', 'bottom top'],
  ['exp', 'experience', 'top top', 'bottom bottom'],
  ['about', 'about', 'top bottom', 'bottom bottom'],
  ['projects', 'projects', 'top bottom', 'bottom bottom'],
  ['transIn', 'transition', 'top bottom', 'top top'],
  ['trans', 'transition', 'top top', 'bottom bottom'],
  ['cta', 'contact', 'top bottom', 'bottom bottom'],
]

/** Registers the global scroll timeline. Call once, after the sections have mounted. */
export function useScrollProgress() {
  useLayoutEffect(() => {
    const setActiveSection = useStore.getState().setActiveSection

    const ctx = gsap.context(() => {
      for (const [key, id, start, end] of MAP) {
        const el = document.getElementById(id)
        if (el) triggers[key] = ScrollTrigger.create({ trigger: el, start, end })
      }
      for (const { id } of SECTIONS) {
        const el = document.getElementById(id)
        if (!el) continue
        ScrollTrigger.create({
          trigger: el,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => self.isActive && setActiveSection(id),
        })
      }
    })

    // Layout can shift when web fonts land or content settles — re-measure (debounced).
    let timer = 0
    const refresh = () => {
      clearTimeout(timer)
      timer = setTimeout(() => ScrollTrigger.refresh(), 120)
    }
    document.fonts?.ready?.then(refresh)
    window.addEventListener('load', refresh)
    const ro = new ResizeObserver(refresh)
    const main = document.querySelector('main')
    if (main) ro.observe(main)

    return () => {
      clearTimeout(timer)
      ro.disconnect()
      window.removeEventListener('load', refresh)
      ctx.revert()
      for (const key of Object.keys(triggers)) delete triggers[key]
    }
  }, [])
}

export default useScrollProgress
