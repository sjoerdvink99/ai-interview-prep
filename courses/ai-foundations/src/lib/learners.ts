import { dot, range, sigmoid, type Vec } from '@core/lib/math'

export interface Example {
  at: Vec
  label: 0 | 1
}

export type Classifier = (p: Vec) => number

export function nearestNeighbors(data: readonly Example[], k: number): Classifier {
  return (p) => {
    const nearest = data
      .map(({ at, label }) => ({ label, distance: Math.hypot(at[0] - p[0], at[1] - p[1]) }))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, k)
    return nearest.reduce((sum, { label }) => sum + label, 0) / nearest.length
  }
}

export function logisticRegression(data: readonly Example[], steps = 400, rate = 0.3): Classifier {
  let w: Vec = [0, 0]
  let b = 0
  range(steps).forEach(() => {
    const errors = data.map(({ at, label }) => sigmoid(dot(w, at) + b) - label)
    const mean = (f: (at: Vec) => number) => data.reduce((sum, { at }, i) => sum + errors[i] * f(at), 0) / data.length
    const step: Vec = [mean((at) => at[0]), mean((at) => at[1])]
    b -= rate * mean(() => 1)
    w = [w[0] - rate * step[0], w[1] - rate * step[1]]
  })
  return (p) => sigmoid(dot(w, p) + b)
}

const gini = (data: readonly Example[]) => {
  if (!data.length) return 0
  const p = data.reduce((sum, { label }) => sum + label, 0) / data.length
  return 2 * p * (1 - p)
}

export function decisionTree(data: readonly Example[], depth: number): Classifier {
  const share = data.reduce((sum, { label }) => sum + label, 0) / (data.length || 1)
  if (!depth || !gini(data)) return () => share
  const splits = ([0, 1] as const).flatMap((axis) => {
    const values = [...new Set(data.map(({ at }) => at[axis]))].sort((a, b) => a - b)
    return values.slice(1).map((value, i) => {
      const cut = (value + values[i]) / 2
      const low = data.filter(({ at }) => at[axis] < cut)
      const high = data.filter(({ at }) => at[axis] >= cut)
      return { axis, cut, low, high, impurity: low.length * gini(low) + high.length * gini(high) }
    })
  })
  if (!splits.length) return () => share
  const best = splits.reduce((a, b) => (b.impurity < a.impurity ? b : a))
  const [low, high] = [decisionTree(best.low, depth - 1), decisionTree(best.high, depth - 1)]
  return (p) => (p[best.axis] < best.cut ? low(p) : high(p))
}

export const accuracy = (classify: Classifier, data: readonly Example[]) =>
  data.filter(({ at, label }) => (classify(at) >= 0.5 ? 1 : 0) === label).length / data.length

export function solve(matrix: number[][], target: number[]) {
  const rows = matrix.map((row, i) => [...row, target[i]])
  const n = rows.length
  for (let col = 0; col < n; col++) {
    const pivot = range(n - col).reduce((best, k) => (Math.abs(rows[col + k][col]) > Math.abs(rows[best][col]) ? col + k : best), col)
    ;[rows[col], rows[pivot]] = [rows[pivot], rows[col]]
    for (let row = 0; row < n; row++) {
      if (row === col) continue
      const factor = rows[row][col] / rows[col][col]
      for (let j = col; j <= n; j++) rows[row][j] -= factor * rows[col][j]
    }
  }
  return rows.map((row, i) => row[n] / row[i])
}

export function fitPolynomial(points: readonly Vec[], degree: number, decay = 0) {
  const powers = range(degree + 1)
  const normal = powers.map((i) =>
    powers.map(
      (j) => points.reduce((sum, [x]) => sum + x ** (i + j), 0) / points.length + (i === j && i > 0 ? decay : 0) + (i === j ? 1e-10 : 0),
    ),
  )
  const weights = solve(
    normal,
    powers.map((i) => points.reduce((sum, [x, y]) => sum + y * x ** i, 0) / points.length),
  )
  return (x: number) => weights.reduce((sum, w, i) => sum + w * x ** i, 0)
}

export const meanSquaredError = (f: (x: number) => number, points: readonly Vec[]) =>
  points.reduce((sum, [x, y]) => sum + (f(x) - y) ** 2, 0) / points.length
