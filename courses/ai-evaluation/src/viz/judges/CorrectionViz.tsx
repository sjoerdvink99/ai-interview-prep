import { useState } from 'react'
import { Bars } from '@core/viz/Bars'
import { Divider, Figure, Readout, Slider, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { correctedScore, rawScore } from './model'

const TRUTH = { A: 0.6, B: 0.5 }
const SOFTER = 0.2

export function CorrectionViz() {
  const [sensitivity, setSensitivity] = useState(90)
  const [specificity, setSpecificity] = useState(70)
  const [soft, setSoft] = useState(false)
  const [q1, q0] = [sensitivity / 100, specificity / 100]
  const q0B = q0 - (soft ? SOFTER : 0)
  const raw = { A: rawScore(TRUTH.A, q1, q0), B: rawScore(TRUTH.B, q1, q0B) }
  const corrected = { A: correctedScore(raw.A, q1, q0), B: correctedScore(raw.B, q1, q0) }
  const values = [TRUTH.A, TRUTH.B, raw.A, raw.B, corrected.A, corrected.B].map((value) => 100 * value)
  return (
    <Figure
      caption="Two invented models. A is right 60% of the time and B 50%. A judge makes mistakes in both directions. The correction uses the judge's error rates measured on answers from model A."
      controls={
        <>
          <Slider
            label="Right answers it passes (%)"
            value={sensitivity}
            onChange={setSensitivity}
            min={75}
            max={100}
            step={5}
            digits={0}
          />
          <Slider label="Wrong answers it fails (%)" value={specificity} onChange={setSpecificity} min={60} max={100} step={5} digits={0} />
          <Toggle label="Judge is easier on model B" checked={soft} onChange={setSoft} />
          <Divider />
          <Readout label="Wrong answers from B it fails" value={`${Math.round(q0B * 100)}%`} />
          <Readout label="B with its own correction" value={`${Math.round(100 * correctedScore(raw.B, q1, q0B))}%`} color={C.aqua} />
        </>
      }
    >
      <Bars
        title="Share of right answers (%)"
        values={values}
        labels={['A truth', 'B truth', 'A judge', 'B judge', 'A fixed', 'B fixed']}
        domain={[0, 100]}
        digits={0}
        height={280}
        color={(i) => [C.aqua, C.aqua, C.faint, C.faint, C.blue, C.blue][i]}
      />
    </Figure>
  )
}
