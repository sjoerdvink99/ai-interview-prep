import { useState } from 'react'
import { BATTERIES, batteryKWh } from '../../lib/power'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const KINDS = [
  { value: 'lead', label: 'lead-acid' },
  { value: 'lithium', label: 'lithium-ion' },
] as const
type Kind = (typeof KINDS)[number]['value']
const SPACE_M2 = 12.5
const SPACES = 12
const MAX_MINUTES = 15
const START_MINUTES = 0.5
const x = (minutes: number) => 12 + (minutes / MAX_MINUTES) * 336

export function BatterySizeViz() {
  const [kind, setKind] = useState<Kind>('lead')
  const [mw, setMw] = useState(1)
  const [minutes, setMinutes] = useState(6)
  const { kgPerKWh, m2PerKWh, years } = BATTERIES[kind]
  const kwh = batteryKWh(mw * 1000, minutes)
  const area = kwh * m2PerKWh
  const spaces = area / SPACE_M2

  return (
    <Figure
      caption="Floor taken by the batteries, laid out on parking spaces of 12.5 m². Weight and floor area are scaled from one Schneider Electric example of 1 MW for 6 minutes, so treat them as estimates."
      controls={
        <>
          <ControlLabel>Battery type</ControlLabel>
          <Segmented options={[...KINDS]} value={kind} onChange={setKind} />
          <Slider label="load (MW)" value={mw} onChange={setMw} min={0.5} max={10} step={0.5} digits={1} color={C.violet} />
          <Slider
            label="minutes to bridge"
            value={minutes}
            onChange={setMinutes}
            min={1}
            max={MAX_MINUTES}
            step={1}
            digits={0}
            color={C.aqua}
          />
          <Divider />
          <Readout label="energy needed" value={`${Math.round(kwh).toLocaleString('en-US')} kWh`} color={C.aqua} />
          <Readout label="weight" value={`${((kwh * kgPerKWh) / 1000).toFixed(1)} tons`} />
          <Readout label="floor area" value={`${area.toFixed(1)} m²`} />
          <Readout label="service life" value={`${years} years`} />
        </>
      }
    >
      <svg viewBox="0 0 360 250" role="img" aria-label={`The batteries fill ${spaces.toFixed(1)} parking spaces`}>
        {Array.from({ length: SPACES }, (_, i) => {
          const left = 12 + (i % 6) * 56
          const top = 8 + Math.floor(i / 6) * 86
          const share = Math.min(1, Math.max(0, spaces - i))
          return (
            <g key={i}>
              <rect x={left + 4} y={top + 80 - 76 * share} width={48} height={76 * share} fill={C.aqua} opacity={0.6} />
              <path d={`M${left} ${top}V${top + 80}H${left + 56}V${top}`} fill="none" stroke={C.muted} strokeWidth={1.5} />
            </g>
          )
        })}
        <text className="viz-text" x={12} y={202}>
          battery lasts {minutes} min
        </text>
        <rect x={12} y={210} width={336} height={14} rx={3} fill="var(--surface-2)" />
        <rect x={12} y={210} width={x(minutes) - 12} height={14} rx={3} fill={C.aqua} opacity={0.6} />
        <line x1={x(START_MINUTES)} x2={x(START_MINUTES)} y1={206} y2={234} stroke={C.amber} strokeWidth={3} />
        <text className="viz-text" x={x(START_MINUTES) + 6} y={240}>
          a generator that starts well takes over here
        </text>
      </svg>
    </Figure>
  )
}
