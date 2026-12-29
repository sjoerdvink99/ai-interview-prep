import { useState } from 'react'
import { waterWarming } from '../../lib/heat'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const HEATER_KW = 2
const START = 20
const BOIL = 100
const FLOOR = 170
const VESSELS = [
  { name: 'cup', liters: 0.25, x: 22, width: 34, height: 36 },
  { name: 'kettle', liters: 1.5, x: 92, width: 56, height: 64 },
  { name: 'bath', liters: 150, x: 186, width: 164, height: 76 },
]

export function CupBathViz() {
  const [seconds, setSeconds] = useState(0)
  const rows = VESSELS.map((vessel) => ({
    ...vessel,
    temperature: Math.min(BOIL, START + waterWarming(HEATER_KW, seconds, vessel.liters)),
  }))

  return (
    <Figure
      caption="Three amounts of water, each with the same 2 kW heater. All start at 20 °C. Heat that escapes to the room is left out."
      controls={
        <>
          <Slider
            label="seconds with the heater on"
            value={seconds}
            onChange={setSeconds}
            min={0}
            max={300}
            step={6}
            digits={0}
            color={C.rose}
          />
          <Divider />
          <Readout label="heat put into each" value={`${HEATER_KW * seconds} kJ`} color={C.rose} />
          {rows.map((row) => (
            <Readout
              key={row.name}
              label={`${row.name}, ${row.liters} liters`}
              value={`${row.temperature.toFixed(row.temperature < BOIL ? 1 : 0)} °C`}
            />
          ))}
        </>
      }
    >
      <svg
        viewBox="0 0 360 220"
        role="img"
        aria-label={rows.map((row) => `${row.name} at ${row.temperature.toFixed(0)} degrees`).join(', ')}
      >
        <line x1={0} x2={360} y1={FLOOR + 14} y2={FLOOR + 14} stroke={C.muted} />
        {rows.map((row) => {
          const top = FLOOR - row.height
          const heat = (row.temperature - START) / (BOIL - START)
          const middle = row.x + row.width / 2
          return (
            <g key={row.name}>
              <rect x={row.x} y={top + 8} width={row.width} height={row.height - 8} fill={C.blue} opacity={0.4 * (1 - heat)} />
              <rect x={row.x} y={top + 8} width={row.width} height={row.height - 8} fill={C.rose} opacity={0.6 * heat} />
              <path d={`M${row.x} ${top}V${FLOOR}H${row.x + row.width}V${top}`} fill="none" stroke={C.ink} strokeWidth={2.5} />
              <path
                d={`M${middle - 12} ${FLOOR + 8}l6 -4l6 4l6 -4l6 4`}
                fill="none"
                stroke={seconds ? C.rose : C.faint}
                strokeWidth={2.5}
              />
              {row.temperature >= BOIL && (
                <path d={`M${middle} ${top - 4}q-6 -7 0 -14t0 -14`} fill="none" stroke={C.muted} strokeWidth={2} />
              )}
              <text className="viz-text" x={middle} y={top - 38} textAnchor="middle" style={{ fill: C.ink }}>
                {row.temperature.toFixed(0)} °C
              </text>
              <text className="viz-text" x={middle} y={FLOOR + 34} textAnchor="middle">
                {row.name}
              </text>
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
