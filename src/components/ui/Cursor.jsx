import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useStore } from '../../lib/store'

const INTERACTIVE = '[data-cursor], a, button, [role="button"], input, textarea, select, label'

/**
 * Custom cursor (fine pointers only): an exact dot plus a trailing ring that morphs per
 * context — links/buttons (hover), cards (view + label), the 3D sculpture (drag), inputs.
 * DOM context comes from event delegation; WebGL context comes from the store.
 */
export default function Cursor() {
  const [enabled] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches,
  )
  const dot = useRef(null)
  const ring = useRef(null)
  const sceneCursor = useStore((s) => s.cursor)
  const reduced = useStore((s) => s.reducedMotion)
  const [dom, setDom] = useState(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!enabled) return
    const html = document.documentElement
    html.classList.add('has-custom-cursor')

    const pos = { x: -100, y: -100 }
    const dotX = gsap.quickSetter(dot.current, 'x', 'px')
    const dotY = gsap.quickSetter(dot.current, 'y', 'px')
    const ringX = gsap.quickTo(ring.current, 'x', { duration: reduced ? 0.01 : 0.45, ease: 'power3.out' })
    const ringY = gsap.quickTo(ring.current, 'y', { duration: reduced ? 0.01 : 0.45, ease: 'power3.out' })

    const move = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
      pos.x = e.clientX
      pos.y = e.clientY
      dotX(pos.x)
      dotY(pos.y)
      ringX(pos.x)
      ringY(pos.y)
      setVisible(true)
    }
    const over = (e) => {
      const el = e.target?.closest?.(INTERACTIVE)
      if (!el) {
        setDom(null)
        return
      }
      const tag = el.tagName
      const variant = el.dataset.cursor || (tag === 'INPUT' || tag === 'TEXTAREA' ? 'text' : 'hover')
      const label = el.dataset.cursorLabel || ''
      setDom((prev) => (prev && prev.variant === variant && prev.label === label ? prev : { variant, label }))
    }
    const down = () => ring.current?.classList.add('is-down')
    const up = () => ring.current?.classList.remove('is-down')
    const out = (e) => {
      if (!e.relatedTarget) setVisible(false)
    }

    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerover', over, { passive: true })
    window.addEventListener('pointerdown', down, { passive: true })
    window.addEventListener('pointerup', up, { passive: true })
    document.addEventListener('pointerout', out, { passive: true })
    return () => {
      html.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerover', over)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      document.removeEventListener('pointerout', out)
    }
  }, [enabled, reduced])

  if (!enabled) return null
  const variant = dom?.variant ?? sceneCursor.variant
  const label = dom ? dom.label : sceneCursor.label

  return (
    <>
      <div ref={ring} className={`cursor-ring ${visible ? '' : 'cursor-hidden'}`} data-variant={variant} aria-hidden="true">
        <div className="cursor-shape" />
        <span className="cursor-label">{label}</span>
      </div>
      <div
        ref={dot}
        className={`cursor-dot ${visible && variant !== 'view' ? '' : 'cursor-hidden'}`}
        aria-hidden="true"
      />
    </>
  )
}
