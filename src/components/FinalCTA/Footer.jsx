import { useStore } from '../../lib/store'
import { NAV_LINKS, SITE } from '../../lib/site'
import { navigateTo } from '../../lib/navigation'
import { Logo } from '../Navbar/Navbar'

const QUALITY_OPTIONS = [
  { id: 'auto', label: 'Auto' },
  { id: 'high', label: 'High' },
  { id: 'medium', label: 'Med' },
  { id: 'low', label: 'Low' },
]

function Segmented({ label, value, options, onChange, disabled }) {
  return (
    <div className="flex items-center gap-3">
      <span className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-white/35">{label}</span>
      <div className="flex rounded-full border border-white/10 p-0.5" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={value === o.id}
            disabled={disabled}
            onClick={() => onChange(o.id)}
            className={`rounded-full px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] transition-colors duration-300 disabled:opacity-40 ${
              value === o.id ? 'bg-white text-[#05050a]' : 'text-white/55 hover:text-white'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function Footer() {
  const quality = useStore((s) => s.quality)
  const setQuality = useStore((s) => s.setQuality)
  const reducedMotion = useStore((s) => s.reducedMotion)
  const setReducedMotion = useStore((s) => s.setReducedMotion)
  const noWebGL = useStore((s) => s.detectedTier === 'none')

  return (
    <footer className="relative border-t border-white/[0.07] bg-void/80 px-6 py-7 before:pointer-events-none before:absolute before:inset-x-0 before:-top-28 before:h-28 before:bg-gradient-to-t before:from-void/80 before:to-transparent md:px-[5.5vw] md:py-9">
      <div className="flex flex-col gap-6 md:gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2">
          <Logo />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">{SITE.tagline}</span>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-3">
          {NAV_LINKS.map((l) => (
            <button key={l.id} type="button" onClick={() => navigateTo(l.id)} className="group text-[13px] text-white/55 transition-colors hover:text-white">
              <span className="roll">
                <span>{l.label}</span>
                <span aria-hidden="true">{l.label}</span>
              </span>
            </button>
          ))}
        </nav>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Segmented label="Quality" value={quality} options={QUALITY_OPTIONS} onChange={setQuality} disabled={noWebGL} />
          <Segmented
            label="Motion"
            value={reducedMotion ? 'reduced' : 'full'}
            options={[
              { id: 'full', label: 'Full' },
              { id: 'reduced', label: 'Calm' },
            ]}
            onChange={(v) => setReducedMotion(v === 'reduced')}
          />
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3 border-t border-white/[0.05] pt-6 text-[11px] text-white/35 md:flex-row md:items-center md:justify-between">
        <span>
          © {SITE.year} GENESIS Studio — Real-time worlds, crafted with React Three Fiber.
        </span>
        <div className="flex items-center gap-6">
          <a href={SITE.repo} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">
            Source ↗
          </a>
          <button type="button" onClick={() => navigateTo('home')} className="transition-colors hover:text-white">
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  )
}
