import { useEffect } from 'react'
import { pointer } from '../lib/scrollState'

const UI_SELECTOR = 'a, button, input, textarea, select, label, [role="button"], [data-ui]'

/**
 * Tracks the pointer globally (mouse, pen and touch) and writes it into the shared
 * `pointer` object — normalized device coordinates for WebGL plus raw client coordinates.
 * No React state: the 3D scene reads it every frame without re-rendering anything.
 */
export function useMousePosition() {
  useEffect(() => {
    const update = (e) => {
      pointer.clientX = e.clientX
      pointer.clientY = e.clientY
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1
      pointer.type = e.pointerType || 'mouse'
      pointer.active = true
      pointer.overUI = !!e.target?.closest?.(UI_SELECTOR)
    }
    const release = (e) => {
      // fingers lift off the glass: let the scene relax back to neutral
      if (e.pointerType && e.pointerType !== 'mouse') pointer.active = false
    }
    const leave = () => {
      pointer.active = false
    }
    const onOut = (e) => {
      if (!e.relatedTarget) leave()
    }

    window.addEventListener('pointermove', update, { passive: true })
    window.addEventListener('pointerdown', update, { passive: true })
    window.addEventListener('pointerup', release, { passive: true })
    window.addEventListener('pointercancel', release, { passive: true })
    document.addEventListener('pointerout', onOut)
    window.addEventListener('blur', leave)
    return () => {
      window.removeEventListener('pointermove', update)
      window.removeEventListener('pointerdown', update)
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', release)
      document.removeEventListener('pointerout', onOut)
      window.removeEventListener('blur', leave)
    }
  }, [])

  return pointer
}

export default useMousePosition
