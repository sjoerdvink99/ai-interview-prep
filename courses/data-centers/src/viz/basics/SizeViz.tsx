import { useState } from 'react'
import { HOME_AVG_KW, fmtPower } from '../../lib/facility'
import { Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const SITES = {
  'server room': { mw: 1, x: 334, text: 'A room or small hall inside a company. The size of 1 MW is an example.' },
  conventional: { mw: 20, x: 284, text: 'A normal data center of the kind most websites and companies use.' },
  'large AI site': { mw: 100, x: 214, text: 'One hyperscale building or a small campus, full of AI computers.' },
  largest: { mw: 2000, x: 4, text: 'The largest site under construction in 2025, spread over many buildings.' },
} as const

type Site = keyof typeof SITES

const FLOOR = 206
const LARGEST_SIDE = 196
const side = (mw: number) => LARGEST_SIDE * Math.sqrt(mw / SITES.largest.mw)

export function SizeViz() {
  const [site, setSite] = useState<Site>('conventional')
  const { mw, text } = SITES[site]
  const homes = Math.round((mw * 1000) / HOME_AVG_KW / 100) * 100

  return (
    <Figure
      caption="The area of each square is the power of the site, drawn to scale. Homes are average US homes."
      controls={
        <>
          <Segmented options={Object.keys(SITES) as Site[]} value={site} onChange={setSite} />
          <Readout label="power" value={fmtPower(mw * 1000)} color={C.amber} />
          <Readout label="kettles of 2 kW" value={(mw * 500).toLocaleString('en-US')} />
          <Readout label="homes" value={homes.toLocaleString('en-US')} />
          <Divider />
          <span>{text}</span>
        </>
      }
    >
      <svg viewBox="0 0 360 232" role="img" aria-label={`Four squares. The ${site} site draws ${fmtPower(mw * 1000)}`}>
        <line x1={0} x2={360} y1={FLOOR} y2={FLOOR} stroke={C.muted} />
        {(Object.keys(SITES) as Site[]).map((name) => {
          const { mw: power, x } = SITES[name]
          const size = side(power)
          return (
            <g key={name} className="clickable" onClick={() => setSite(name)}>
              <rect x={x} y={FLOOR - size} width={size} height={size} rx={2} fill={C.amber} opacity={name === site ? 0.9 : 0.35} />
              <text
                className="viz-text"
                x={x + size / 2}
                y={FLOOR + 18}
                textAnchor="middle"
                style={{ fill: name === site ? C.ink : C.muted }}
              >
                {power >= 1000 ? `${power / 1000} GW` : `${power} MW`}
              </text>
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
