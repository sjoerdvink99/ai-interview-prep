import { useState } from 'react'
import { current } from '../../lib/electricity'
import { copperSide } from '../../lib/power'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const BASE = 126
const fmt = (value: number) => `${Math.round(value).toLocaleString('en-US')} A`

export function BusbarViz() {
  const [kw, setKw] = useState(120)
  const low = current(kw * 1000, 54)
  const high = current(kw * 1000, 800)
  const bars = [
    { x: 64, side: copperSide(low), label: '54 V' },
    { x: 180, side: copperSide(high), label: '800 V' },
  ]

  return (
    <Figure
      caption="The copper you would see if you sawed through the bar, next to a bank card at the same scale. It assumes 2 amps for every square millimeter of copper, a number invented for this example."
      controls={
        <>
          <Slider label="power of the rack (kW)" value={kw} onChange={setKw} min={20} max={1000} step={20} digits={0} color={C.violet} />
          <Divider />
          <Readout label="current at 54 V" value={fmt(low)} color={C.amber} />
          <Readout label="current at 800 V" value={fmt(high)} color={C.aqua} />
          <Readout label="copper at 54 V" value={`${(low / high).toFixed(0)} times more`} />
        </>
      }
    >
      <svg
        viewBox="0 0 360 170"
        role="img"
        aria-label={`At ${kw} kilowatts the 54 volt bar is ${bars[0].side.toFixed(0)} millimeters wide and the 800 volt bar ${bars[1].side.toFixed(0)}`}
      >
        {bars.map(({ x, side, label }) => (
          <g key={label}>
            <rect x={x - side / 2} y={BASE - side} width={side} height={side} rx={1.5} fill={C.orange} opacity={0.75} />
            <text className="viz-text" x={x} y={BASE + 18} textAnchor="middle">
              {label}
            </text>
            <text className="viz-text" x={x} y={BASE + 34} textAnchor="middle">
              {side.toFixed(0)} mm wide
            </text>
          </g>
        ))}
        <rect x={250} y={BASE - 54} width={86} height={54} rx={4} fill="none" stroke={C.muted} strokeWidth={2} />
        <rect x={250} y={BASE - 44} width={86} height={11} fill={C.muted} opacity={0.5} />
        <text className="viz-text" x={293} y={BASE + 18} textAnchor="middle">
          bank card
        </text>
        <text className="viz-text" x={293} y={BASE + 34} textAnchor="middle">
          86 mm wide
        </text>
      </svg>
    </Figure>
  )
}
