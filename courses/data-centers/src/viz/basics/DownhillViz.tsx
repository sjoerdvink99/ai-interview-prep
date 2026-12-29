import { useState } from 'react'
import { flowsOutside } from '../../lib/heat'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const FLOOR = 190
const y = (celsius: number) => 146 - celsius * 2
const GAP = 14

export function DownhillViz() {
  const [water, setWater] = useState(45)
  const [outside, setOutside] = useState(30)
  const free = flowsOutside(water, outside)
  const [from, to] = [y(water), y(outside)]
  const slope = (Math.atan2(to - from, 120) * 180) / Math.PI
  const length = Math.hypot(120, to - from) - 2 * GAP

  return (
    <Figure
      caption="Height is temperature. The ball is heat that must get from the water to the air outside. It rolls down by itself. To go up it needs a machine that uses electricity."
      controls={
        <>
          <Slider
            label="water from the computers (°C)"
            value={water}
            onChange={setWater}
            min={10}
            max={60}
            step={1}
            digits={0}
            color={C.blue}
          />
          <Slider label="air outside (°C)" value={outside} onChange={setOutside} min={-10} max={45} step={1} digits={0} color={C.aqua} />
          <Divider />
          <Readout label="height difference" value={`${water - outside} degrees`} />
          <Readout label="heat leaves" value={free ? 'by itself' : 'with a machine'} color={free ? C.aqua : C.rose} />
        </>
      }
    >
      <svg
        viewBox="0 0 360 215"
        role="img"
        aria-label={`Water at ${water}, outside at ${outside}. Heat leaves ${free ? 'by itself' : 'only with a machine'}.`}
      >
        <path d={`M0 ${FLOOR}V${from}H120L240 ${to}H360V${FLOOR}Z`} fill={free ? C.aqua : C.rose} opacity={0.18} />
        <path d={`M0 ${from}H120L240 ${to}H360`} fill="none" stroke={C.ink} strokeWidth={2.5} />
        <circle cx={96} cy={from - 11} r={10} fill={C.rose} />
        <g transform={`translate(120 ${from}) rotate(${slope})`} fill="none" stroke={free ? C.aqua : C.rose} strokeWidth={3}>
          <path d={`M${GAP} -10H${GAP + length}`} strokeDasharray={free ? undefined : '4 6'} />
          <path d={`M${GAP + length - 9} -16L${GAP + length} -10L${GAP + length - 9} -4`} />
        </g>
        <text className="viz-text" x={6} y={from + 18}>
          water {water} °C
        </text>
        <text className="viz-text" x={354} y={to + 18} textAnchor="end">
          outside {outside} °C
        </text>
        <text className="viz-text" x={180} y={208} textAnchor="middle">
          {free ? 'downhill, for free' : 'uphill, costs electricity'}
        </text>
      </svg>
    </Figure>
  )
}
