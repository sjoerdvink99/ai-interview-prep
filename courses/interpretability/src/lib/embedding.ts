import { gaussianSampler, range, seeded, type Vec } from '@core/lib/math'

export type Point = number[]

const distance = (a: Point, b: Point) => Math.sqrt(a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0))

export const distances = (points: Point[]) => points.map((a) => points.map((b) => distance(a, b)))

export const neighbors = (D: number[][], k: number) =>
  D.map((row, i) =>
    row
      .map((d, j) => [d, j])
      .filter(([, j]) => j !== i)
      .sort((a, b) => a[0] - b[0])
      .slice(0, k)
      .map(([, j]) => j),
  )

export function topEigen(M: number[][], count: number) {
  const n = M.length
  const A = M.map((row) => [...row])
  const rand = seeded(3)
  return range(count).map(() => {
    let v = range(n).map(() => rand() - 0.5)
    let value = 0
    for (let it = 0; it < 300; it++) {
      const w = A.map((row) => row.reduce((s, a, j) => s + a * v[j], 0))
      const len = Math.hypot(...w) || 1
      value = w.reduce((s, x, i) => s + x * v[i], 0)
      v = w.map((x) => x / len)
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) A[i][j] -= value * v[i] * v[j]
    return { value, vector: v }
  })
}

export function covariance(points: Point[]) {
  const d = points[0].length
  const mean = range(d).map((j) => points.reduce((s, p) => s + p[j], 0) / points.length)
  const X = points.map((p) => p.map((v, j) => v - mean[j]))
  return { X, cov: range(d).map((a) => range(d).map((b) => X.reduce((s, p) => s + p[a] * p[b], 0) / X.length)) }
}

export function pca2(points: Point[]): Vec[] {
  const { X, cov } = covariance(points)
  const [e1, e2] = topEigen(cov, 2)
  return X.map((p) => [p.reduce((s, v, j) => s + v * e1.vector[j], 0), p.reduce((s, v, j) => s + v * e2.vector[j], 0)])
}

export function classicalMDS(D: number[][]): Vec[] {
  const n = D.length
  const S = D.map((row) => row.map((d) => d * d))
  const rowMean = S.map((row) => row.reduce((s, x) => s + x, 0) / n)
  const all = rowMean.reduce((s, x) => s + x, 0) / n
  const B = S.map((row, i) => row.map((x, j) => -0.5 * (x - rowMean[i] - rowMean[j] + all)))
  const [e1, e2] = topEigen(B, 2)
  return range(n).map((i) => [e1.vector[i] * Math.sqrt(Math.max(e1.value, 0)), e2.vector[i] * Math.sqrt(Math.max(e2.value, 0))])
}

export function isomap(D: number[][], k: number): Vec[] {
  const n = D.length
  const G = D.map((row, i) => row.map((_, j) => (i === j ? 0 : Infinity)))
  neighbors(D, k).forEach((js, i) => js.forEach((j) => (G[i][j] = G[j][i] = D[i][j])))
  for (let m = 0; m < n; m++)
    for (let i = 0; i < n; i++) {
      const gim = G[i][m]
      if (gim === Infinity) continue
      for (let j = 0; j < n; j++) if (gim + G[m][j] < G[i][j]) G[i][j] = gim + G[m][j]
    }
  const finite = Math.max(...G.flat().filter(Number.isFinite))
  return classicalMDS(G.map((row) => row.map((d) => (Number.isFinite(d) ? d : 1.5 * finite))))
}

export function fit(points: Vec[], extent = 4): Vec[] {
  const xs = points.map((p) => p[0])
  const ys = points.map((p) => p[1])
  const [cx, cy] = [(Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2]
  const half = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2 || 1
  return points.map(([x, y]) => [((x - cx) / half) * extent, ((y - cy) / half) * extent])
}

export function swissRoll(n: number, seed: number) {
  const rand = seeded(seed)
  const g = gaussianSampler(seed + 1)
  return range(n).map(() => {
    const t = 1.5 * Math.PI + 3 * Math.PI * rand()
    const h = 16 * rand()
    return { t, h, x: [t * Math.cos(t) + 0.25 * g(), h + 0.25 * g(), t * Math.sin(t) + 0.25 * g()] }
  })
}
