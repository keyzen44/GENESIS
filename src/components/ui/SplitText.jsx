/*
  Accessible text splitting for reveal animations. Screen readers get the plain sentence;
  the visual copy is split into masked words / characters that GSAP can stagger.
*/

const GRADIENT = ['#ffffff', '#c4cdff', '#8f7bff', '#5ee7ff']

const hexToRgb = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/** Colour at t ∈ [0, 1] along a multi-stop gradient (lets per-char spans form one gradient). */
export function gradientAt(t, stops = GRADIENT) {
  const x = Math.min(Math.max(t, 0), 1) * (stops.length - 1)
  const i = Math.min(Math.floor(x), stops.length - 2)
  const f = x - i
  const a = hexToRgb(stops[i])
  const b = hexToRgb(stops[i + 1])
  const c = a.map((v, k) => Math.round(v + (b[k] - v) * f))
  return `rgb(${c[0]} ${c[1]} ${c[2]})`
}

export function SplitChars({ text, className = '', charClassName = 'char', wordClassName = '', gradient = false }) {
  const words = text.split(' ')
  const total = text.replace(/ /g, '').length
  let index = 0
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, wi) => (
          <span key={wi}>
            <span className={`inline-block whitespace-nowrap ${wordClassName}`}>
              {[...word].map((ch, ci) => {
                const t = total > 1 ? index / (total - 1) : 0
                index += 1
                return (
                  <span key={ci} className="mask">
                    <span className={charClassName} style={gradient ? { color: gradientAt(t) } : undefined}>
                      {ch}
                    </span>
                  </span>
                )
              })}
            </span>
            {wi < words.length - 1 ? ' ' : null}
          </span>
        ))}
      </span>
    </span>
  )
}

export function SplitWords({ text, className = '', wordClassName = 'word', masked = true, gradient = false }) {
  const words = text.split(' ')
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, wi) => {
          const style = gradient ? { color: gradientAt(words.length > 1 ? wi / (words.length - 1) : 0) } : undefined
          return (
            <span key={wi}>
              {masked ? (
                <span className="mask">
                  <span className={wordClassName} style={style}>
                    {word}
                  </span>
                </span>
              ) : (
                <span className={`inline-block ${wordClassName}`} style={style}>
                  {word}
                </span>
              )}
              {wi < words.length - 1 ? ' ' : null}
            </span>
          )
        })}
      </span>
    </span>
  )
}
