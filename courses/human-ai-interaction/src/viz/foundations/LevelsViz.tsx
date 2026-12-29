import { useState } from 'react'
import { Choices } from '@core/viz/Choices'
import { Bars } from '@core/viz/Bars'
import { ControlLabel, Divider, Figure, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const LEVELS = [
  'The computer offers no help.',
  'The computer offers all the options.',
  'The computer narrows the options down to a few.',
  'The computer suggests one option.',
  'The computer carries out its suggestion if you approve.',
  'The computer gives you a limited time to say no, and then acts.',
  'The computer acts, and then always tells you.',
  'The computer acts, and tells you only if you ask.',
  'The computer acts, and tells you only if it decides to.',
  'The computer decides everything and ignores you.',
]

const STAGES = ['Gather', 'Analyze', 'Decide', 'Act']

const SYSTEMS = {
  spam: { label: 'Spam filter', levels: [10, 10, 7, 7] },
  navigation: { label: 'Route planner', levels: [10, 9, 4, 1] },
  doctor: { label: 'AI that reads X-rays', levels: [7, 8, 4, 1] },
  agent: { label: 'Coding agent that asks before it runs code', levels: [8, 8, 7, 5] },
} as const

type System = keyof typeof SYSTEMS

export function LevelsViz() {
  const [system, setSystem] = useState<System>('navigation')
  const [levels, setLevels] = useState<number[]>([...SYSTEMS.navigation.levels])
  const [stage, setStage] = useState(2)
  const pick = (next: System) => {
    setSystem(next)
    setLevels([...SYSTEMS[next].levels])
  }
  return (
    <Figure
      caption="Four stages of a task, each with its own level of automation. The stages and the ten levels follow Parasuraman, Sheridan and Wickens (2000). The scores of the four systems are our own judgment."
      controls={
        <>
          <Choices
            options={(Object.keys(SYSTEMS) as System[]).map((value) => ({ value, label: SYSTEMS[value].label }))}
            value={system}
            onChange={pick}
          />
          <Divider />
          <ControlLabel>Drag a bar, or change one stage here</ControlLabel>
          <Slider
            label={STAGES[stage].toLowerCase()}
            value={levels[stage]}
            onChange={(value) => setLevels(levels.map((level, i) => (i === stage ? value : level)))}
            min={1}
            max={10}
            step={1}
            digits={0}
            color={C.aqua}
          />
          <p className="note" aria-live="polite">
            <strong>
              {STAGES[stage]}, level {levels[stage]}.
            </strong>{' '}
            {LEVELS[levels[stage] - 1]}
          </p>
        </>
      }
    >
      <Bars
        values={levels}
        labels={STAGES}
        domain={[0, 10]}
        digits={0}
        width={360}
        height={250}
        color={(i) => (i === stage ? C.aqua : C.blue)}
        onChange={(i, value) => {
          setStage(i)
          setLevels(levels.map((level, j) => (i === j ? Math.max(1, Math.round(value)) : level)))
        }}
      />
    </Figure>
  )
}
