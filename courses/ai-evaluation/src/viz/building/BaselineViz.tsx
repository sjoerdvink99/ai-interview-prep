import { useState } from 'react'
import { Bars } from '@core/viz/Bars'
import { ControlLabel, Divider, Figure, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { BASELINES } from './logic'

type Name = keyof typeof BASELINES

const NAMES = Object.keys(BASELINES) as Name[]
const SHORT = ['Guessing', 'Not specialists', 'Specialists']

export function BaselineViz() {
  const [name, setName] = useState<Name>('GPQA')
  const [model, setModel] = useState(39)
  const groups = BASELINES[name]
  const beaten = groups.filter((group) => model > group.score)
  const headline = ['No better than guessing', 'Better than guessing', 'Beats people', 'Beats the experts'][beaten.length]
  return (
    <Figure
      caption="The three reference scores are reported in the GPQA and MMLU papers. You set the score of the model."
      controls={
        <>
          <ControlLabel>Benchmark</ControlLabel>
          <Segmented options={NAMES} value={name} onChange={setName} />
          <Slider label="Your model's score" value={model} onChange={setModel} min={20} max={95} step={1} digits={0} />
          <Divider />
          <p className="claim-text">
            <strong>Possible headline</strong>
            {headline}
          </p>
          <p className="claim-text">
            <strong>What it beats</strong>
            {beaten.length ? beaten.map((group) => group.who).join('. ') : 'Nothing yet'}
          </p>
        </>
      }
    >
      <Bars
        values={[...groups.map((group) => group.score), model]}
        labels={[...SHORT, 'Your model']}
        domain={[0, 100]}
        digits={1}
        height={290}
        color={(i) => (i === groups.length ? C.blue : model > groups[i].score ? C.aqua : C.faint)}
      />
    </Figure>
  )
}
