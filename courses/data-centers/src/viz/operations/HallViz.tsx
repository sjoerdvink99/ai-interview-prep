import { useState } from 'react'
import { fillHall, HALL, RACKS, type Resource } from '../../lib/operations'
import { fmtPower } from '../../lib/facility'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const TANKS: { key: Resource; label: string; color: string }[] = [
  { key: 'space', label: 'space', color: C.muted },
  { key: 'power', label: 'power', color: C.amber },
  { key: 'cooling', label: 'cooling', color: C.blue },
  { key: 'ports', label: 'ports', color: C.aqua },
]
const COLUMNS = 40
const CELL = 8.6
const TANK_TOP = 86
const TANK_H = 104

export function HallViz() {
  const [ordinary, setOrdinary] = useState(100)
  const [ai, setAi] = useState(0)
  const { share, fullest, fits, unusedKW } = fillHall(ordinary, ai)
  const aiCells = ai * RACKS.ai.space

  return (
    <Figure
      caption="One hall seen from above, with 200 places on the floor. The four tanks show how much of each supply is in use. An ordinary rack takes 1 place, 8 kW and 24 network ports. An AI rack takes 2 places with its cooling unit, 120 kW and 72 ports. The hall is invented."
      controls={
        <>
          <Slider label="ordinary racks" value={ordinary} onChange={setOrdinary} min={0} max={200} step={1} digits={0} color={C.violet} />
          <Slider label="AI racks" value={ai} onChange={setAi} min={0} max={25} step={1} digits={0} color={C.rose} />
          <Divider />
          <Readout label="does it fit" value={fits ? 'yes' : 'no'} color={fits ? C.aqua : C.rose} />
          <Readout label="fullest" value={fullest} color={TANKS.find((tank) => tank.key === fullest)!.color} />
          <Readout label="power left over" value={fmtPower(Math.max(0, unusedKW))} color={C.amber} />
        </>
      }
    >
      <svg viewBox="0 0 360 236" role="img" aria-label={`${ordinary} ordinary racks and ${ai} AI racks. ${fullest} is the fullest supply.`}>
        <rect x={4} y={4} width={352} height={58} rx={4} fill="var(--surface-2)" stroke={C.muted} strokeWidth={1.5} />
        {Array.from({ length: HALL.space }, (_, i) => {
          const row = Math.floor(i / COLUMNS)
          const color = i < aiCells ? C.rose : i < aiCells + ordinary ? C.violet : null
          return (
            <rect
              key={i}
              x={8.5 + (i % COLUMNS) * CELL}
              y={9 + row * 10}
              width={CELL - 1.6}
              height={8}
              rx={1}
              fill={color ?? 'var(--surface)'}
              stroke={color ?? C.faint}
              strokeWidth={0.5}
            />
          )
        })}
        {TANKS.map(({ key, label, color }, i) => {
          const cx = 48 + i * 88
          const over = share[key] > 1
          const level = Math.min(1, share[key]) * TANK_H
          return (
            <g key={key}>
              <rect x={cx - 26} y={TANK_TOP} width={52} height={TANK_H} rx={6} fill="var(--surface-2)" />
              <rect x={cx - 26} y={TANK_TOP + TANK_H - level} width={52} height={level} rx={6} fill={over ? C.rose : color} opacity={0.8} />
              <rect
                x={cx - 26}
                y={TANK_TOP}
                width={52}
                height={TANK_H}
                rx={6}
                fill="none"
                stroke={key === fullest ? C.ink : C.faint}
                strokeWidth={key === fullest ? 2.5 : 1.5}
              />
              <text className="viz-text" x={cx} y={TANK_TOP + TANK_H + 18} textAnchor="middle">
                {label}
              </text>
              <text className="viz-word" x={cx} y={TANK_TOP + TANK_H + 36} textAnchor="middle" fill={over ? C.rose : C.ink}>
                {Math.round(share[key] * 100)}%
              </text>
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
