import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { curtain } from '../../lib/curtain'

const PANELS = 5

/**
 * Animated page transition used for long jumps across the world: staggered panels sweep
 * up, the destination name rises in, the scroll teleports underneath, then everything
 * sweeps away again.
 */
export default function PageCurtain() {
  const root = useRef(null)
  const panels = useRef([])
  const label = useRef(null)
  const line = useRef(null)

  useEffect(() => {
    const el = root.current
    const api = {
      cover: (text) =>
        new Promise((resolve) => {
          label.current.textContent = text
          gsap.killTweensOf([el, panels.current, label.current, line.current])
          gsap
            .timeline({ onComplete: resolve })
            .set(el, { autoAlpha: 1, pointerEvents: 'auto' })
            .fromTo(
              panels.current,
              { scaleY: 0, transformOrigin: '50% 100%' },
              { scaleY: 1, duration: 0.72, ease: 'expo.inOut', stagger: { each: 0.05, from: 'center' } },
            )
            .fromTo(line.current, { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: 'expo.out' }, '-=0.3')
            .fromTo(label.current, { yPercent: 110 }, { yPercent: 0, duration: 0.6, ease: 'expo.out' }, '<')
        }),
      reveal: () =>
        new Promise((resolve) => {
          gsap
            .timeline({
              onComplete: () => {
                gsap.set(el, { autoAlpha: 0, pointerEvents: 'none' })
                resolve()
              },
            })
            .to(label.current, { yPercent: -110, duration: 0.45, ease: 'expo.in' })
            .to(line.current, { scaleX: 0, transformOrigin: '100% 50%', duration: 0.45, ease: 'expo.in' }, '<')
            .to(
              panels.current,
              { scaleY: 0, transformOrigin: '50% 0%', duration: 0.8, ease: 'expo.inOut', stagger: { each: 0.05, from: 'edges' } },
              '-=0.1',
            )
        }),
    }
    curtain.register(api)
    return () => curtain.unregister(api)
  }, [])

  return (
    <div ref={root} className="invisible fixed inset-0 z-[180]" style={{ pointerEvents: 'none' }} aria-hidden="true">
      <div className="absolute inset-0 flex">
        {Array.from({ length: PANELS }, (_, i) => (
          <div
            key={i}
            ref={(node) => (panels.current[i] = node)}
            className="h-full flex-1 border-r border-white/[0.04] bg-[linear-gradient(180deg,#07070f,#030305)]"
            style={{ transform: 'scaleY(0)' }}
          />
        ))}
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-5">
        <span className="eyebrow">Entering</span>
        <div className="overflow-hidden px-4 pb-1">
          <div ref={label} className="display text-center text-[clamp(2.4rem,7vw,6.5rem)] text-white" />
        </div>
        <div
          ref={line}
          className="h-px w-40 origin-left bg-[linear-gradient(90deg,transparent,#5ee7ff,#a855f7,transparent)]"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>
    </div>
  )
}
