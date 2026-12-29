import { useMemo, useState } from 'react'
import { add, fmt, range, scale, sigmoid, sub, type Vec } from '@core/lib/math'
import { Bars } from '@core/viz/Bars'
import { Heatmap } from '@core/viz/Heatmap'
import { Figure, Formula, Readout } from '@core/viz/Figure'
import { C, Dot, Handle, Label, Path, Plane } from '@core/viz/Plane'

const EXTENT = 3
const STEPS = 64

const F = ([a, b]: Vec) => sigmoid(2.5 * a - 1) * sigmoid(2.5 * b - 1)
const grad = ([a, b]: Vec): Vec => {
  const [s1, s2] = [sigmoid(2.5 * a - 1), sigmoid(2.5 * b - 1)]
  return [2.5 * s1 * (1 - s1) * s2, 2.5 * s2 * (1 - s2) * s1]
}

export function AttributionViz() {
  const [x, setX] = useState<Vec>([2.4, 2])
  const [base, setBase] = useState<Vec>([-2, -2])
  const d = sub(x, base)
  const g = grad(x)
  const gradInput: Vec = [g[0] * d[0], g[1] * d[1]]
  const ig = useMemo(() => {
    const step = sub(x, base)
    const total = range(STEPS).reduce<Vec>((s, k) => add(s, grad(add(base, scale(step, (k + 0.5) / STEPS)))), [0, 0])
    return [(total[0] * step[0]) / STEPS, (total[1] * step[1]) / STEPS] as Vec
  }, [x, base])
  const target = F(x) - F(base)
  const marks = range(9).map((k) => add(base, scale(d, k / 8)))
  const bound = Math.max(0.5, ...gradInput, ...ig)

  return (
    <Figure
      caption="The background is the model's output F: stronger blue means higher, and it is only high when both inputs are large. Drag the input x (blue) and the starting point x′ (orange). Integrated gradients add up the gradient at every aqua dot along the path; gradient × input only looks at the end point. Here it multiplies the gradient by x − x′, so both methods measure from the same baseline."
      controls={
        <>
          <Formula>{'\\begin{gathered}F(\\mathbf{x}) = \\sigma(z_1)\\,\\sigma(z_2) \\\\ z_i = 2.5x_i - 1\\end{gathered}'}</Formula>
          <Readout label="\text{output change}" value={fmt(target, 2)} />
          <Readout label="\text{IG total}" value={fmt(ig[0] + ig[1], 2)} color={C.aqua} />
          <Readout
            label="\text{grad} \times (\mathbf{x}-\mathbf{x}^\prime)\text{ total}"
            value={fmt(gradInput[0] + gradInput[1], 2)}
            color={C.orange}
          />
          <Bars
            values={[gradInput[0], ig[0], gradInput[1], ig[1]]}
            labels={['g×i, x₁', 'IG, x₁', 'g×i, x₂', 'IG, x₂']}
            color={(i) => (i % 2 ? C.aqua : C.orange)}
            domain={[Math.min(0, ...gradInput, ...ig), bound]}
            height={170}
            width={236}
          />
        </>
      }
    >
      <Plane x={[-EXTENT, EXTENT]} y={[-EXTENT, EXTENT]} grid={false}>
        <Heatmap value={F} deps={[]} bands={11} />
        <Path points={[base, x]} color={C.aqua} width={2} dashed />
        {marks.slice(1, -1).map((m, i) => (
          <Dot key={i} at={m} color={C.aqua} r={2.5} />
        ))}
        <Label at={add(base, [0, -0.45])} color={C.orange}>
          x′
        </Label>
        <Label at={add(x, [0.3, -0.1])} anchor="start" color={C.blue}>
          x
        </Label>
        <Label at={[EXTENT - 0.2, -EXTENT + 0.25]} anchor="end" color={C.muted} plain>
          input 1 →
        </Label>
        <Label at={[-EXTENT + 0.15, EXTENT - 0.35]} anchor="start" color={C.muted} plain>
          input 2 ↑
        </Label>
        <Handle at={base} onChange={setBase} color={C.orange} />
        <Handle at={x} onChange={setX} color={C.blue} />
      </Plane>
    </Figure>
  )
}
