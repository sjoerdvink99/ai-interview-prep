import { useState } from 'react'
import { DAYS, vibration, watchFan, WEAR_STARTS } from '../../lib/operations'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const TOP = 84
const BOTTOM = 218
const LEFT = 34
const RIGHT = 350
const MAX = 10
const x = (day: number) => LEFT + (day / DAYS) * (RIGHT - LEFT)
const y = (value: number) => BOTTOM - (value / MAX) * (BOTTOM - TOP)

function Fan({ cx, cy, r, shake }: { cx: number; cy: number; r: number; shake: number }) {
  return (
    <g>
      {shake > 0 && (
        <g fill="none" stroke={C.rose} strokeWidth={2} opacity={shake}>
          <path d={`M${cx - r - 8} ${cy - 12}q-6 12 0 24M${cx + r + 8} ${cy - 12}q6 12 0 24`} />
        </g>
      )}
      <circle cx={cx} cy={cy} r={r} fill="var(--surface-2)" stroke={C.muted} strokeWidth={2} />
      {[0, 72, 144, 216, 288].map((turn) => (
        <path
          key={turn}
          d={`M${cx} ${cy}q${r * 0.2} ${-r * 0.65} ${r * 0.62} ${-r * 0.55}q${-r * 0.1} ${r * 0.5} ${-r * 0.62} ${r * 0.55}`}
          transform={`rotate(${turn} ${cx} ${cy})`}
          fill={C.blue}
          opacity={0.8}
        />
      ))}
      <circle cx={cx} cy={cy} r={4} fill={C.ink} />
    </g>
  )
}

export function FanViz() {
  const [limit, setLimit] = useState(6)
  const { falseAlarms, firstDay, warningDays } = watchFan(limit)

  return (
    <Figure
      caption="How hard a cooling fan shakes on each of 90 days. Its bearing starts to wear on day 60 and breaks on day 90. Every dot above the line sets off an alarm. The readings are invented."
      controls={
        <>
          <Slider
            label="alarm above (mm per second)"
            value={limit}
            onChange={setLimit}
            min={2}
            max={9}
            step={0.5}
            digits={1}
            color={C.rose}
          />
          <Divider />
          <Readout label="false alarms" value={falseAlarms} color={C.orange} />
          <Readout label="first real alarm" value={firstDay === null ? 'never' : `day ${firstDay}`} color={C.rose} />
          <Readout label="days left to act" value={warningDays} color={C.aqua} />
        </>
      }
    >
      <svg
        viewBox="0 0 360 250"
        role="img"
        aria-label={`An alarm limit of ${limit} gives ${falseAlarms} false alarms and ${warningDays} days of warning`}
      >
        <Fan cx={70} cy={36} r={26} shake={0} />
        <text className="viz-text" x={108} y={40}>
          healthy
        </text>
        <Fan cx={256} cy={36} r={26} shake={1} />
        <text className="viz-text" x={300} y={40}>
          worn
        </text>
        <rect x={x(WEAR_STARTS)} y={TOP} width={x(DAYS) - x(WEAR_STARTS)} height={BOTTOM - TOP} fill={C.rose} opacity={0.08} />
        <line x1={LEFT} x2={RIGHT} y1={BOTTOM} y2={BOTTOM} stroke={C.faint} />
        {[0, 5, 10].map((value) => (
          <text key={value} className="viz-text" x={LEFT - 8} y={y(value) + 4} textAnchor="end">
            {value}
          </text>
        ))}
        {vibration.map((value, day) => (
          <circle
            key={day}
            cx={x(day)}
            cy={y(value)}
            r={value > limit ? 3.4 : 2.2}
            fill={value <= limit ? C.muted : day <= WEAR_STARTS ? C.orange : C.rose}
          />
        ))}
        <line x1={LEFT} x2={RIGHT} y1={y(limit)} y2={y(limit)} stroke={C.rose} strokeWidth={2} strokeDasharray="6 4" />
        {[0, 30, 60, 90].map((day) => (
          <text key={day} className="viz-text" x={x(day)} y={BOTTOM + 20} textAnchor={day === 90 ? 'end' : 'middle'}>
            {day === 0 ? 'day 0' : day}
          </text>
        ))}
      </svg>
    </Figure>
  )
}
