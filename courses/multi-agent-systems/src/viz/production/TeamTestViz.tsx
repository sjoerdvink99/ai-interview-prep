import { useState } from 'react'
import { ControlLabel, Divider, Figure, Readout, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Agent, Text } from '@core/viz/drawing'

const TASKS = 100
const PARTS = [
  { name: 'researcher', solves: 14, cost: 0.6 },
  { name: 'critic', solves: 1, cost: 0.5 },
  { name: 'tester', solves: 9, cost: 0.2 },
] as const
const BASE = { solves: 56, cost: 0.5 }
const SINGLE = { solves: 70, cost: 1.8 }

const dollars = (value: number) => `$${value.toFixed(2)}`

export function TeamTestViz() {
  const [active, setActive] = useState([true, true, true])
  const members = PARTS.filter((_, i) => active[i])
  const solved = members.reduce((sum, part) => sum + part.solves, BASE.solves)
  const cost = members.reduce((sum, part) => sum + part.cost, BASE.cost)

  return (
    <Figure
      caption="An invented test on 100 tasks. The team always has a writer. Switch the others off one at a time and see what the team loses. The gray bar is one agent that may spend as much as the full team."
      controls={
        <>
          <ControlLabel>Members of the team</ControlLabel>
          {PARTS.map((part, i) => (
            <Toggle
              key={part.name}
              label={part.name}
              checked={active[i]}
              onChange={(on) => setActive(active.map((value, k) => (k === i ? on : value)))}
            />
          ))}
          <Divider />
          <Readout label="team solves" value={`${solved} of ${TASKS}`} color={C.aqua} />
          <Readout label="cost per task" value={dollars(cost)} color={C.amber} />
          <Readout label="cost per solved task" value={dollars((cost * TASKS) / solved)} color={C.amber} />
        </>
      }
    >
      <svg viewBox="0 0 360 210" role="img" aria-label={`The team solves ${solved} and one agent solves ${SINGLE.solves}`}>
        <Agent x={36} y={36} color={C.aqua} />
        <Text x={36} y={68}>
          writer
        </Text>
        {PARTS.map((part, i) => (
          <g key={part.name}>
            <Agent x={130 + i * 94} y={36} color={C.aqua} faded={!active[i]} />
            <Text x={130 + i * 94} y={68}>
              {part.name}
            </Text>
          </g>
        ))}
        {[
          { name: 'the team', solves: solved, cost, color: C.aqua },
          { name: 'one agent with the same budget', ...SINGLE, color: C.muted },
        ].map(({ name, solves, cost, color }, i) => (
          <g key={name}>
            <Text x={0} y={102 + i * 56} anchor="start">
              {name}, {dollars((cost * TASKS) / solves)} per solved task
            </Text>
            <rect x={0} y={110 + i * 56} width={360} height={26} rx={5} fill="var(--surface-2)" />
            <rect x={0} y={110 + i * 56} width={solves * 3.6} height={26} rx={5} fill={color} opacity={0.6} />
            <Text x={solves * 3.6 - 8} y={128 + i * 56} anchor="end" color={C.ink} bold>
              {solves}
            </Text>
          </g>
        ))}
      </svg>
    </Figure>
  )
}
