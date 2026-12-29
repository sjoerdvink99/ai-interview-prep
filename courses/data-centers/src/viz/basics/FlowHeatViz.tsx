import { useId, useState } from 'react'
import { fmtPower } from '../../lib/facility'
import { waterHeat } from '../../lib/heat'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const MAX_FLOW = 200
const MAX_RISE = 30
const COLD = 20

export function FlowHeatViz() {
  const gradient = useId()
  const [flow, setFlow] = useState(60)
  const [rise, setRise] = useState(10)
  const kw = waterHeat(flow, rise)
  const width = 12 + (flow / MAX_FLOW) * 52

  return (
    <Figure
      caption="Water flows through a pipe past something hot. A wider stream means more water per minute. A deeper rose means a warmer end."
      controls={
        <>
          <Slider
            label="water (liters per minute)"
            value={flow}
            onChange={setFlow}
            min={4}
            max={MAX_FLOW}
            step={4}
            digits={0}
            color={C.blue}
          />
          <Slider label="degrees warmer" value={rise} onChange={setRise} min={2} max={MAX_RISE} step={1} digits={0} color={C.rose} />
          <Divider />
          <Readout label="heat carried away" value={fmtPower(kw)} color={C.rose} />
          <Readout label="kettles of 2 kW" value={(kw / 2).toFixed(0)} />
        </>
      }
    >
      <svg viewBox="0 0 360 190" role="img" aria-label={`${flow} liters per minute warming by ${rise} degrees carries ${fmtPower(kw)}`}>
        <defs>
          <linearGradient id={gradient}>
            <stop offset="35%" stopColor="var(--c5)" stopOpacity={0} />
            <stop offset="65%" stopColor="var(--c5)" stopOpacity={0.25 + 0.75 * (rise / MAX_RISE)} />
          </linearGradient>
        </defs>
        <rect x={0} y={80 - width / 2} width={360} height={width} fill={C.blue} opacity={0.55} />
        <rect x={0} y={80 - width / 2} width={360} height={width} fill={`url(#${gradient})`} />
        <path d="M0 44H360M0 116H360" stroke={C.ink} strokeWidth={3} />
        <rect x={126} y={118} width={108} height={28} rx={4} fill={C.violet} opacity={0.7} />
        {[150, 180, 210].map((x) => (
          <path key={x} d={`M${x} 140V124M${x - 5} 131L${x} 122L${x + 5} 131`} fill="none" stroke="var(--surface)" strokeWidth={2.5} />
        ))}
        <text className="viz-text" x={180} y={166} textAnchor="middle">
          hot computers
        </text>
        <text className="viz-text" x={4} y={30}>
          in at {COLD} °C
        </text>
        <text className="viz-text" x={356} y={30} textAnchor="end">
          out at {COLD + rise} °C
        </text>
      </svg>
    </Figure>
  )
}
