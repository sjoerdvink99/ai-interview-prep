import { useState } from 'react'
import { planProject, TASKS } from '../../lib/building'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const LEFT = 108
const RIGHT = 352
const SPAN = 66
const TOP = 26
const ROW = 27
const x = (month: number) => LEFT + (month / SPAN) * (RIGHT - LEFT)

export function TimelineViz() {
  const [delayed, setDelayed] = useState('shell')
  const [delay, setDelay] = useState(0)
  const [orderEarly, setOrderEarly] = useState(false)
  const [modules, setModules] = useState(false)
  const { tasks, opening } = planProject({ delayed, delay, orderEarly, modules })
  const bottom = TOP + tasks.length * ROW

  return (
    <Figure
      caption="A project plan with eight jobs. Orange jobs are on the critical path, so a delay there moves the opening. The pale tail behind a blue job is its spare time. The lengths are invented, but they sit inside the ranges in this lesson."
      controls={
        <>
          <ControlLabel>Delay this job</ControlLabel>
          <Segmented options={TASKS.map((task) => ({ value: task.id, label: task.name }))} value={delayed} onChange={setDelayed} />
          <Slider label="delay (months)" value={delay} onChange={setDelay} min={0} max={12} step={1} digits={0} color={C.orange} />
          <Toggle label="order transformers on day one" checked={orderEarly} onChange={setOrderEarly} />
          <Toggle label="build with ready-made modules" checked={modules} onChange={setModules} />
          <Divider />
          <Readout label="opens after" value={`${opening} months`} color={C.orange} />
          <Readout
            label="compared with the plan"
            value={opening === 48 ? 'on time' : `${opening > 48 ? '+' : '−'}${Math.abs(opening - 48)} months`}
          />
        </>
      }
    >
      <svg viewBox="0 0 360 272" role="img" aria-label={`The data center opens after ${opening} months`}>
        {[0, 12, 24, 36, 48, 60].map((month) => (
          <g key={month}>
            <line x1={x(month)} x2={x(month)} y1={TOP - 6} y2={bottom} stroke={C.faint} strokeDasharray="2 4" />
            <text className="viz-text" x={x(month)} y={14} textAnchor="middle">
              {month === 0 ? 'start' : `${month / 12} yr`}
            </text>
          </g>
        ))}
        {tasks.map((task, i) => {
          const y = TOP + i * ROW
          return (
            <g key={task.id}>
              <text className="viz-text" x={LEFT - 8} y={y + 15} textAnchor="end">
                {task.name}
              </text>
              {task.slack > 0 && (
                <rect x={x(task.end)} y={y + 6} width={x(task.end + task.slack) - x(task.end)} height={9} fill={C.blue} opacity={0.18} />
              )}
              <rect
                x={x(task.start)}
                y={y + 2}
                width={x(task.end) - x(task.start)}
                height={17}
                rx={3}
                fill={task.critical ? C.orange : C.blue}
                opacity={task.critical ? 1 : 0.65}
              />
              {task.id === delayed && delay > 0 && (
                <rect
                  x={x(task.end - delay)}
                  y={y + 2}
                  width={x(task.end) - x(task.end - delay)}
                  height={17}
                  rx={3}
                  fill="none"
                  stroke={C.ink}
                  strokeWidth={2}
                  strokeDasharray="4 2"
                />
              )}
            </g>
          )
        })}
        <line x1={x(opening)} x2={x(opening)} y1={TOP - 6} y2={bottom + 6} stroke={C.ink} strokeWidth={2} />
        <text className="viz-word" x={x(opening)} y={bottom + 24} textAnchor="middle" fill={C.ink}>
          opens
        </text>
      </svg>
    </Figure>
  )
}
