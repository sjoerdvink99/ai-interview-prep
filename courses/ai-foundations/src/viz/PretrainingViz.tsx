import { useState } from 'react'
import { fmt } from '@core/lib/math'
import { Bars } from '@core/viz/Bars'
import { Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const UNTRAINED = 1 / 50257
const WORDS = [
  { word: 'Paris', start: UNTRAINED, end: 0.02 },
  { word: 'is', start: UNTRAINED, end: 0.55 },
  { word: 'the', start: UNTRAINED, end: 0.6 },
  { word: 'capital', start: UNTRAINED, end: 0.35 },
  { word: 'of', start: UNTRAINED, end: 0.97 },
  { word: 'France', start: UNTRAINED, end: 0.92 },
]

const between = (a: number, b: number, t: number) => Math.exp(Math.log(a) * (1 - t) + Math.log(b) * t)

export function PretrainingViz() {
  const [progress, setProgress] = useState(0)
  const probabilities = WORDS.map(({ start, end }) => between(start, end, progress / 100))
  const losses = probabilities.map((p) => -Math.log(p))
  const average = losses.reduce((sum, l) => sum + l, 0) / losses.length

  return (
    <Figure
      caption="For every word, the model said how likely it was before seeing it. The bar is the loss for that word, which is the model’s surprise. An untrained model gives each of 50,257 tokens the same chance. The later probabilities are invented, the losses are computed from them. Slide to train the model."
      controls={
        <>
          <Slider label="\text{training (\%)}" value={progress} onChange={setProgress} min={0} max={100} step={1} digits={0} />
          <Readout label="\text{average loss}" value={fmt(average)} color={C.orange} />
          <Readout label="\text{like picking among}" value={`${Math.exp(average).toFixed(average < 2 ? 1 : 0)} words`} />
        </>
      }
    >
      <div className="figure-stack">
        <Bars
          title="probability of the word that really came next"
          values={probabilities}
          labels={WORDS.map(({ word }) => word)}
          height={170}
        />
        <Bars
          title="loss, −log(probability)"
          values={losses}
          labels={WORDS.map(({ word }) => word)}
          domain={[0, 11]}
          color={C.orange}
          digits={1}
          height={190}
        />
      </div>
    </Figure>
  )
}
