import { useState } from 'react'
import { crossEntropy, entropy, fmt, softmax } from '@core/lib/math'
import { Bars } from '@core/viz/Bars'
import { Divider, Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const WORDS = ['mat', 'floor', 'sofa', 'chair', 'roof', 'car']
const TEACHER = [5.0, 3.6, 3.2, 2.5, 1.0, -1.0]
const STUDENT = [4.0, 1.0, 2.8, 2.9, 1.5, 0.5]

export function DistillViz() {
  const [temperature, setTemperature] = useState(1)
  const teacher = softmax(TEACHER, temperature)
  const student = softmax(STUDENT, temperature)
  const kl = crossEntropy(teacher, student) - entropy(teacher)

  return (
    <Figure
      caption="Next-token probabilities after “The cat sat on the”. A hard label says only “mat”. The teacher’s distribution also says that floor and sofa are plausible and car is not. Raising the temperature T flattens both distributions so these smaller probabilities carry more weight in the loss."
      controls={
        <>
          <Formula>{'p_i = \\frac{e^{z_i / T}}{\\sum_j e^{z_j / T}}'}</Formula>
          <Slider label="T" value={temperature} onChange={setTemperature} min={0.5} max={8} step={0.1} />
          <Divider />
          <Readout label="H(p_{\text{teacher}}) \text{ bits}" value={fmt(entropy(teacher))} color={C.blue} />
          <Readout label="D_{\text{KL}}(p_t \| p_s) \text{ bits}" value={fmt(kl, 3)} color={C.rose} />
          <Readout label="T^2 \cdot D_{\text{KL}}" value={fmt(temperature ** 2 * kl, 3)} />
        </>
      }
    >
      <div className="figure-stack">
        <Bars values={teacher} labels={WORDS} color={C.blue} height={160} title="teacher (soft targets)" />
        <Bars values={student} labels={WORDS} color={C.muted} height={160} title="student" />
      </div>
    </Figure>
  )
}
