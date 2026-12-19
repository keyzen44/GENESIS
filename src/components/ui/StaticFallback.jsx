/**
 * Shown when WebGL2 is unavailable: a pure-CSS "liquid chrome" orb with morphing
 * contours and drifting light — the site stays fully navigable and on-brand.
 */
export default function StaticFallback() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#030305]" aria-hidden="true">
      <div className="absolute left-1/2 top-[42%] h-[min(70vw,560px)] w-[min(70vw,560px)] -translate-x-1/2 -translate-y-1/2 md:left-[68%]">
        <div className="fallback-blob absolute inset-0" />
        <div className="fallback-blob fallback-blob--2 absolute inset-[8%]" />
        <div className="absolute inset-[-30%] rounded-full bg-[radial-gradient(circle,rgba(61,107,255,0.25),transparent_60%)] blur-2xl" />
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_110%,rgba(168,85,247,0.12),transparent_55%)]" />
    </div>
  )
}
