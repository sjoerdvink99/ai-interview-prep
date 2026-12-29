import { useState } from 'react'
import { Bars } from '@core/viz/Bars'
import { Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { accuracy, APPROACHES, reinforce } from '../../lib/training'
import { percent } from '../parts'

const LABELS = { guess: 'guess', short: 'think briefly', steps: 'step by step', check: 'and check' }

export function ReinforceViz() {
  const [round, setRound] = useState(0)
  const chances = reinforce(round)
  return (
    <Figure
      caption="How often an invented model uses four ways of answering. They are right 5%, 30%, 60% and 85% of the time. The reward only looks at the final answer."
      controls={
        <>
          <Slider label="rounds of training" value={round} onChange={setRound} min={0} max={20} step={1} digits={0} />
          <Readout label="answers that are right" value={percent(accuracy(chances))} color={C.aqua} />
        </>
      }
    >
      <Bars
        values={chances}
        labels={APPROACHES.map(({ name }) => LABELS[name])}
        color={(i) => (i === 3 ? C.aqua : C.blue)}
        width={380}
        height={240}
      />
    </Figure>
  )
}
