import { useState } from 'react'
import { staffNeeded } from '../../lib/operations'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const SHIFT_NAMES = ['day', 'evening', 'night']
const COLORS = [C.blue, C.orange, C.aqua, C.violet, C.rose, C.amber]
const LEFT = 56
const COL = 43
const ROW = 42
const TOP = 24

const Person = ({ x, y, color, share = 1 }: { x: number; y: number; color: string; share?: number }) => (
  <g fill={color} opacity={share}>
    <circle cx={x} cy={y} r={4.5} />
    <path d={`M${x - 7} ${y + 17}v-5a7 6 0 0 1 14 0v5Z`} />
  </g>
)

export function ShiftsViz() {
  const [perShift, setPerShift] = useState(1)
  const [away, setAway] = useState(15)
  const exact = staffNeeded(perShift, 40, away / 100)
  const people = Math.ceil(exact - 1e-9)
  const hours = 40 * (1 - away / 100)
  const owner = (slot: number) => Math.floor((slot * 8) / hours + 1e-9) % people
  const colorOf = (person: number) => COLORS[person % COLORS.length]
  const perRow = 16

  return (
    <Figure
      caption="One week of eight-hour shifts. Each figure is one person at work, and each color is one employee with a 40-hour contract. With more than six employees the colors repeat."
      controls={
        <>
          <Slider
            label="people on site at any time"
            value={perShift}
            onChange={setPerShift}
            min={1}
            max={4}
            step={1}
            digits={0}
            color={C.blue}
          />
          <Slider
            label="time away, sick or in training (%)"
            value={away}
            onChange={setAway}
            min={0}
            max={30}
            step={5}
            digits={0}
            color={C.orange}
          />
          <Divider />
          <Readout label="hours to cover each week" value={168 * perShift} />
          <Readout label="hours one person covers" value={hours.toFixed(0)} />
          <Readout label="people to hire" value={people} color={C.blue} />
        </>
      }
    >
      <svg viewBox="0 0 360 260" role="img" aria-label={`${perShift} people on site at any time takes ${people} employees`}>
        {DAY_NAMES.map((day, d) => (
          <text key={day} className="viz-text" x={LEFT + COL * (d + 0.5)} y={14} textAnchor="middle">
            {day}
          </text>
        ))}
        {SHIFT_NAMES.map((shift, s) => (
          <g key={shift}>
            <text className="viz-text" x={LEFT - 8} y={TOP + ROW * (s + 0.5) + 4} textAnchor="end">
              {shift}
            </text>
            {DAY_NAMES.map((day, d) => (
              <g key={day}>
                <rect
                  x={LEFT + COL * d + 1.5}
                  y={TOP + ROW * s + 1.5}
                  width={COL - 3}
                  height={ROW - 3}
                  rx={4}
                  fill={s === 2 ? `color-mix(in srgb, ${C.violet} 14%, var(--surface-2))` : 'var(--surface-2)'}
                />
                {Array.from({ length: perShift }, (_, p) => {
                  const small = perShift > 2
                  const slot = (d * 3 + s) * perShift + p
                  const scale = small ? 0.55 : perShift === 2 ? 0.85 : 1
                  const cx = LEFT + COL * (d + 0.5) + (small ? (p % 2 ? 9 : -9) : perShift === 2 ? (p ? 10 : -10) : 0)
                  const cy = TOP + ROW * (s + 0.5) + (small ? (p < 2 ? -10 : 9) : 0)
                  return (
                    <g key={p} transform={`translate(${cx} ${cy}) scale(${scale})`}>
                      <Person x={0} y={-7} color={colorOf(owner(slot))} />
                    </g>
                  )
                })}
              </g>
            ))}
          </g>
        ))}
        <text className="viz-text" x={8} y={176}>
          people to hire
        </text>
        {Array.from({ length: people }, (_, i) => (
          <Person key={i} x={18 + (i % perRow) * 21} y={194 + Math.floor(i / perRow) * 32} color={colorOf(i)} />
        ))}
      </svg>
    </Figure>
  )
}
