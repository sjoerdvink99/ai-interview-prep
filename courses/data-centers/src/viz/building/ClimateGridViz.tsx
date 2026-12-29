import { useState } from 'react'
import { CLIMATES, COOLINGS, planSite, type Cooling } from '../../lib/design'
import { Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const MEASURES = {
  pue: { label: 'PUE', color: C.amber, low: 1.05, high: 1.55 },
  water: { label: 'water on site', color: C.blue, low: 0, high: 2300 },
} as const

type Measure = keyof typeof MEASURES

const COOLING_KEYS = Object.keys(COOLINGS) as Cooling[]
const LEFT = 98
const COL = 86
const ROW = 42
const TOP = 30

export function ClimateGridViz() {
  const [measure, setMeasure] = useState<Measure>('pue')
  const { color, low, high } = MEASURES[measure]
  return (
    <figure className="figure">
      <Segmented
        options={(Object.keys(MEASURES) as Measure[]).map((key) => ({ value: key, label: MEASURES[key].label }))}
        value={measure}
        onChange={setMeasure}
      />
      <div className="figure-canvas" style={{ marginTop: 14 }}>
        <svg viewBox="0 0 360 204" role="img" aria-label={`${MEASURES[measure].label} for each climate and cooling design`}>
          {COOLING_KEYS.map((cooling, c) => (
            <text key={cooling} className="viz-text" x={LEFT + COL * (c + 0.5)} y={18} textAnchor="middle">
              {COOLINGS[cooling].label}
            </text>
          ))}
          {CLIMATES.map((climate, r) => (
            <g key={climate}>
              <text className="viz-text" x={LEFT - 8} y={TOP + ROW * (r + 0.5) + 4} textAnchor="end">
                {climate}
              </text>
              {COOLING_KEYS.map((cooling, c) => {
                const plan = planSite({ itMW: 100, climate, cooling, redundancy: 'n1', grid: 'us' })
                const value = measure === 'pue' ? plan.pue : plan.siteWater / 1e6
                const share = Math.max(0, Math.min(1, (value - low) / (high - low)))
                return (
                  <g key={cooling}>
                    <rect
                      x={LEFT + COL * c + 2}
                      y={TOP + ROW * r + 2}
                      width={COL - 4}
                      height={ROW - 4}
                      rx={5}
                      fill={`color-mix(in srgb, ${color} ${Math.round(6 + share * 60)}%, var(--surface))`}
                    />
                    <text className="viz-word" x={LEFT + COL * (c + 0.5)} y={TOP + ROW * (r + 0.5) + 5} textAnchor="middle" fill={C.ink}>
                      {measure === 'pue' ? value.toFixed(2) : Math.round(value)}
                    </text>
                  </g>
                )
              })}
            </g>
          ))}
        </svg>
      </div>
      <figcaption>
        The planner&apos;s results for a site with 100 MW of computers and N+1 spares. Darker is worse. Water is in million liters a year.
      </figcaption>
    </figure>
  )
}
