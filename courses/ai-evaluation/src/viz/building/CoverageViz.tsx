import { useState } from 'react'
import { Bars } from '@core/viz/Bars'
import { ControlLabel, Divider, Figure, Readout } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { coverage, SUBSKILLS } from './logic'

const EVERYTHING = coverage(SUBSKILLS.map(() => true))

export function CoverageViz() {
  const [included, setIncluded] = useState<boolean[]>([true, true, false, false, false])
  const { share, score } = coverage(included)
  const toggle = (index: number) => setIncluded(included.map((value, i) => (i === index ? !value : value)))
  return (
    <Figure
      caption="An invented support assistant and the five parts of answering customer emails. The share says how often each part decides whether a real email goes well. The test score only counts the parts you include."
      controls={
        <>
          <ControlLabel>Parts in your test</ControlLabel>
          <div className="chip-row">
            {SUBSKILLS.map((skill, i) => (
              <button key={skill.name} className="chip" aria-pressed={included[i]} onClick={() => toggle(i)}>
                {skill.name}
              </button>
            ))}
          </div>
          <Divider />
          <Readout label="Real work covered" value={`${share}%`} />
          <Readout label="Your test says" value={score === null ? 'nothing' : `${Math.round(score)}%`} color={C.blue} />
          <Readout label="On all real emails" value={`${Math.round(EVERYTHING.score!)}%`} color={C.aqua} />
        </>
      }
    >
      <div className="figure-stack">
        <Bars
          values={[score ?? 0, EVERYTHING.score!]}
          labels={['Your test', 'All real emails']}
          domain={[0, 100]}
          digits={0}
          color={(i) => (i ? C.aqua : C.blue)}
          height={170}
        />
        <table className="answer-table">
          <thead>
            <tr>
              <th>Part of the skill</th>
              <th>Share of real work</th>
              <th>Model does well</th>
            </tr>
          </thead>
          <tbody>
            {SUBSKILLS.map((skill, i) => (
              <tr key={skill.name} style={{ opacity: included[i] ? 1 : 0.4 }}>
                <td>{skill.name}</td>
                <td>{skill.share}%</td>
                <td>{skill.score}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Figure>
  )
}
