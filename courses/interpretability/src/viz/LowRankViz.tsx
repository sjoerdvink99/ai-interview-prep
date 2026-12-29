import { useState } from 'react'
import { add, dot, fmt, fromAngle, gaussianSampler, scale, unit, type Vec } from '@core/lib/math'
import { Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { Arrow, C, Dot, Handle, Path, Plane, Segment } from '@core/viz/Plane'

const POINTS: Vec[] = (() => {
  const g = gaussianSampler(5)
  return Array.from({ length: 28 }, () => [1.4 * g() - 0.4, 0.9 * g() - 0.6] as Vec)
})()

const std = (xs: number[]) => {
  const m = xs.reduce((s, x) => s + x, 0) / xs.length
  return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / xs.length)
}

export function LowRankViz() {
  const [r, setR] = useState<Vec>(fromAngle(0.5, 3))
  const [w, setW] = useState(0)
  const [b, setB] = useState(2)
  const rh = unit(r)
  const perp: Vec = [-rh[1], rh[0]]
  const edit = (h: Vec) => add(h, scale(rh, w * dot(rh, h) + b - dot(rh, h)))
  const edited = POINTS.map(edit)
  const before = POINTS.map((h) => dot(rh, h))
  const after = edited.map((h) => dot(rh, h))

  return (
    <Figure
      caption="Grey dots are activations before the edit, aqua dots after; thin lines connect each pair. Drag r, the direction being edited. Every point moves only along r, never sideways. Add (w = 1) shifts all points by the same amount b. Replace (w = 0) lines every point up on the dashed line, where its reading along r equals b."
      controls={
        <>
          <Formula>
            {
              '\\Phi(\\mathbf{h}) = \\mathbf{h} + \\mathbf{r}\\big(w\\,\\mathbf{r}^\\top\\mathbf{h} + b - \\mathbf{r}^\\top\\mathbf{h}\\big)'
            }
          </Formula>
          <Slider label="w" value={w} onChange={setW} min={0} max={1} step={0.05} digits={2} color={C.violet} />
          <Slider label="b" value={b} onChange={setB} min={-3} max={3} step={0.1} color={C.aqua} />
          <div className="chip-row">
            <button className="chip" aria-pressed={w === 1} onClick={() => setW(1)}>
              Add (w = 1)
            </button>
            <button className="chip" aria-pressed={w === 0} onClick={() => setW(0)}>
              Replace (w = 0)
            </button>
          </div>
          <Readout label="\text{spread along } \mathbf{r}\text{: before}" value={fmt(std(before))} color={C.muted} />
          <Readout label="\text{spread along } \mathbf{r}\text{: after}" value={fmt(std(after))} color={C.aqua} />
          <Readout
            label="\text{sideways movement}"
            value={fmt(Math.max(...edited.map((h, i) => Math.abs(dot(perp, h) - dot(perp, POINTS[i])))))}
          />
        </>
      }
    >
      <Plane x={[-5, 5]} y={[-5, 5]}>
        <Path points={[scale(rh, -9), scale(rh, 9)]} color={C.faint} width={1} />
        {w < 1 && (
          <Path points={[add(scale(rh, b), scale(perp, -9)), add(scale(rh, b), scale(perp, 9))]} color={C.aqua} width={1.25} dashed />
        )}
        {POINTS.map((p, i) => (
          <Segment key={`s${i}`} from={p} to={edited[i]} color={C.faint} width={1} dashed={false} />
        ))}
        {POINTS.map((p, i) => (
          <Dot key={`o${i}`} at={p} color={C.muted} r={3} opacity={0.5} />
        ))}
        {edited.map((p, i) => (
          <Dot key={`e${i}`} at={p} color={C.aqua} r={4} opacity={0.85} />
        ))}
        <Arrow to={r} color={C.violet} label="r" />
        <Handle at={r} onChange={(p) => setR(p[0] || p[1] ? p : [0.1, 0])} color={C.violet} />
      </Plane>
    </Figure>
  )
}
