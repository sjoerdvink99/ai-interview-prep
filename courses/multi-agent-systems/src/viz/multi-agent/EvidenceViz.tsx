import { useState } from 'react'
import { ControlLabel, Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Text } from '@core/viz/drawing'

const SHAPES = ['independent', 'central', 'peer to peer', 'hybrid'] as const

const TASKS = {
  finance: {
    label: 'Finance',
    alone: 0.349,
    change: [57, 80.8, 74.5, 73.1],
    text: 'Parts such as revenue and costs can be studied side by side.',
  },
  planning: {
    label: 'Planning',
    alone: 0.568,
    change: [-70, -50.3, -41.5, -39.1],
    text: 'Every step in the game depends on the step before it.',
  },
  coding: {
    label: 'Coding',
    alone: 0.522,
    change: [-14.9, -3.1, -5.4, -2.1],
    text: 'One agent already does well, so there is little to gain.',
  },
} as const

type TaskId = keyof typeof TASKS

const OPTIONS = (Object.keys(TASKS) as TaskId[]).map((value) => ({ value, label: TASKS[value].label }))
const LEFT = 92
const ZERO = LEFT + 130
const x = (percent: number) => ZERO + percent * 1.25

export function EvidenceViz() {
  const [id, setId] = useState<TaskId>('finance')
  const task = TASKS[id]
  return (
    <Figure
      caption="The change in average score when a team replaces one agent. Bars to the right mean the team did better. The three tasks are Finance-Agent, PlanCraft and SWE-bench Verified. Source: Kim et al., version 3, April 2026."
      controls={
        <>
          <ControlLabel>Pick a kind of task</ControlLabel>
          <Segmented options={OPTIONS} value={id} onChange={setId} />
          <Divider />
          <Readout label="one agent scores" value={`${(task.alone * 100).toFixed(0)}%`} color={C.muted} />
          <p style={{ margin: 0 }}>{task.text}</p>
        </>
      }
    >
      <svg viewBox="0 0 360 200" role="img" aria-label={`Change per team shape on ${task.label}`}>
        <line x1={ZERO} x2={ZERO} y1={24} y2={184} stroke={C.muted} />
        <Text x={ZERO} y={14}>
          one agent
        </Text>
        {SHAPES.map((shape, i) => {
          const change = task.change[i]
          const y = 32 + i * 39
          return (
            <g key={shape}>
              <Text x={0} y={y + 18} anchor="start" color={C.ink}>
                {shape}
              </Text>
              <rect
                x={Math.min(ZERO, x(change))}
                y={y}
                width={Math.abs(x(change) - ZERO)}
                height={28}
                rx={4}
                fill={change > 0 ? C.aqua : C.rose}
              />
              <Text x={change > 0 ? ZERO - 6 : ZERO + 6} y={y + 18} anchor={change > 0 ? 'end' : 'start'} color={C.ink} bold>
                {change > 0 ? '+' : '−'}
                {Math.abs(change)}%
              </Text>
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
