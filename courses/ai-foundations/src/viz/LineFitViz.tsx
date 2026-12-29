import { useState } from 'react'
import { fmt, type Vec } from '@core/lib/math'
import { Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'

const HOMES: Vec[] = [
  [3, 1.9],
  [4, 2.1],
  [5, 3.1],
  [6, 3.2],
  [7, 4.3],
  [8, 4.2],
  [9, 5.3],
]
const NEW_HOME = 10

const loss = (w: number, b: number) => HOMES.reduce((sum, [x, y]) => sum + (w * x + b - y) ** 2, 0) / HOMES.length

function learn(w: number, b: number, steps: number) {
  for (let i = 0; i < steps; i++) {
    const errors = HOMES.map(([x, y]) => w * x + b - y)
    const dw = (2 * errors.reduce((sum, e, j) => sum + e * HOMES[j][0], 0)) / HOMES.length
    const db = (2 * errors.reduce((sum, e) => sum + e, 0)) / HOMES.length
    w -= 0.01 * dw
    b -= 0.01 * db
  }
  return { w, b }
}

export function LineFitViz() {
  const [{ w, b }, setLine] = useState({ w: 0.1, b: 3 })
  return (
    <Figure
      caption="Each dot is an apartment that was sold (invented data). The blue line is the model’s guess for every size. The orange bars are its mistakes, and the loss is the average of their squares. The aqua dot is the prediction for a size it has never seen."
      controls={
        <>
          <Formula>{'\\text{price} = w \\cdot \\text{size} + b'}</Formula>
          <Slider label="w\ \text{(slope)}" value={w} onChange={(v) => setLine({ w: v, b })} min={-0.5} max={1.5} step={0.01} digits={2} />
          <Slider label="b\ \text{(start)}" value={b} onChange={(v) => setLine({ w, b: v })} min={-2} max={5} step={0.01} digits={2} />
          <Readout label="\text{loss}" value={fmt(loss(w, b), 3)} color={C.orange} />
          <Readout label="\text{guess for 100 m²}" value={`€${fmt((w * NEW_HOME + b) * 100, 0)}k`} color={C.aqua} />
          <button className="button" onClick={() => setLine(learn(w, b, 1))}>
            Learn 1 step
          </button>
          <button className="button" onClick={() => setLine(learn(w, b, 500))}>
            Learn 500 steps
          </button>
          <button className="button" onClick={() => setLine({ w: 0.1, b: 3 })}>
            Start over
          </button>
        </>
      }
    >
      <Plane x={[0, 11]} y={[0, 7]} height={330}>
        {HOMES.map(([x, y]) => (
          <Segment key={x} from={[x, y]} to={[x, w * x + b]} color={C.orange} width={3} dashed={false} />
        ))}
        <Path
          points={[
            [0, b],
            [11, 11 * w + b],
          ]}
          color={C.blue}
          width={3}
        />
        {HOMES.map((home) => (
          <Dot key={home[0]} at={home} r={5} />
        ))}
        <Dot at={[NEW_HOME, w * NEW_HOME + b]} color={C.aqua} r={6} />
        <Label at={[10.8, 0]} dy={-8} anchor="end" color={C.muted} plain>
          size →
        </Label>
        <Label at={[0.2, 7]} dy={18} anchor="start" color={C.muted} plain>
          ↑ price
        </Label>
      </Plane>
    </Figure>
  )
}
