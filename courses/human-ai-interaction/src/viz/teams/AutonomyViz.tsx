import { useState } from 'react'
import { Detail } from '@core/viz/Choices'
import { Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { attention, PLAN, roleOf, type Level, type Role } from '../../lib/teams'

const LEVELS: Record<Level, { name: string; text: string }> = {
  1: { name: 'You are the operator', text: 'You do the work, and the agent helps when you ask.' },
  2: { name: 'You are a collaborator', text: 'You share the steps, and you can take over at any time.' },
  3: { name: 'You are a consultant', text: 'The agent leads. It asks for your wishes and opinion.' },
  4: { name: 'You are an approver', text: 'The agent works alone. It stops only for risky steps or when it is stuck.' },
  5: { name: 'You are an observer', text: 'The agent does everything. You can watch and press stop.' },
}

const COLORS: Record<Role, string> = { 'you do it': C.violet, 'it asks you': C.amber, 'you approve': C.rose, 'it does it': C.blue }

export function AutonomyViz() {
  const [level, setLevel] = useState<Level>(3)
  const { minutes, decidedAlone } = attention(level)
  return (
    <Figure
      caption="The five levels come from Feng, McDonald and Zhang (2025). The hotel plan and the minutes are ours. We count 10 minutes to do a step, 2 to answer a question and 1 to approve."
      controls={
        <>
          <Segmented
            options={(['1', '2', '3', '4', '5'] as const).map((value) => ({ value, label: `L${value}` }))}
            value={`${level}` as const}
            onChange={(value) => setLevel(Number(value) as Level)}
          />
          <Detail title={LEVELS[level].name} text={LEVELS[level].text} />
          <Divider />
          <Readout label="your minutes" value={minutes} color={C.violet} />
          <Readout label="choices made without you" value={decidedAlone} color={decidedAlone ? C.rose : C.aqua} />
        </>
      }
    >
      <ol className="plan">
        {PLAN.map((step, i) => {
          const role = roleOf(level, step, i)
          return (
            <li key={step.name}>
              <span>{step.name}</span>
              <strong style={{ color: COLORS[role] }}>{role}</strong>
            </li>
          )
        })}
      </ol>
    </Figure>
  )
}
