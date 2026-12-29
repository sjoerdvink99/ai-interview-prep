import { useEffect, useState } from 'react'
import { classicalMDS } from '../lib/embedding'
import { fmt, gaussianSampler, range, type Vec } from '@core/lib/math'
import { ControlLabel, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C, Dot, Label, Plane, Segment } from '@core/viz/Plane'

const N = 12
const MAX_STEPS = 600

const helix = range(N).map((i) => {
  const t = (i / (N - 1)) * 3.4 * Math.PI
  return [1.4 * Math.cos(t), 1.4 * Math.sin(t), 0.35 * t]
})

const euclid = range(N).map((i) => range(N).map((j) => Math.hypot(...helix[i].map((x, k) => x - helix[j][k]))))
const geodesic = range(N).map((i) =>
  range(N).map((j) => range(Math.abs(i - j)).reduce((s, k) => s + euclid[Math.min(i, j) + k][Math.min(i, j) + k + 1], 0)),
)

const TARGETS = { straight: euclid, geodesic }
type Target = keyof typeof TARGETS

function initial(seed: number): Vec[] {
  const g = gaussianSampler(seed)
  return range(N).map(() => [g(), g()])
}

const dist2 = (a: Vec, b: Vec) => Math.hypot(a[0] - b[0], a[1] - b[1]) || 1e-6

function stress(y: Vec[], D: number[][]) {
  let [num, den] = [0, 0]
  for (let i = 0; i < N; i++)
    for (let j = i + 1; j < N; j++) {
      num += (dist2(y[i], y[j]) - D[i][j]) ** 2
      den += D[i][j] ** 2
    }
  return Math.sqrt(num / den)
}

function step(y: Vec[], D: number[][], lr = 0.04): Vec[] {
  return y.map((yi, i) => {
    const grad = y.reduce<Vec>(
      (g, yj, j) => {
        if (i === j) return g
        const d = dist2(yi, yj)
        const k = (2 * (d - D[i][j])) / d
        return [g[0] + k * (yi[0] - yj[0]), g[1] + k * (yi[1] - yj[1])]
      },
      [0, 0],
    )
    return [yi[0] - (lr * grad[0]) / N, yi[1] - (lr * grad[1]) / N]
  })
}

export function MDSViz() {
  const [target, setTarget] = useState<Target>('straight')
  const [y, setY] = useState<Vec[]>(() => initial(5))
  const [seed, setSeed] = useState(6)
  const [steps, setSteps] = useState(0)
  const [playing, setPlaying] = useState(true)
  const D = TARGETS[target]
  const extent = target === 'geodesic' ? 8.5 : 4

  useEffect(() => {
    if (!playing) return
    let frame = requestAnimationFrame(function loop() {
      setY((prev) => range(4).reduce((acc) => step(acc, D), prev))
      setSteps((s) => s + 4)
      frame = requestAnimationFrame(loop)
    })
    return () => cancelAnimationFrame(frame)
  }, [playing, D])

  useEffect(() => {
    if (steps >= MAX_STEPS) setPlaying(false)
  }, [steps])

  const restart = () => {
    setY(initial(seed))
    setSeed(seed + 1)
    setSteps(0)
    setPlaying(true)
  }

  const springs = range(N).flatMap((i) => range(i).map((j) => ({ i, j, error: dist2(y[i], y[j]) - D[i][j] })))

  return (
    <Figure
      caption="Twelve points on a 3D helix, numbered in order along the curve. Every pair is joined by a spring whose rest length is their distance in 3D. Gradient descent moves the points until the springs relax. Orange springs are too long in 2D, blue springs are too short, faint springs are about right."
      controls={
        <>
          <ControlLabel>Distance to preserve</ControlLabel>
          <Segmented
            options={[
              { value: 'straight', label: 'straight-line' },
              { value: 'geodesic', label: 'along the curve' },
            ]}
            value={target}
            onChange={(t) => {
              setTarget(t)
              restart()
            }}
          />
          <div className="chip-row">
            <button
              className="chip"
              onClick={() => {
                if (steps >= MAX_STEPS) setSteps(0)
                setPlaying(!playing)
              }}
              aria-pressed={playing}
            >
              {playing ? 'Pause' : 'Play'}
            </button>
            <button className="chip" onClick={restart}>
              Restart
            </button>
            <button
              className="chip"
              onClick={() => {
                setY(classicalMDS(D))
                setPlaying(false)
              }}
            >
              Jump to classical MDS
            </button>
          </div>
          <Readout label="\text{relative stress}" value={fmt(stress(y, D), 3)} color={C.violet} />
          <Readout label="\text{gradient steps}" value={steps} />
          <Readout label="\text{spring too long}" value="pulls in" color={C.orange} />
          <Readout label="\text{spring too short}" value="pushes out" color={C.blue} />
        </>
      }
    >
      <Plane x={[-extent, extent]} y={[-extent, extent]} grid={extent > 5 ? 2 : 1}>
        {springs.map(({ i, j, error }) => (
          <Segment
            key={`${i}-${j}`}
            from={y[i]}
            to={y[j]}
            dashed={false}
            width={1.5}
            color={`color-mix(in srgb, ${error > 0 ? C.orange : C.blue} ${Math.min(90, Math.abs(error) * 120)}%, transparent)`}
          />
        ))}
        {y.map((p, i) => i > 0 && <Segment key={`c${i}`} from={y[i - 1]} to={p} dashed={false} width={2.5} color={C.faint} />)}
        {y.map((p, i) => (
          <Dot key={i} at={p} r={5} color={C.ink} />
        ))}
        {y.map((p, i) => (
          <Label key={`l${i}`} at={p} dy={-10} color={C.muted}>
            {i + 1}
          </Label>
        ))}
      </Plane>
    </Figure>
  )
}
