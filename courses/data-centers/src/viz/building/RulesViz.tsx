import { useState, type CSSProperties } from 'react'
import { PLACES, rulesFor, type Place, type RuleStatus } from '../../lib/building'
import { ControlLabel, Figure, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const SIZES = [0.1, 0.2, 0.3, 0.4, 0.5, 1, 2, 5, 10, 20, 50, 70, 75, 100, 200, 500, 1000]

const COLORS: Record<RuleStatus, string> = {
  'in force': C.aqua,
  'in force, details to come': C.amber,
  'decided, not yet in force': C.amber,
  'does not apply': C.muted,
}

const label = (mw: number) => (mw < 1 ? `${mw * 1000} kW` : `${mw} MW`)

export function RulesViz() {
  const [place, setPlace] = useState<Place>('Germany')
  const [step, setStep] = useState(SIZES.indexOf(20))
  const mw = SIZES[step]
  const rules = rulesFor(place, mw)
  const halls = 1 + Math.floor((step / (SIZES.length - 1)) * 7)

  return (
    <Figure
      caption="Which of the rules in this lesson would touch a new data center, as of December 29, 2026. It covers only these rules and is no legal advice. For simplicity one size stands for both the computers and the grid connection."
      controls={
        <>
          <ControlLabel>Where</ControlLabel>
          <Segmented options={PLACES} value={place} onChange={setPlace} />
          <label className="slider" style={{ '--accent': C.amber } as CSSProperties}>
            <span className="slider-head">
              size of the site
              <output>{label(mw)}</output>
            </span>
            <input type="range" min={0} max={SIZES.length - 1} step={1} value={step} onChange={(e) => setStep(Number(e.target.value))} />
          </label>
        </>
      }
    >
      <div className="figure-stack" style={{ width: '100%', display: 'grid', gap: 10 }}>
        <svg
          viewBox="0 0 360 62"
          role="img"
          aria-label={`A data center of ${label(mw)} in ${place}`}
          style={{ width: '100%', maxWidth: 520 }}
        >
          <line x1={4} x2={356} y1={56} y2={56} stroke={C.muted} strokeWidth={2} />
          {Array.from({ length: halls }, (_, i) => (
            <g key={i}>
              <rect x={10 + i * 43} y={24} width={38} height={32} fill="var(--surface-2)" stroke={C.ink} strokeWidth={1.5} />
              <rect x={16 + i * 43} y={16} width={10} height={8} fill={C.blue} />
              <rect x={31 + i * 43} y={16} width={10} height={8} fill={C.blue} />
              {[0, 1, 2].map((r) => (
                <rect key={r} x={16 + i * 43 + r * 10} y={34} width={6} height={22} fill={C.violet} opacity={0.7} />
              ))}
            </g>
          ))}
        </svg>
        {rules.map((rule) => (
          <div
            key={rule.name}
            style={{
              borderLeft: `4px solid ${COLORS[rule.status]}`,
              background: 'var(--surface-2)',
              borderRadius: 6,
              padding: '8px 12px',
              fontSize: 14,
              lineHeight: 1.5,
              opacity: rule.status === 'does not apply' ? 0.75 : 1,
            }}
          >
            <strong>{rule.name}</strong>
            <div style={{ color: COLORS[rule.status], fontSize: 13 }}>{rule.status}</div>
            {rule.text}
          </div>
        ))}
      </div>
    </Figure>
  )
}
