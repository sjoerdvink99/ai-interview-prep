import { useId, useState } from 'react'
import { range } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const MONTHS = 36
const LOG_MIN = 0
const LOG_MAX = 4
const BAND = [2, 5]

const MILESTONES = [
  { hours: 8, name: 'work day' },
  { hours: 40, name: 'work week' },
  { hours: 167, name: 'work month' },
  { hours: 2000, name: 'work year' },
]

const W = 460
const H = 310
const L = 44
const R = 10
const T = 14
const B = 30

const sx = (m: number) => L + (m / MONTHS) * (W - L - R)
const sy = (h: number) => T + ((LOG_MAX - Math.log10(Math.max(h, 10 ** LOG_MIN))) / (LOG_MAX - LOG_MIN)) * (H - T - B)

const monthsTo = (h0: number, target: number, doubling: number) => Math.max(0, doubling * Math.log2(target / h0))

const fmtMonths = (m: number) => (m <= 0 ? 'already' : m < 24 ? `${m.toFixed(0)} mo` : `${(m / 12).toFixed(1)} yr`)

export function TimeHorizonViz() {
  const clip = useId()
  const [h0, setH0] = useState(30)
  const [doubling, setDoubling] = useState(3.6)

  const at = (m: number, d: number) => h0 * 2 ** (m / d)
  const points = (d: number) => range(73).map((k) => [(k / 72) * MONTHS, at((k / 72) * MONTHS, d)] as [number, number])
  const toPath = (pts: [number, number][]) => pts.map(([m, h], i) => `${i ? 'L' : 'M'}${sx(m)},${sy(h)}`).join(' ')
  const fast = points(BAND[0])
  const slow = points(BAND[1])
  const band = `${toPath(fast)} ${slow
    .slice()
    .reverse()
    .map(([m, h]) => `L${sx(m)},${sy(h)}`)
    .join(' ')} Z`

  return (
    <Figure
      caption="The 50% time horizon: how long a task (measured by how long it takes a skilled human) an AI agent completes successfully half the time. Log scale: each grid line is 10× longer. The blue line extrapolates from today's value at your doubling time; the shaded band spans doubling times of 2 to 5 months, roughly the 95% interval METR reported in November 2026. The starting value is an approximate placeholder, not a measurement: METR's own late-2026 figures for frontier models were in the tens of hours with very wide error bars."
      controls={
        <>
          <Formula>{'h(t) = h_0 \\cdot 2^{\\,t / d}, \\quad t^* = d \\log_2 \\frac{h^*}{h_0}'}</Formula>
          <Slider label="h_0\ \text{(today, hours)}" value={h0} onChange={setH0} min={2} max={100} step={1} digits={0} color={C.blue} />
          <Slider
            label="d\ \text{(doubling, months)}"
            value={doubling}
            onChange={setDoubling}
            min={1.5}
            max={12}
            step={0.1}
            digits={1}
            color={C.blue}
          />
          <Divider />
          {MILESTONES.map((m) => (
            <Readout
              key={m.name}
              label={`\\text{${m.name} (${m.hours} h)}`}
              value={`${fmtMonths(monthsTo(h0, m.hours, doubling))} (${fmtMonths(monthsTo(h0, m.hours, BAND[0]))}–${fmtMonths(monthsTo(h0, m.hours, BAND[1]))})`}
              color={m.hours === 167 ? C.amber : undefined}
            />
          ))}
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        <clipPath id={clip}>
          <rect x={L} y={T} width={W - L - R} height={H - T - B} />
        </clipPath>
        {range(LOG_MAX - LOG_MIN + 1).map((k) => {
          const h = 10 ** (LOG_MIN + k)
          return (
            <g key={k}>
              <line x1={L} x2={W - R} y1={sy(h)} y2={sy(h)} stroke={C.faint} strokeDasharray="2 4" />
              <text className="viz-text" x={L - 6} y={sy(h) + 4} textAnchor="end" fill={C.muted}>
                {h >= 1000 ? `${h / 1000}k h` : `${h} h`}
              </text>
            </g>
          )
        })}
        {[0, 12, 24, 36].map((m) => (
          <text
            key={m}
            className="viz-text"
            x={sx(m)}
            y={H - 8}
            textAnchor={m === 0 ? 'start' : m === MONTHS ? 'end' : 'middle'}
            fill={C.muted}
          >
            {m === 0 ? 'today' : `+${m / 12} yr`}
          </text>
        ))}
        <path d={band} clipPath={`url(#${clip})`} fill={C.blue} opacity={0.12} />
        {MILESTONES.map((m) => (
          <g key={m.name}>
            <line x1={L} x2={W - R} y1={sy(m.hours)} y2={sy(m.hours)} stroke={C.amber} strokeWidth={1.2} />
            <text className="viz-text" x={W - R - 2} y={sy(m.hours) - 4} textAnchor="end" fill={C.amber}>
              {m.name}
            </text>
          </g>
        ))}
        <path d={toPath(points(doubling))} clipPath={`url(#${clip})`} fill="none" stroke={C.blue} strokeWidth={3} />
        <circle cx={sx(0)} cy={sy(h0)} r={6} fill={C.blue} />
      </svg>
    </Figure>
  )
}
