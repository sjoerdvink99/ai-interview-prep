import { useState } from 'react'
import { fmt, norm, type Vec } from '@core/lib/math'
import { descend, type Optimizer } from '../lib/training'
import { Figure, Readout, Slider, Toggle } from '@core/viz/Figure'
import { Heatmap } from '@core/viz/Heatmap'
import { C, Dot, Handle, Label, Path, Plane } from '@core/viz/Plane'

const height = ([x, y]: Vec) => 0.02 * x * x + 2 * y * y
const gradient = ([x, y]: Vec): Vec => [0.04 * x, 4 * y]

const METHODS: { id: Optimizer; name: string; color: string; rate: number }[] = [
  { id: 'sgd', name: 'Plain descent', color: C.orange, rate: 0.4 },
  { id: 'momentum', name: 'Momentum', color: C.aqua, rate: 1 },
  { id: 'adam', name: 'Adam', color: C.violet, rate: 0.2 },
]

export function OptimizerViz() {
  const [start, setStart] = useState<Vec>([-3.5, 1.5])
  const [steps, setSteps] = useState(40)
  const [shown, setShown] = useState<Record<Optimizer, boolean>>({ sgd: true, momentum: true, adam: true })
  const runs = METHODS.map((method) => ({ ...method, path: descend(method.id, gradient, start, method.rate, steps) }))

  return (
    <Figure
      caption="A long narrow valley seen from above. Stronger blue is a higher loss, and the lowest point is in the middle. All three methods start at the blue dot and take the same number of steps. Drag the dot to start somewhere else."
      controls={
        <>
          <Slider label="\text{steps}" value={steps} onChange={setSteps} min={0} max={80} step={1} digits={0} />
          {METHODS.map(({ id, name, rate }) => (
            <Toggle
              key={id}
              label={`${name} (learning rate ${rate})`}
              checked={shown[id]}
              onChange={(on) => setShown({ ...shown, [id]: on })}
            />
          ))}
          {runs.map(({ id, name, color, path }) => (
            <Readout key={id} label={`\\text{loss, ${name.toLowerCase()}}`} value={fmt(height(path[path.length - 1]), 4)} color={color} />
          ))}
        </>
      }
    >
      <Plane x={[-4, 4]} y={[-2.4, 2.4]} grid={false} axes={false}>
        <Heatmap value={height} deps={[]} normalize gamma={0.5} bands={10} strength={0.5} res={180} />
        {runs
          .filter(({ id }) => shown[id])
          .map(({ id, color, path }) => (
            <g key={id}>
              <Path points={path} color={color} width={2.5} />
              {path.slice(1).map((p, i) => norm(p) < 6 && <Dot key={i} at={p} color={color} r={3} />)}
            </g>
          ))}
        <Label at={[0, 0]} dy={-8} color={C.muted} plain>
          lowest
        </Label>
        <Dot at={[0, 0]} color={C.muted} r={3} />
        <Handle at={start} onChange={setStart} color={C.blue} />
      </Plane>
    </Figure>
  )
}
