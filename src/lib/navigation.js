import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useStore } from './store'
import { curtain } from './curtain'
import { scroll } from './scrollState'
import { scrollToY } from './smoothScroll'
import { wait } from './math'
import { SECTION_LABELS } from './site'

export function sectionTop(id) {
  if (id === 'home') return 0
  const el = document.getElementById(id)
  if (!el) return null
  return el.getBoundingClientRect().top + window.scrollY
}

let navigating = false

/**
 * Navigate to a section. Short hops glide with smooth scrolling; long jumps play a
 * cinematic curtain transition (cover → teleport → reveal) so the camera doesn't
 * whip through the entire world.
 */
export async function navigateTo(id, { offset = 0 } = {}) {
  const top = sectionTop(id)
  if (top == null || navigating) return

  const state = useStore.getState()
  if (state.menuOpen) state.setMenuOpen(false)

  const y = top + offset
  const distance = Math.abs(y - window.scrollY) / window.innerHeight
  const useCurtain = distance > 2.6 && !state.reducedMotion && curtain.ready()

  if (!useCurtain) {
    scrollToY(y)
    return
  }

  navigating = true
  try {
    await curtain.cover(SECTION_LABELS[id] ?? id)
    scrollToY(y, { immediate: true })
    ScrollTrigger.update()
    scroll.snapFrames = 3
    await wait(180)
    await curtain.reveal()
  } finally {
    navigating = false
  }
}

/** Scroll to an absolute progress point inside a section (used by stage selectors). */
export function scrollToSectionProgress(id, p) {
  const el = document.getElementById(id)
  if (!el) return
  const top = el.getBoundingClientRect().top + window.scrollY
  const span = el.offsetHeight - window.innerHeight
  scrollToY(top + span * p)
}
