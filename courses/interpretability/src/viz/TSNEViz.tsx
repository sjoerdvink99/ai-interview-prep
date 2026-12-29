import { useEffect, useMemo, useRef, useState } from 'react'
import { fmt, gaussianSampler, range, type Vec } from '@core/lib/math'
import { Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Plane } from '@core/viz/Plane'

const DIM = 10
const COLORS = [C.blue, C.orange, C.aqua, C.violet]
const CLUSTERS = [
  { n: 35, spread: 0.4, name: 'A: tight' },
  { n: 35, spread: 1.6, name: 'B: wide (4× spread)' },
  { n: 30, spread: 0.4, name: 'C: tight, next to A' },
  { n: 20, spread: 0.15, stretch: 5, name: 'D: long and thin' },
]
const MAX_ITER = 1000
const LEARNING_RATE = 10

function makeData() {
  const g = gaussianSampler(31)
  const centers = CLUSTERS.map(() => range(DIM).map(() => 4 * g()))
  centers[2] = centers[0].map((x, k) => x + (k === 0 ? 3 : 0))
  const axis = range(DIM).map(() => g())
  const axisNorm = Math.hypot(...axis)
  const points: number[][] = []
  const label: number[] = []
  CLUSTERS.forEach((c, ci) =>
    range(c.n).forEach(() => {
      const t = c.stretch ? c.stretch * g() : 0
      points.push(centers[ci].map((x, k) => x + c.spread * g() + (t * axis[k]) / axisNorm))
      label.push(ci)
    }),
  )
  return { points, label }
}

function affinities(X: number[][], perplexity: number) {
  const n = X.length
  const D = X.map((a) => X.map((b) => a.reduce((s, x, k) => s + (x - b[k]) ** 2, 0)))
  const target = Math.log(perplexity)
  const P = range(n).map(() => range(n).map(() => 0))
  for (let i = 0; i < n; i++) {
    let [beta, lo, hi] = [1, 0, Infinity]
    for (let it = 0; it < 60; it++) {
      let sum = 0
      let weighted = 0
      for (let j = 0; j < n; j++) {
        if (j === i) continue
        const p = Math.exp(-D[i][j] * beta)
        P[i][j] = p
        sum += p
        weighted += D[i][j] * p
      }
      sum = sum || 1e-12
      const H = Math.log(sum) + (beta * weighted) / sum
      for (let j = 0; j < n; j++) P[i][j] /= sum
      if (Math.abs(H - target) < 1e-5) break
      if (H > target) [lo, beta] = [beta, hi === Infinity ? beta * 2 : (beta + hi) / 2]
      else [hi, beta] = [beta, (beta + lo) / 2]
    }
  }
  return P.map((row, i) => row.map((p, j) => Math.max((p + P[j][i]) / (2 * n), 1e-12)))
}

function initial(n: number): Vec[] {
  const g = gaussianSampler(77)
  return range(n).map(() => [0.01 * g(), 0.01 * g()])
}

function iterate(state: { Y: Vec[]; V: Vec[]; G: Vec[]; iter: number }, P: number[][]) {
  const { Y, V, G, iter } = state
  const n = Y.length
  const exaggeration = iter < 100 ? 12 : 1
  const momentum = iter < 250 ? 0.5 : 0.8
  const num = Y.map((a) => Y.map((b) => 1 / (1 + (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)))
  let Z = 0
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) Z += num[i][j]
  let kl = 0
  for (let i = 0; i < n; i++) {
    const grad: Vec = [0, 0]
    for (let j = 0; j < n; j++) {
      if (i === j) continue
      const q = Math.max(num[i][j] / Z, 1e-12)
      const m = 4 * (exaggeration * P[i][j] - q) * num[i][j]
      grad[0] += m * (Y[i][0] - Y[j][0])
      grad[1] += m * (Y[i][1] - Y[j][1])
      kl += P[i][j] * Math.log(P[i][j] / q)
    }
    for (const k of [0, 1]) {
      G[i][k] = Math.sign(grad[k]) === Math.sign(V[i][k]) ? Math.max(0.01, G[i][k] * 0.8) : G[i][k] + 0.2
      V[i][k] = momentum * V[i][k] - LEARNING_RATE * G[i][k] * grad[k]
    }
  }
  const moved = Y.map((y, i): Vec => [y[0] + V[i][0], y[1] + V[i][1]])
  const mean = moved.reduce<Vec>((s, y) => [s[0] + y[0] / n, s[1] + y[1] / n], [0, 0])
  return { Y: moved.map((y): Vec => [y[0] - mean[0], y[1] - mean[1]]), V, G, iter: iter + 1, kl }
}

const start = (count: number) => ({
  Y: initial(count),
  V: range(count).map((): Vec => [0, 0]),
  G: range(count).map((): Vec => [1, 1]),
  iter: 0,
  kl: 0,
})

export function TSNEViz() {
  const { points, label } = useMemo(makeData, [])
  const [perplexity, setPerplexity] = useState(30)
  const P = useMemo(() => affinities(points, perplexity), [points, perplexity])
  const state = useRef(start(points.length))
  const [, render] = useState(0)
  const [playing, setPlaying] = useState(true)

  useEffect(() => {
    state.current = start(points.length)
    setPlaying(true)
    render((r) => r + 1)
  }, [P, points.length])

  useEffect(() => {
    if (!playing) return
    let frame = requestAnimationFrame(function loop() {
      for (let k = 0; k < 5 && state.current.iter < MAX_ITER; k++) state.current = iterate(state.current, P)
      render((r) => r + 1)
      if (state.current.iter < MAX_ITER) frame = requestAnimationFrame(loop)
      else setPlaying(false)
    })
    return () => cancelAnimationFrame(frame)
  }, [playing, P])

  const { Y, iter, kl } = state.current
  const extent = Math.max(1e-3, ...Y.flatMap((y) => [Math.abs(y[0]), Math.abs(y[1])])) * 1.12

  return (
    <Figure
      caption="120 points in 10 dimensions, in the four groups listed on the right. t-SNE starts with every point near the center and pulls neighbors together. When it settles, compare sizes: the wide group B comes out about as big as the tight ones. Then move the perplexity slider: the picture changes, the data does not."
      controls={
        <>
          <Slider label="\text{perplexity}" value={perplexity} onChange={setPerplexity} min={5} max={50} step={1} digits={0} />
          <div className="chip-row">
            <button className="chip" onClick={() => setPlaying(!playing)} aria-pressed={playing}>
              {playing ? 'Pause' : iter < MAX_ITER ? 'Resume' : 'Done'}
            </button>
            <button
              className="chip"
              onClick={() => {
                state.current = start(points.length)
                setPlaying(true)
                render((r) => r + 1)
              }}
            >
              Restart
            </button>
          </div>
          <Readout label="\text{iteration}" value={iter < 100 ? `${iter} (exaggerating)` : `${iter} / ${MAX_ITER}`} />
          <Readout label="\text{mismatch }\mathrm{KL}(P\,\|\,Q)" value={iter ? fmt(kl, 2) : '–'} />
          <hr className="controls-divider" />
          {CLUSTERS.map((c, i) => (
            <Readout key={c.name} label={`\\text{${c.name}}`} value={c.n} color={COLORS[i]} />
          ))}
        </>
      }
    >
      <Plane x={[-extent, extent]} y={[-extent, extent]} grid={false} axes={false}>
        {Y.map((y, i) => (
          <Dot key={i} at={y} r={4} color={COLORS[label[i]]} />
        ))}
      </Plane>
    </Figure>
  )
}
