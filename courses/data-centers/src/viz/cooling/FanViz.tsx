import { useState } from 'react'
import { fanPower, sharedFans } from '../../lib/airflow'
import { linspace, range } from '@core/lib/math'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const COUNTS = ['1', '2', '3', '4'] as const
const RATED_KW = 5
const W = 360
const H = 252
const R = 32
const x = (speed: number) => 46 + speed * 296
const y = (power: number) => 226 - power * 104
const curve = linspace(0, 1, 60)
  .map((s, i) => `${i ? 'L' : 'M'}${x(s).toFixed(1)} ${y(fanPower(s)).toFixed(1)}`)
  .join('')
const blade = (angle: number, cx: number, cy: number) => (
  <ellipse key={angle} cx={cx} cy={cy - 13} rx={6} ry={12} transform={`rotate(${angle} ${cx} ${cy})`} fill={C.muted} opacity={0.6} />
)

export function FanViz() {
  const [count, setCount] = useState<(typeof COUNTS)[number]>('1')
  const [air, setAir] = useState(100)
  const fans = Number(count)
  const { speed, each, total } = sharedFans(air / 100, fans)
  const ring = 2 * Math.PI * R

  return (
    <Figure
      caption="Four fans in a cooling unit, each using an invented 5 kW at full speed. The blue ring shows how fast a fan turns. The curve shows how much power one fan needs at each speed."
      controls={
        <>
          <ControlLabel>Fans that share the work</ControlLabel>
          <Segmented options={COUNTS} value={count} onChange={setCount} />
          <Slider
            label="air needed (% of one full fan)"
            value={air}
            onChange={setAir}
            min={20}
            max={100}
            step={5}
            digits={0}
            color={C.blue}
          />
          <Divider />
          <Readout label="speed of each fan" value={`${Math.round(speed * 100)}%`} color={C.blue} />
          <Readout label="power of each fan" value={`${(each * RATED_KW).toFixed(2)} kW`} />
          <Readout label="power of all fans" value={`${(total * RATED_KW).toFixed(2)} kW`} color={C.amber} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${fans} fans at ${Math.round(speed * 100)} percent speed`}>
        {range(4).map((i) => {
          const cx = 48 + i * 88
          const on = i < fans
          return (
            <g key={i} opacity={on ? 1 : 0.3}>
              <circle cx={cx} cy={44} r={R} fill="var(--surface-2)" stroke={C.faint} strokeWidth={6} />
              {[0, 72, 144, 216, 288].map((angle) => blade(angle, cx, 44))}
              <circle cx={cx} cy={44} r={5} fill={C.ink} />
              {on && (
                <circle
                  cx={cx}
                  cy={44}
                  r={R}
                  fill="none"
                  stroke={C.blue}
                  strokeWidth={6}
                  strokeDasharray={`${ring * speed} ${ring}`}
                  transform={`rotate(-90 ${cx} 44)`}
                />
              )}
              <text className="viz-text" x={cx} y={98} textAnchor="middle">
                {on ? `${(each * RATED_KW).toFixed(2)} kW` : 'off'}
              </text>
            </g>
          )
        })}
        <path d={`M${x(0)} ${y(1)}V${y(0)}H${x(1)}`} fill="none" stroke={C.muted} />
        <path d={curve} fill="none" stroke={C.amber} strokeWidth={3} />
        <path d={`M${x(speed)} ${y(0)}V${y(each)}H${x(0)}`} fill="none" stroke={C.blue} strokeWidth={1.5} strokeDasharray="4 4" />
        <circle cx={x(speed)} cy={y(each)} r={6} fill={C.blue} stroke="var(--surface)" strokeWidth={2} />
        <text className="viz-text" x={40} y={y(1) + 8} textAnchor="end">
          5 kW
        </text>
        <text className="viz-text" x={40} y={y(0)} textAnchor="end">
          0
        </text>
        <text className="viz-text" x={x(0)} y={244}>
          stopped
        </text>
        <text className="viz-text" x={x(0.5)} y={244} textAnchor="middle">
          half speed
        </text>
        <text className="viz-text" x={x(1)} y={244} textAnchor="end">
          full speed
        </text>
      </svg>
    </Figure>
  )
}
