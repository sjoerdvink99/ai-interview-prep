import { useState } from 'react'
import { add, clamp, dot, fmt, scale, sigmoid, unit, type Vec } from '@core/lib/math'
import { Heatmap } from '@core/viz/Heatmap'
import { Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { Arrow, C, Handle, Label, Path, Plane } from '@core/viz/Plane'

const EXTENT = 4
const inside = (p: Vec): Vec => [clamp(p[0], -3.2, 3.2), clamp(p[1], -3.4, 3.4)]

export function NeuronViz() {
  const [w, setW] = useState<Vec>([1.5, 1])
  const [b, setB] = useState(-1)
  const [x, setX] = useState<Vec>([1.5, -1.5])
  const z = dot(w, x) + b
  const dir = unit(w)
  const base = scale(w, -b / (dot(w, w) || 1))
  const perp: Vec = [-dir[1], dir[0]]
  const along = scale(perp, 20)

  return (
    <Figure
      caption="The shading is the neuron's output a at every possible input: strong blue means a ≈ 1 (firing), no blue means a ≈ 0 (silent). The dashed line is where a = 0.5. Drag the weight vector w and the input x, and slide the bias b."
      controls={
        <>
          <Formula>{'a = \\sigma(\\mathbf{w}\\cdot\\mathbf{x} + b)'}</Formula>
          <Slider label="b\ \text{(bias)}" value={b} onChange={setB} min={-4} max={4} />
          <Readout label="z = \mathbf{w}\cdot\mathbf{x} + b" value={fmt(z)} />
          <Readout label="a = \sigma(z)" value={fmt(sigmoid(z))} color={C.blue} />
          <Readout label="\text{weights } \mathbf{w}" value={`(${fmt(w[0], 1)}, ${fmt(w[1], 1)})`} color={C.blue} />
          <Readout label="\text{input } \mathbf{x}" value={`(${fmt(x[0], 1)}, ${fmt(x[1], 1)})`} color={C.orange} />
        </>
      }
    >
      <Plane
        x={[-EXTENT, EXTENT]}
        y={[-EXTENT, EXTENT]}
        labels
        background={<Heatmap value={(p) => sigmoid(dot(w, p) + b)} deps={[w[0], w[1], b]} floor={0} strength={0.45} res={96} />}
      >
        <Path points={[add(base, along), add(base, scale(along, -1))]} color={C.ink} width={1.5} dashed />
        <Label at={inside(add(base, add(scale(dir, 2.6), scale(perp, 1.5))))} color={C.ink} plain>
          fires (a ≈ 1)
        </Label>
        <Label at={inside(add(base, add(scale(dir, -2.6), scale(perp, -1.5))))} color={C.muted} plain>
          silent (a ≈ 0)
        </Label>
        <Arrow to={x} color={C.orange} width={2} label="x" />
        <Arrow to={w} color={C.blue} width={3} label="w" />
        <Handle at={x} onChange={setX} color={C.orange} />
        <Handle at={w} onChange={setW} color={C.blue} />
      </Plane>
    </Figure>
  )
}
