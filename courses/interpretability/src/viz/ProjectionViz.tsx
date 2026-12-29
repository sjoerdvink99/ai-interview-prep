import { useMemo, useRef, useState } from 'react'
import { covariance, topEigen } from '../lib/embedding'
import { fmt, gaussianSampler, range, type Vec } from '@core/lib/math'
import { ControlLabel, Figure, Formula, Readout } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'

type V3 = [number, number, number]
type Proj = [V3, V3]

const dot3 = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const dist3 = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
const unit3 = (v: V3) => v.map((x) => x / Math.hypot(...v)) as V3

function makeRings() {
  const g = gaussianSampler(23)
  const noise = () => 0.06 * g()
  const points: V3[] = range(80).map((i) => {
    const t = (2 * Math.PI * Math.floor(i / 2)) / 40
    const [c, s] = [Math.cos(t), Math.sin(t)]
    return i % 2 ? [0.5 + c + noise(), noise(), s + noise()] : [-0.5 + c + noise(), s + noise(), noise()]
  })
  return { points, ring: range(80).map((i) => i % 2) }
}

const camera = (yaw: number, pitch: number): Proj => [
  [Math.cos(yaw), 0, -Math.sin(yaw)],
  [Math.sin(yaw) * Math.sin(pitch), Math.cos(pitch), Math.cos(yaw) * Math.sin(pitch)],
]

function randomProjection(seed: number): Proj {
  const g = gaussianSampler(seed)
  const a = unit3([g(), g(), g()])
  const b = [g(), g(), g()] as V3
  return [a, unit3(b.map((x, i) => x - dot3(a, b) * a[i]) as V3)]
}

export function ProjectionViz() {
  const { points, ring } = useMemo(makeRings, [])
  const pca = useMemo(() => topEigen(covariance(points).cov, 2).map((e) => e.vector as V3) as Proj, [points])
  const [P, setP] = useState<Proj>(camera(0.6, 0.5))
  const [seed, setSeed] = useState(1)
  const view = useRef({ yaw: 0.6, pitch: 0.5, x: 0, y: 0, active: false })
  const projected = points.map((p): Vec => [dot3(P[0], p), dot3(P[1], p)])
  const pairs = useMemo(
    () =>
      range(points.length)
        .flatMap((i) => range(i).map((j) => [i, j]))
        .filter((_, k) => k % 3 === 0),
    [points],
  )
  const shepard = pairs.map(([i, j]): Vec => [
    dist3(points[i], points[j]),
    Math.hypot(projected[i][0] - projected[j][0], projected[i][1] - projected[j][1]),
  ])
  const stress = Math.sqrt(shepard.reduce((s, [a, b]) => s + (a - b) ** 2, 0) / shepard.reduce((s, [a]) => s + a * a, 0))
  const squashed = shepard.filter(([a, b]) => b < 0.5 * a).length / shepard.length
  const row = (v: V3) => v.map((x) => fmt(x)).join(' & ')

  return (
    <Figure
      caption="Left: the 3D rings (blue and orange) as seen by a camera. Drag to rotate it: every view is a linear projection to 2D. Right: one dot per pair of points, true 3D distance across, distance on screen up. Dots on the diagonal kept their distance; dots below it were squashed together."
      controls={
        <>
          <div className="chip-row">
            <button className="chip" onClick={() => setP(pca)}>
              PCA view
            </button>
            <button
              className="chip"
              onClick={() => {
                setP(randomProjection(seed))
                setSeed(seed + 1)
              }}
            >
              Random view
            </button>
          </div>
          <Formula>{`P = \\begin{bmatrix} ${row(P[0])} \\\\ ${row(P[1])} \\end{bmatrix}`}</Formula>
          <Readout label="\text{relative stress}" value={fmt(stress, 2)} color={C.violet} />
          <Readout label="\text{pairs squashed below half}" value={`${fmt(squashed * 100, 0)}%`} />
        </>
      }
    >
      <div className="panels">
        <div
          className="panel is-draggable"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            Object.assign(view.current, { x: e.clientX, y: e.clientY, active: true })
          }}
          onPointerUp={() => (view.current.active = false)}
          onPointerMove={(e) => {
            const v = view.current
            if (!v.active) return
            v.yaw += (e.clientX - v.x) * 0.01
            v.pitch = Math.max(-1.5, Math.min(1.5, v.pitch + (e.clientY - v.y) * 0.01))
            Object.assign(v, { x: e.clientX, y: e.clientY })
            setP(camera(v.yaw, v.pitch))
          }}
        >
          <ControlLabel>Camera view (drag to rotate)</ControlLabel>
          <Plane x={[-2, 2]} y={[-2, 2]} width={300} grid={false} axes={false}>
            {(['x', 'y', 'z'] as const).map((name, i) => {
              const e: V3 = [0, 0, 0]
              e[i] = 0.35
              const tip: Vec = [-1.6 + dot3(P[0], e), -1.6 + dot3(P[1], e)]
              return (
                <g key={name}>
                  <Segment from={[-1.6, -1.6]} to={tip} color={C.muted} dashed={false} />
                  <Label at={tip} color={C.muted} dy={-4}>
                    {name}
                  </Label>
                </g>
              )
            })}
            {projected.map((p, i) => (
              <Dot key={i} at={p} r={3.2} color={ring[i] ? C.orange : C.blue} />
            ))}
          </Plane>
        </div>
        <div className="panel">
          <ControlLabel>↑ distance on screen (2D)</ControlLabel>
          <Plane x={[0, 3]} y={[0, 3]} width={300} grid={1} labels>
            <Path
              points={[
                [0, 0],
                [3, 3],
              ]}
              color={C.muted}
              width={1.5}
              dashed
            />
            {shepard.map((p, k) => (
              <Dot key={k} at={p} r={2.2} color={C.violet} opacity={0.5} />
            ))}
          </Plane>
          <ControlLabel>true distance (3D) →</ControlLabel>
        </div>
      </div>
    </Figure>
  )
}
