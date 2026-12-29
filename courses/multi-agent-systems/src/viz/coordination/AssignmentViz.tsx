import { useState } from 'react'
import { assignmentCost, bestAssignment, firstComeAssignment, type Assignment } from '../../lib/teamwork'
import { Divider, Figure, Readout } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Agent, Text } from '@core/viz/drawing'

const COSTS = [
  [2, 3, 9],
  [3, 8, 9],
  [6, 7, 5],
]
const TASKS = ['task 1', 'task 2', 'task 3']
const CELL = 66
const [LEFT, TOP] = [84, 56]

const swap = (agents: Assignment, task: number, agent: number) => {
  const before = agents[task]
  return agents.map((current, i) => (i === task ? agent : current === agent ? before : current))
}

export function AssignmentViz() {
  const [agents, setAgents] = useState<Assignment>(() => firstComeAssignment(COSTS))
  const total = assignmentCost(COSTS, agents)
  const best = assignmentCost(COSTS, bestAssignment(COSTS))
  return (
    <Figure
      caption="Each number is the time an agent needs for a task. Every agent takes one task. The invented numbers start with the plan you get when tasks are given away one by one."
      controls={
        <>
          <p style={{ margin: 0 }}>Click a number to give that task to that agent. The two agents swap tasks.</p>
          <Divider />
          <Readout label="your plan" value={`${total} min`} color={total === best ? C.aqua : C.amber} />
          <Readout label="best possible" value={total === best ? 'you found it' : 'lower than this'} />
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="button" onClick={() => setAgents(firstComeAssignment(COSTS))}>
              One by one
            </button>
            <button className="button" onClick={() => setAgents(bestAssignment(COSTS))}>
              Show the best
            </button>
          </div>
        </>
      }
    >
      <svg viewBox="0 0 300 260" role="group" aria-label="Times per task and agent">
        {[0, 1, 2].map((agent) => (
          <g key={agent}>
            <Agent x={LEFT + (agent + 0.5) * CELL} y={26} size={11} />
            <Text x={LEFT + (agent + 0.5) * CELL} y={52}>
              agent {agent + 1}
            </Text>
          </g>
        ))}
        {COSTS.map((row, task) => (
          <g key={TASKS[task]}>
            <Text x={74} y={TOP + (task + 0.5) * CELL + 4} anchor="end" color={C.ink}>
              {TASKS[task]}
            </Text>
            {row.map((minutes, agent) => {
              const chosen = agents[task] === agent
              const pick = () => setAgents(swap(agents, task, agent))
              return (
                <g
                  key={agent}
                  role="button"
                  tabIndex={0}
                  aria-pressed={chosen}
                  aria-label={`${TASKS[task]} to agent ${agent + 1}, ${minutes} minutes`}
                  style={{ cursor: 'pointer' }}
                  onClick={pick}
                  onKeyDown={(e) => e.key === 'Enter' && pick()}
                >
                  <rect
                    x={LEFT + agent * CELL + 3}
                    y={TOP + task * CELL + 3}
                    width={CELL - 6}
                    height={CELL - 6}
                    rx={8}
                    fill={chosen ? C.aqua : 'var(--surface-2)'}
                    fillOpacity={chosen ? 0.3 : 1}
                    stroke={chosen ? C.aqua : C.faint}
                    strokeWidth={chosen ? 2 : 1}
                  />
                  <text x={LEFT + (agent + 0.5) * CELL} y={TOP + (task + 0.5) * CELL + 6} textAnchor="middle" fontSize={18} fill={C.ink}>
                    {minutes}
                  </text>
                </g>
              )
            })}
          </g>
        ))}
      </svg>
    </Figure>
  )
}
