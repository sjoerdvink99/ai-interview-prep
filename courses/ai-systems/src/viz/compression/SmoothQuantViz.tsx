import { useState } from 'react'
import { fmt, range } from '@core/lib/math'
import { Bars } from '@core/viz/Bars'
import { Divider, Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const ACT = [1.2, 0.9, 45, 1.5, 0.7, 1.1, 30, 1.0]
const WEIGHT = [0.4, 0.6, 0.5, 0.3, 0.7, 0.5, 0.4, 0.6]
const LABELS = range(ACT.length).map((j) => `ch ${j + 1}`)

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b)
  return (s[s.length / 2 - 1] + s[s.length / 2]) / 2
}

const levels = (xs: number[]) => (127 * median(xs)) / Math.max(...xs)

export function SmoothQuantViz() {
  const [alpha, setAlpha] = useState(0)
  const s = ACT.map((a, j) => a ** alpha / WEIGHT[j] ** (1 - alpha))
  const act = ACT.map((a, j) => a / s[j])
  const weight = WEIGHT.map((w, j) => w * s[j])
  const top = (xs: number[]) => Math.max(...xs) * 1.15

  return (
    <Figure
      caption="Per-channel maximum magnitudes of the activations X (top) and of the matching weight rows W (bottom). Two channels of X are huge outliers, so an INT8 grid sized for them leaves a typical channel only a few levels. SmoothQuant divides each activation channel by s_j and multiplies the weight row by the same s_j: the product XW is unchanged, but the difficulty moves from activations to weights."
      controls={
        <>
          <Formula>{'s_j = \\frac{\\max|X_j|^{\\alpha}}{\\max|W_j|^{1-\\alpha}}'}</Formula>
          <Slider label="\alpha \text{ (migration strength)}" value={alpha} onChange={setAlpha} min={0} max={1} step={0.05} digits={2} />
          <Divider />
          <Readout label="\text{INT8 levels, typical } X_j" value={fmt(levels(act), 1)} color={C.blue} />
          <Readout label="\text{INT8 levels, typical } W_j" value={fmt(levels(weight), 1)} color={C.orange} />
          <Readout label="\max|X| / \max|W|" value={fmt(Math.max(...act) / Math.max(...weight), 1)} />
        </>
      }
    >
      <div className="figure-stack">
        <Bars
          values={act}
          labels={LABELS}
          domain={[0, top(act)]}
          color={C.blue}
          digits={1}
          height={170}
          title="activations: max |X_j| per channel"
        />
        <Bars
          values={weight}
          labels={LABELS}
          domain={[0, top(weight)]}
          color={C.orange}
          digits={1}
          height={170}
          title="weights: max |W_j| per input channel"
        />
      </div>
    </Figure>
  )
}
