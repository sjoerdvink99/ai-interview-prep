import { useState } from 'react'
import { heatPump } from '../../lib/heat-reuse'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { heatColor, Pointer } from './shared'

const TOWNS = [
  { value: '35', label: 'floors, 35 °C' },
  { value: '50', label: 'new pipes, 50 °C' },
  { value: '72', label: 'old pipes, 72 °C' },
] as const
type Town = (typeof TOWNS)[number]['value']

const HEAT_MW = 10
const y = (celsius: number) => 212 - celsius * 2.2
const shade = (celsius: number) => heatColor((celsius - 15) / 50)

export function HeatPumpViz() {
  const [source, setSource] = useState(27)
  const [town, setTown] = useState<Town>('72')
  const needed = Number(town)
  const { lift, cop, electricity, delivered } = heatPump(source, needed)
  const direct = electricity === 0

  return (
    <Figure
      caption="Height is temperature. A heat pump works like an elevator for heat. The model reaches half of the best result physics allows and needs 5 °C at each heat exchanger. Both are simplifications."
      controls={
        <>
          <Slider
            label="heat from the data center (°C)"
            value={source}
            onChange={setSource}
            min={20}
            max={60}
            step={1}
            digits={0}
            color={C.rose}
          />
          <ControlLabel>What the town needs</ControlLabel>
          <Segmented options={[...TOWNS]} value={town} onChange={setTown} />
          <Divider />
          <Readout label="lift" value={direct ? 'none' : `${Math.max(0, lift)} °C`} />
          <Readout label="heat per unit of electricity" value={direct ? 'no heat pump' : cop.toFixed(1)} />
          <Readout label="electricity for 10 MW" value={`${(HEAT_MW * electricity).toFixed(1)} MW`} color={C.amber} />
          <Readout label="heat the town gets" value={`${(HEAT_MW * delivered).toFixed(1)} MW`} color={C.rose} />
        </>
      }
    >
      <svg viewBox="0 0 360 244" role="img" aria-label={`Heat of ${source} degrees for a town that needs ${needed} degrees`}>
        {[20, 40, 60, 80].map((t) => (
          <g key={t}>
            <line x1={38} x2={352} y1={y(t)} y2={y(t)} stroke={C.faint} strokeDasharray="3 5" />
            <text className="viz-text" x={32} y={y(t) + 4} textAnchor="end">
              {t} °C
            </text>
          </g>
        ))}
        <rect x={48} y={y(source)} width={84} height={212 - y(source)} fill={shade(source)} opacity={0.3} />
        <line x1={48} x2={132} y1={y(source)} y2={y(source)} stroke={shade(source)} strokeWidth={5} />
        <rect x={262} y={y(needed)} width={84} height={212 - y(needed)} fill={shade(needed)} opacity={0.3} />
        <line x1={262} x2={346} y1={y(needed)} y2={y(needed)} stroke={shade(needed)} strokeWidth={5} />

        <rect x={62} y={172} width={56} height={40} fill="var(--surface)" stroke={C.ink} strokeWidth={2} />
        {[70, 84, 98].map((x) => (
          <rect key={x} x={x} y={179} width={10} height={33} fill={C.violet} opacity={0.6} />
        ))}
        {[272, 308].map((x) => (
          <path key={x} d={`M${x} 212V190L${x + 14} 178L${x + 28} 190V212Z`} fill="var(--surface)" stroke={C.ink} strokeWidth={2} />
        ))}
        <line x1={38} x2={352} y1={212} y2={212} stroke={C.muted} />

        <Pointer
          color={C.rose}
          width={6}
          points={[
            [134, y(source)],
            [198, y(source)],
            [198, y(needed)],
            [260, y(needed)],
          ]}
        />
        {!direct && (
          <>
            <circle cx={198} cy={(y(source) + y(needed)) / 2} r={15} fill="var(--surface)" stroke={C.amber} strokeWidth={4} />
            <path d="M2 -9L-6 2H0L-2 9L6 -2H0Z" transform={`translate(198 ${(y(source) + y(needed)) / 2})`} fill={C.amber} />
          </>
        )}
        <text className="viz-text" x={90} y={230} textAnchor="middle">
          data center
        </text>
        <text className="viz-text" x={304} y={230} textAnchor="middle">
          town
        </text>
        <text className="viz-text" x={198} y={230} textAnchor="middle" style={{ fill: C.ink }}>
          {direct ? 'just a pipe' : 'heat pump'}
        </text>
      </svg>
    </Figure>
  )
}
