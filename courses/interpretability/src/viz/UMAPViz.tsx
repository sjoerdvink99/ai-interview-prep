import { useEffect, useMemo, useState } from 'react'
import { gaussianSampler, range, seeded, type Vec } from '@core/lib/math'
import { distances, fit, neighbors, pca2, type Point } from '../lib/embedding'
import { ControlLabel, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C, Dot, Plane, Segment } from '@core/viz/Plane'

const PER_RING = 60
const EPOCHS = 400
const [A, B] = [1.577, 0.895]

function linkedRings(): Point[] {
  const g = gaussianSampler(5)
  const ring = (f: (t: number) => Point) => range(PER_RING).map((i) => f((2 * Math.PI * i) / PER_RING).map((v) => v + 0.12 * g()))
  return [
    ...ring((t) => [2 * Math.cos(t), 2 * Math.sin(t), 0.4 * Math.sin(2 * t)]),
    ...ring((t) => [2 + 2 * Math.cos(t), 0.4 * Math.sin(2 * t), 2 * Math.sin(t)]),
  ]
}

interface Edge {
  i: number
  j: number
  w: number
}

function fuzzyGraph(D: number[][], k: number): Edge[] {
  const nb = neighbors(D, k)
  const weights = new Map<number, number>()
  const n = D.length
  nb.forEach((js, i) => {
    const rho = D[i][js[0]]
    const target = Math.log2(k)
    let [lo, hi, sigma] = [1e-4, 100, 1]
    for (let it = 0; it < 50; it++) {
      sigma = (lo + hi) / 2
      const sum = js.reduce((s, j) => s + Math.exp(-Math.max(0, D[i][j] - rho) / sigma), 0)
      if (sum > target) hi = sigma
      else lo = sigma
    }
    js.forEach((j) => weights.set(i * n + j, Math.exp(-Math.max(0, D[i][j] - rho) / sigma)))
  })
  const edges: Edge[] = []
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      const [a, b] = [weights.get(i * n + j) ?? 0, weights.get(j * n + i) ?? 0]
      const w = a + b - a * b
      if (w > 0) edges.push({ i, j, w })
    }
  return edges
}

const clip = (x: number) => Math.max(-4, Math.min(4, x))

function epoch(Y: Vec[], edges: Edge[], alpha: number, rand: () => number) {
  const next = Y.map((p) => [...p] as Vec)
  for (const { i, j, w } of edges) {
    const [dx, dy] = [next[i][0] - next[j][0], next[i][1] - next[j][1]]
    const d2 = dx * dx + dy * dy
    if (d2 > 0) {
      const coef = (-2 * A * B * d2 ** (B - 1)) / (1 + A * d2 ** B)
      const [gx, gy] = [clip(coef * dx), clip(coef * dy)]
      next[i][0] += alpha * w * gx
      next[i][1] += alpha * w * gy
      next[j][0] -= alpha * w * gx
      next[j][1] -= alpha * w * gy
    }
    const c = Math.floor(rand() * Y.length)
    if (c !== i) {
      const [ex, ey] = [next[i][0] - next[c][0], next[i][1] - next[c][1]]
      const e2 = ex * ex + ey * ey
      const coef = (2 * B) / ((0.001 + e2) * (1 + A * e2 ** B))
      next[i][0] += alpha * clip(coef * ex)
      next[i][1] += alpha * clip(coef * ey)
    }
  }
  return next
}

type Init = 'PCA' | 'random'

export function UMAPViz() {
  const { points, D, pca } = useMemo(() => {
    const points = linkedRings()
    return { points, D: distances(points), pca: fit(pca2(points)) }
  }, [])
  const [k, setK] = useState(6)
  const [init, setInit] = useState<Init>('PCA')
  const edges = useMemo(() => fuzzyGraph(D, k), [D, k])
  const start = useMemo<Vec[]>(() => {
    const rand = seeded(9)
    return init === 'PCA' ? pca.map(([x, y]) => [x * 1.5, y * 1.5]) : points.map(() => [rand() * 12 - 6, rand() * 12 - 6])
  }, [init, pca, points])
  const [layout, setLayout] = useState({ Y: start, done: 0, running: true })

  useEffect(() => setLayout({ Y: start, done: 0, running: true }), [start, edges])

  useEffect(() => {
    if (!layout.running) return
    const rand = seeded(layout.done + 1)
    const frame = requestAnimationFrame(() =>
      setLayout(({ Y, done }) => {
        let next = Y
        const steps = Math.min(8, EPOCHS - done)
        for (let s = 0; s < steps; s++) next = epoch(next, edges, 1 - (done + s) / EPOCHS, rand)
        return { Y: next, done: done + steps, running: done + steps < EPOCHS }
      }),
    )
    return () => cancelAnimationFrame(frame)
  }, [layout, edges])

  const shown = fit(layout.Y)
  const color = (i: number) => (i < PER_RING ? C.blue : C.orange)
  const maxW = Math.max(...edges.map((e) => e.w))
  const bridges = edges.filter(({ i, j }) => i < PER_RING !== j < PER_RING).length

  return (
    <Figure
      caption="Two linked rings in 3D (blue and orange). Left: a flat PCA view with every point joined to its k nearest neighbours; bolder lines are stronger edges, violet lines jump between the rings. Right: a simplified UMAP layout that pulls joined points together and pushes random pairs apart. It reruns whenever you change a setting. Simplified: full-batch updates, fixed a and b, and a PCA or random start instead of UMAP's spectral one."
      controls={
        <>
          <Slider label="k\ \text{(neighbours per point)}" value={k} onChange={setK} min={3} max={15} step={1} digits={0} />
          <ControlLabel>Starting layout</ControlLabel>
          <Segmented options={['PCA', 'random'] as const} value={init} onChange={setInit} />
          <button className="chip" onClick={() => setLayout({ Y: start, done: 0, running: true })}>
            Run again
          </button>
          <Readout label="\text{edges between the rings}" value={bridges} color={C.violet} />
          <Readout label="\text{all edges}" value={edges.length} />
          <Readout label="\text{layout epoch}" value={`${layout.done} / ${EPOCHS}`} />
        </>
      }
    >
      <div className="panels">
        {[pca, shown].map((coords, panel) => (
          <div key={panel} className="panel">
            <ControlLabel>{panel ? 'Simplified UMAP layout' : 'PCA view + neighbour graph'}</ControlLabel>
            <Plane x={[-4.6, 4.6]} y={[-4.6, 4.6]} width={300} grid={false} axes={false}>
              <rect width={300} height={300} rx={8} fill="var(--surface-2)" opacity={0.5} />
              {edges.map(({ i, j, w }) => (
                <g key={`${i}-${j}`} opacity={panel ? 0.25 : 0.15 + 0.6 * (w / maxW)}>
                  <Segment
                    from={coords[i]}
                    to={coords[j]}
                    color={i < PER_RING === j < PER_RING ? C.muted : C.violet}
                    width={1}
                    dashed={false}
                  />
                </g>
              ))}
              {coords.map((p, i) => (
                <Dot key={i} at={p} r={3.2} color={color(i)} />
              ))}
            </Plane>
          </div>
        ))}
      </div>
    </Figure>
  )
}
