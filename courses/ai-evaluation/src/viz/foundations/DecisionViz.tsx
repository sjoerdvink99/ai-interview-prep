import { useState } from 'react'
import { Bars } from '@core/viz/Bars'
import { ControlLabel, Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const MEASURES = ['Hard tasks', 'Everyday tasks', 'Speed', 'Low cost', 'No bad mistakes'] as const

const MODELS = [
  { name: 'Titan', scores: [92, 90, 30, 20, 70] },
  { name: 'Swift', scores: [55, 88, 95, 90, 60] },
  { name: 'Steady', scores: [70, 85, 60, 55, 95] },
]

const DECISIONS = {
  average: { label: 'Plain average', weights: [20, 20, 20, 20, 20] },
  research: { label: 'Research code', weights: [70, 10, 10, 10, 0] },
  autocomplete: { label: 'Autocomplete', weights: [0, 30, 40, 30, 0] },
  clinic: { label: 'Clinic notes', weights: [10, 30, 0, 0, 60] },
}

type Decision = keyof typeof DECISIONS

const OPTIONS = (Object.keys(DECISIONS) as Decision[]).map((value) => ({ value, label: DECISIONS[value].label }))

export function DecisionViz() {
  const [decision, setDecision] = useState<Decision>('average')
  const { weights } = DECISIONS[decision]
  const totals = MODELS.map(({ scores }) => scores.reduce((sum, score, i) => sum + (score * weights[i]) / 100, 0))
  const best = totals.indexOf(Math.max(...totals))
  return (
    <Figure
      caption="Three invented models, each scored from 0 to 100 on five measures. The scores never change. Only the decision changes, and with it how much each measure counts."
      controls={
        <>
          <ControlLabel>What are you choosing a model for?</ControlLabel>
          <Segmented options={OPTIONS} value={decision} onChange={setDecision} />
          <Divider />
          <ControlLabel>How much each measure counts</ControlLabel>
          {MEASURES.map((name, i) => (
            <Readout key={name} label={name} value={`${weights[i]}%`} />
          ))}
          <Divider />
          <Readout label="Best choice" value={MODELS[best].name} color={C.aqua} />
        </>
      }
    >
      <div className="figure-stack">
        <Bars
          title="Overall score for this decision"
          values={totals}
          labels={MODELS.map((model) => model.name)}
          domain={[0, 100]}
          digits={0}
          color={(i) => (i === best ? C.aqua : C.faint)}
        />
        <table className="answer-table">
          <thead>
            <tr>
              <th>Measure</th>
              {MODELS.map((model) => (
                <th key={model.name}>{model.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MEASURES.map((name, i) => (
              <tr key={name} style={{ opacity: weights[i] ? 1 : 0.4 }}>
                <td>{name}</td>
                {MODELS.map((model) => (
                  <td key={model.name}>{model.scores[i]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Figure>
  )
}
