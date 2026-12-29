import { useState } from 'react'
import { fmt, softmax } from '@core/lib/math'
import { Bars } from '@core/viz/Bars'
import { Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const TOKENS = ['Paris', 'London', 'Rome', 'banana']
const COLORS = [C.blue, C.orange, C.aqua, C.violet]

export function SoftmaxViz() {
  const [logits, setLogits] = useState([3, 1.5, 1, -2])
  const [temperature, setTemperature] = useState(1)
  const exps = logits.map((z) => Math.exp(z / temperature))
  const total = exps.reduce((s, e) => s + e, 0)
  const probs = softmax(logits, temperature)
  const top = probs.indexOf(Math.max(...probs))

  return (
    <Figure
      caption='Next-word scores for "The capital of France is". Drag the logit bars, then change the temperature. Follow the two steps down: exponentiate, then divide by the total.'
      controls={
        <>
          <Slider label="T\ \text{(temperature)}" value={temperature} onChange={setTemperature} min={0.3} max={4} step={0.05} digits={2} />
          <Formula>{'p_i = \\frac{e^{z_i / T}}{\\sum_j e^{z_j / T}}'}</Formula>
          <Readout label="\text{total } \sum_j e^{z_j/T}" value={fmt(total, 1)} />
          <Readout label="\text{most likely}" value={TOKENS[top]} color={COLORS[top]} />
          <Readout label="\text{its probability}" value={fmt(probs[top], 3)} />
        </>
      }
    >
      <div className="figure-stack">
        <Bars
          title="1. Logits z: any real number (drag)"
          values={logits}
          labels={TOKENS}
          domain={[-5, 5]}
          color={(i) => COLORS[i]}
          onChange={(i, v) => setLogits(logits.map((z, j) => (j === i ? Math.round(v * 10) / 10 : z)))}
          digits={1}
          height={180}
        />
        <Bars
          title="2. Exponentiate: e^(z / T), always positive"
          values={exps}
          labels={TOKENS}
          domain={[0, Math.max(...exps)]}
          color={(i) => COLORS[i]}
          digits={1}
          height={150}
        />
        <Bars
          title="3. Divide by the total: probabilities that sum to 1"
          values={probs}
          labels={TOKENS}
          domain={[0, 1]}
          color={(i) => COLORS[i]}
          height={150}
        />
      </div>
    </Figure>
  )
}
