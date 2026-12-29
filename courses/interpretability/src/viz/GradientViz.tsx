import { useState } from 'react'
import { add, fmt, norm, scale, type Vec } from '@core/lib/math'
import { Heatmap } from '@core/viz/Heatmap'
import { Figure, Formula, Readout, Segmented } from '@core/viz/Figure'
import { Arrow, C, Dot, Handle, Label, Plane } from '@core/viz/Plane'

const SURFACES = {
  bowl: { tex: '\\tfrac{1}{4}(x^2 + 2y^2)', f: ([x, y]: Vec) => (x * x + 2 * y * y) / 4, grad: ([x, y]: Vec): Vec => [x / 2, y] },
  ravine: { tex: '\\tfrac{1}{10}x^2 + 2y^2', f: ([x, y]: Vec) => 0.1 * x * x + 2 * y * y, grad: ([x, y]: Vec): Vec => [0.2 * x, 4 * y] },
  saddle: { tex: '\\tfrac{1}{4}(x^2 - y^2)', f: ([x, y]: Vec) => (x * x - y * y) / 4, grad: ([x, y]: Vec): Vec => [x / 2, -y / 2] },
}

type Surface = keyof typeof SURFACES

const EXTENT = 4

const cap = (v: Vec, max: number): Vec => (norm(v) > max ? scale(v, max / norm(v)) : v)

export function GradientViz() {
  const [surface, setSurface] = useState<Surface>('bowl')
  const [p, setP] = useState<Vec>([-2, 1.5])
  const { f, grad, tex } = SURFACES[surface]
  const g = grad(p)

  return (
    <Figure
      caption="Stronger blue means a higher value of f; the bands are contour lines. Drag the point: orange is the gradient (steepest uphill), aqua is its negative (steepest downhill). Arrow lengths are capped so they stay visible."
      controls={
        <>
          <Segmented options={['bowl', 'ravine', 'saddle'] as const} value={surface} onChange={setSurface} />
          <Formula>{`f(x, y) = ${tex}`}</Formula>
          <Readout label="f(x, y)" value={fmt(f(p))} />
          <Readout label="\nabla f" value={`(${fmt(g[0])}, ${fmt(g[1])})`} color={C.orange} />
          <Readout label="-\nabla f" value={`(${fmt(-g[0])}, ${fmt(-g[1])})`} color={C.aqua} />
          <Readout label="\|\nabla f\|\ \text{(steepness)}" value={fmt(norm(g))} />
        </>
      }
    >
      <Plane x={[-EXTENT, EXTENT]} y={[-EXTENT, EXTENT]} grid={false} labels={false}>
        <Heatmap value={SURFACES[surface].f} deps={[surface]} normalize gamma={0.5} bands={10} strength={0.54} res={200} />
        <Arrow from={p} to={add(p, cap(g, 1.8))} color={C.orange} label="∇f" />
        <Arrow from={p} to={add(p, cap(scale(g, -1), 1.8))} color={C.aqua} label="−∇f" />
        <Dot at={[0, 0]} color={C.muted} r={2.5} />
        <Label at={[0.2, 0.2]} anchor="start" color={C.muted} plain>
          {surface === 'saddle' ? 'saddle' : 'min'}
        </Label>
        <Handle at={p} onChange={setP} color={C.ink} />
      </Plane>
    </Figure>
  )
}
