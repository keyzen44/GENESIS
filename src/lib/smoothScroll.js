import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { scroll } from './scrollState'
import { clamp, easeInOutQuart } from './math'

gsap.registerPlugin(ScrollTrigger)

let lenis = null
let locked = false

export const getLenis = () => lenis

const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight)

/**
 * Boots smooth scrolling. Lenis drives the native scroll position (so `position: sticky`
 * keeps working) and is ticked by GSAP so ScrollTrigger stays perfectly in sync.
 * With `smooth = false` (reduced motion) we fall back to native scrolling.
 */
export function initSmoothScroll(smooth) {
  ScrollTrigger.config({ ignoreMobileResize: true })

  if (!smooth) {
    let lastY = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      scroll.velocity = y - lastY
      scroll.direction = Math.sign(y - lastY) || scroll.direction
      scroll.y = y
      scroll.progress = maxScroll() ? y / maxScroll() : 0
      lastY = y
    }
    const decay = () => {
      scroll.velocity *= 0.82
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    gsap.ticker.add(decay)
    onScroll()
    if (locked) document.documentElement.classList.add('scroll-locked')
    return () => {
      window.removeEventListener('scroll', onScroll)
      gsap.ticker.remove(decay)
    }
  }

  const instance = new Lenis({
    lerp: 0.085,
    smoothWheel: true,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.25,
    syncTouch: false,
  })
  lenis = instance

  instance.on('scroll', (l) => {
    scroll.y = l.scroll
    scroll.velocity = l.velocity
    scroll.direction = l.direction
    scroll.progress = l.progress
    ScrollTrigger.update()
  })

  const raf = (time) => instance.raf(time * 1000)
  gsap.ticker.add(raf)
  gsap.ticker.lagSmoothing(0)

  if (locked) instance.stop()

  return () => {
    gsap.ticker.remove(raf)
    instance.destroy()
    if (lenis === instance) lenis = null
  }
}

/** Freeze / release page scrolling (preloader, menus, overlays). */
export function lockScroll(lock) {
  locked = lock
  if (lenis) {
    if (lock) lenis.stop()
    else lenis.start()
  }
  document.documentElement.classList.toggle('scroll-locked', lock && !lenis)
}

export function scrollToY(target, { immediate = false, duration } = {}) {
  const y = clamp(target, 0, maxScroll())
  if (lenis) {
    const distance = Math.abs(y - lenis.scroll) / window.innerHeight
    lenis.scrollTo(y, {
      immediate,
      force: true,
      duration: duration ?? clamp(0.9 + distance * 0.22, 1, 2.4),
      easing: easeInOutQuart,
    })
  } else {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: y, behavior: immediate || reduced ? 'auto' : 'smooth' })
  }
}
