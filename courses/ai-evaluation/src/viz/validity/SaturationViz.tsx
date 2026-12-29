import { useState } from 'react'
import { Bars } from '@core/viz/Bars'
import { Divider, Figure, Readout, Slider, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { MODEL_NAMES, testScores } from './logic'

export function SaturationViz() {
  const [difficulty, setDifficulty] = useState(1.4)
  const [practice, setPractice] = useState(0)
  const [faulty, setFaulty] = useState(false)
  const scores = testScores(difficulty, practice, faulty).map((score) => score * 100)
  const top = MODEL_NAMES[scores.indexOf(Math.max(...scores))]
  return (
    <Figure
      caption="Five invented models with equal steps in real skill from A to E. The bars show their scores on one test. Practice raises the score of model C on this test only and leaves its real skill unchanged."
      controls={
        <>
          <Slider label="Test difficulty" value={difficulty} onChange={setDifficulty} min={-2.1} max={2.8} step={0.7} digits={1} />
          <Slider
            label="C practices for the test"
            value={practice}
            onChange={setPractice}
            min={0}
            max={2.1}
            step={0.3}
            digits={1}
            color={C.orange}
          />
          <Toggle label="5% of answer keys are wrong" checked={faulty} onChange={setFaulty} />
          <Divider />
          <Readout label="Gap between E and D" value={`${(scores[4] - scores[3]).toFixed(1)} points`} />
          <Readout label="Highest possible score" value={faulty ? '95%' : '100%'} />
          <Readout label="Top of the ranking" value={top} color={top === 'E' ? C.aqua : C.orange} />
        </>
      }
    >
      <Bars
        values={scores}
        labels={MODEL_NAMES.map((name) => `Model ${name}`)}
        domain={[0, 100]}
        digits={1}
        height={290}
        color={(i) => (i === 2 && practice > 0 ? C.orange : C.blue)}
      />
    </Figure>
  )
}
