import { useState } from 'react'
import { mean } from '../../lib/stats'
import { Bars } from '@core/viz/Bars'
import { ControlLabel, Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { jobSuccess, PROFILES, SKILLS, type Skill, type Solver } from './models'

const percent = (value: number) => `${Math.round(value * 100)}%`

export function JaggedViz() {
  const [solver, setSolver] = useState<Solver>('person')
  const [needed, setNeeded] = useState<Skill[]>(['Count', 'Email'])
  const scores = PROFILES[solver]
  const toggle = (skill: Skill) => setNeeded(needed.includes(skill) ? needed.filter((other) => other !== skill) : [...needed, skill])
  return (
    <Figure
      caption="Invented success rates on eight tasks, ordered from easy to hard for a person. Orange bars are the skills your job needs. The whole job succeeds only if every one of them does, and we assume they fail independently."
      controls={
        <>
          <Segmented
            options={[
              { value: 'person', label: 'Person' },
              { value: 'jagged', label: 'Model A' },
              { value: 'even', label: 'Model B' },
            ]}
            value={solver}
            onChange={setSolver}
          />
          <ControlLabel>Skills your job needs</ControlLabel>
          <div className="chip-row">
            {SKILLS.map((skill) => (
              <button key={skill} className="chip" aria-pressed={needed.includes(skill)} onClick={() => toggle(skill)}>
                {skill}
              </button>
            ))}
          </div>
          <Divider />
          <Readout label="Average of all eight" value={percent(mean(scores))} color={C.blue} />
          <Readout
            label="Whole job succeeds"
            value={needed.length ? percent(jobSuccess(solver, needed)) : 'Pick a skill'}
            color={C.orange}
          />
        </>
      }
    >
      <Bars
        values={scores.map((score) => score * 100)}
        labels={[...SKILLS]}
        domain={[0, 100]}
        digits={0}
        color={(i) => (needed.includes(SKILLS[i]) ? C.orange : C.blue)}
        height={280}
        title="Success rate (%)"
      />
    </Figure>
  )
}
