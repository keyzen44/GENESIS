import { useCallback, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useStore } from '../../lib/store'

const finePointer = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

/**
 * Magnetic pill button: the body is pulled toward the cursor (the label even further),
 * the liquid fill grows from the exact entry point, the conic border animates and a
 * soft glow blooms on hover. Renders an <a> when `href` is given.
 */
export default function MagneticButton({
  children,
  variant = 'primary',
  size = 'md',
  strength = 0.32,
  className = '',
  icon = null,
  href,
  zoneClassName = '',
  onHoverChange,
  ref,
  ...rest
}) {
  const zone = useRef(null)
  const btn = useRef(null)
  const label = useRef(null)
  const externalRef = useRef(ref)
  externalRef.current = ref
  // React 19 passes `ref` as a prop — merge it with the internal one.
  const setBtn = useCallback((node) => {
    btn.current = node
    const r = externalRef.current
    if (typeof r === 'function') r(node)
    else if (r) r.current = node
  }, [])
  const reduced = useStore((s) => s.reducedMotion)

  useEffect(() => {
    const z = zone.current
    const b = btn.current
    const l = label.current
    if (!z || !b || reduced || !finePointer()) return

    const bx = gsap.quickTo(b, 'x', { duration: 0.6, ease: 'power3.out' })
    const by = gsap.quickTo(b, 'y', { duration: 0.6, ease: 'power3.out' })
    const lx = gsap.quickTo(l, 'x', { duration: 0.6, ease: 'power3.out' })
    const ly = gsap.quickTo(l, 'y', { duration: 0.6, ease: 'power3.out' })

    const move = (e) => {
      const r = z.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height / 2)
      bx(dx * strength)
      by(dy * strength)
      lx(dx * strength * 0.45)
      ly(dy * strength * 0.45)
    }
    const leave = () => {
      gsap.to([b, l], { x: 0, y: 0, duration: 1.1, ease: 'elastic.out(1, 0.35)', overwrite: true })
    }
    z.addEventListener('pointermove', move)
    z.addEventListener('pointerleave', leave)
    return () => {
      z.removeEventListener('pointermove', move)
      z.removeEventListener('pointerleave', leave)
      gsap.killTweensOf([b, l])
      gsap.set([b, l], { x: 0, y: 0 })
    }
  }, [reduced, strength])

  // The fill originates where the pointer entered and retracts to where it left.
  const setOrigin = (e) => {
    const b = btn.current
    if (!b) return
    const r = b.getBoundingClientRect()
    b.style.setProperty('--fx', `${e.clientX - r.left}px`)
    b.style.setProperty('--fy', `${e.clientY - r.top}px`)
  }

  const Tag = href ? 'a' : 'button'
  const tagProps = href ? { href } : { type: rest.type ?? 'button' }

  return (
    <span ref={zone} className={`relative -m-4 inline-flex p-4 ${zoneClassName}`}>
      <Tag
        ref={setBtn}
        className={`btn btn-${variant} btn-${size} group ${className}`}
        onPointerEnter={(e) => {
          setOrigin(e)
          onHoverChange?.(true)
        }}
        onPointerLeave={(e) => {
          setOrigin(e)
          onHoverChange?.(false)
        }}
        onFocus={() => onHoverChange?.(true)}
        onBlur={() => onHoverChange?.(false)}
        {...tagProps}
        {...rest}
      >
        <span className="btn-glow" aria-hidden="true" />
        <span className="btn-surface" aria-hidden="true">
          <span className="btn-fill" />
        </span>
        <span className="btn-border" aria-hidden="true" />
        <span ref={label} className="relative inline-flex items-center gap-3">
          <span className="roll">
            <span>{children}</span>
            <span aria-hidden="true">{children}</span>
          </span>
          {icon}
        </span>
      </Tag>
    </span>
  )
}

export function ArrowIcon({ className = '', direction = 'right' }) {
  const rotate = { right: 0, down: 90, left: 180, up: -90, 'up-right': -45 }[direction] ?? 0
  return (
    <svg
      className={`h-[1.05em] w-[1.05em] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 ${className}`}
      style={{ rotate: `${rotate}deg` }}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path d="M2 8h11M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
