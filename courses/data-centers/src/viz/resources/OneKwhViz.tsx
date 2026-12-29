import { useState } from 'react'
import { GRIDS } from '../../lib/facility'
import { ControlLabel, Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type GridName = (typeof GRIDS)[number]['name']

const SHORT: Record<GridName, string> = {
  'Hydro / nuclear heavy': 'Hydro',
  'EU average': 'EU',
  'US average': 'US',
  'Coal heavy': 'Coal',
}

const DIRTIEST = Math.max(...GRIDS.map((g) => g.gPerKWh))
const MAX_RADIUS = 62

export function OneKwhViz() {
  const [name, setName] = useState<GridName>('Hydro / nuclear heavy')
  const grams = GRIDS.find((g) => g.name === name)!.gPerKWh
  const radius = Math.sqrt(grams / DIRTIEST) * MAX_RADIUS
  const hydro = SHORT[name] === 'Hydro'

  return (
    <Figure
      caption="Each grid makes the same 1 kWh. The area of the cloud shows the greenhouse gas that comes with it."
      controls={
        <>
          <ControlLabel>Electricity from</ControlLabel>
          <Segmented options={GRIDS.map((g) => ({ value: g.name, label: SHORT[g.name] }))} value={name} onChange={setName} />
          <Divider />
          <Readout label="for 1 kWh" value={`${grams} g`} color={C.muted} />
          <Readout label="compared with hydro" value={`${(grams / GRIDS[0].gPerKWh).toFixed(grams < 100 ? 0 : 1)}×`} />
        </>
      }
    >
      <svg viewBox="0 0 360 232" role="img" aria-label={`One kilowatt-hour from this grid emits ${grams} grams`}>
        <circle cx={96} cy={142 - radius} r={radius} fill={C.muted} opacity={0.45} />
        <text className="viz-text" x={96 + radius + 8} y={146 - radius} fontWeight={700}>
          {grams} g
        </text>
        {hydro ? (
          <>
            <path d="M20 160H70V206H20Z" fill={C.blue} opacity={0.4} />
            <path d="M70 150H90L122 206H70Z" fill="var(--surface-2)" stroke={C.ink} strokeWidth={2} strokeLinejoin="round" />
          </>
        ) : (
          <path
            d="M34 206V176H78L84 148H108L114 176H150V206Z"
            fill="var(--surface-2)"
            stroke={C.ink}
            strokeWidth={2}
            strokeLinejoin="round"
          />
        )}
        <path d="M156 192H262" stroke={C.amber} strokeWidth={4} />
        <text className="viz-text" x={209} y={182} textAnchor="middle">
          1 kWh
        </text>
        <rect x={268} y={152} width={80} height={54} rx={3} fill="var(--surface-2)" stroke={C.violet} strokeWidth={2} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={277 + i * 17} y={162} width={11} height={34} rx={1.5} fill={C.violet} opacity={0.6} />
        ))}
        <line x1={6} x2={354} y1={206} y2={206} stroke={C.muted} />
        <text className="viz-text" x={86} y={224} textAnchor="middle">
          power plants
        </text>
        <text className="viz-text" x={308} y={224} textAnchor="middle">
          data center
        </text>
      </svg>
    </Figure>
  )
}
