import { useMemo, useState } from 'react'
import { add, fmt, norm, scale, type Vec } from '@core/lib/math'
import { Heatmap } from '@core/viz/Heatmap'
import { Figure, Formula, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C, Dot, Handle, Label, Path, Plane } from '@core/viz/Plane'

const SURFACES = {
  bowl: { tex: '\\tfrac{1}{4}(x^2 + 2y^2)', f: ([x, y]: Vec) => (x * x + 2 * y * y) / 4, grad: ([x, y]: Vec): Vec => [x / 2, y] },
  ravine: { tex: '\\tfrac{1}{10}x^2 + 2y^2', f: ([x, y]: Vec) => 0.1 * x * x + 2 * y * y, grad: ([x, y]: Vec): Vec => [0.2 * x, 4 * y] },
  saddle: { tex: '\\tfrac{1}{4}(x^2 - y^2)', f: ([x, y]: Vec) => (x * x - y * y) / 4, grad: ([x, y]: Vec): Vec => [x / 2, -y / 2] },
}

type Surface = keyof typeof SURFACES

const EXTENT = 4

const inside = ([x, y]: Vec) => Math.abs(x) <= EXTENT && Math.abs(y) <= EXTENT

export function DescentViz() {
  const [surface, setSurface] = useState<Surface>('ravine')
  const [p, setP] = useState<Vec>([-3.5, 1.5])
  const [lr, setLr] = useState(0.45)
  const [steps, setSteps] = useState(15)
  const { f, grad, tex } = SURFACES[surface]

  const path = useMemo(() => {
    const points: Vec[] = [p]
    for (let i = 0; i < steps; i++) {
      const last = points[points.length - 1]
      const next = add(last, scale(grad(last), -lr))
      if (!Number.isFinite(next[0]) || norm(next) > 1e3) break
      points.push(next)
    }
    return points
  }, [p, lr, steps, grad])
  const end = path[path.length - 1]

  return (
    <Figure
      caption="Stronger blue means a higher loss, and the bands are contour lines. The blue dot is where descent starts, and each orange dot is one step. Drag the start, then change the learning rate and the number of steps."
      controls={
        <>
          <Segmented options={['bowl', 'ravine', 'saddle'] as const} value={surface} onChange={setSurface} />
          <Formula>{`f(x, y) = ${tex}`}</Formula>
          <Slider label="\eta\ \text{(learning rate)}" value={lr} onChange={setLr} min={0.01} max={1.2} step={0.01} digits={2} />
          <Slider label="\text{number of steps}" value={steps} onChange={setSteps} min={0} max={40} step={1} digits={0} />
          <Formula>{'\\theta_{t+1} = \\theta_t - \\eta\\,\\nabla f(\\theta_t)'}</Formula>
          <Readout label="f\ \text{at the start}" value={fmt(f(p))} color={C.blue} />
          <Readout label="f\ \text{after the last step}" value={norm(end) > 50 ? 'diverged' : fmt(f(end), 3)} color={C.orange} />
        </>
      }
    >
      <Plane x={[-EXTENT, EXTENT]} y={[-EXTENT, EXTENT]} grid={false} labels={false}>
        <Heatmap value={SURFACES[surface].f} deps={[surface]} normalize gamma={0.5} bands={10} strength={0.54} res={200} />
        <Path points={path} color={C.orange} width={2} />
        {path
          .slice(1)
          .filter(inside)
          .map((q, i) => (
            <Dot key={i} at={q} color={C.orange} r={3} />
          ))}
        <Dot at={[0, 0]} color={C.muted} r={2.5} />
        <Label at={[0.2, 0.2]} anchor="start" color={C.muted} plain>
          {surface === 'saddle' ? 'saddle' : 'min'}
        </Label>
        <Handle at={p} onChange={setP} color={C.blue} />
      </Plane>
    </Figure>
  )
}
