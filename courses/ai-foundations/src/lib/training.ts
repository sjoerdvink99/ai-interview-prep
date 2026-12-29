import { gaussianSampler, norm, range, sigmoid, type Vec } from '@core/lib/math'

export type Optimizer = 'sgd' | 'momentum' | 'adam'

export function descend(optimizer: Optimizer, gradient: (p: Vec) => Vec, start: Vec, rate: number, steps: number): Vec[] {
  const path: Vec[] = [start]
  let velocity: Vec = [0, 0]
  let square: Vec = [0, 0]
  for (let t = 1; t <= steps; t++) {
    const p = path[path.length - 1]
    const g = gradient(p)
    const each = (f: (i: 0 | 1) => number): Vec => [f(0), f(1)]
    let next: Vec
    if (optimizer === 'sgd') {
      next = each((i) => p[i] - rate * g[i])
    } else if (optimizer === 'momentum') {
      velocity = each((i) => 0.9 * velocity[i] + 0.1 * g[i])
      next = each((i) => p[i] - rate * velocity[i])
    } else {
      velocity = each((i) => 0.9 * velocity[i] + 0.1 * g[i])
      square = each((i) => 0.999 * square[i] + 0.001 * g[i] ** 2)
      next = each((i) => p[i] - (rate * (velocity[i] / (1 - 0.9 ** t))) / (Math.sqrt(square[i] / (1 - 0.999 ** t)) + 1e-8))
    }
    if (!next.every(Number.isFinite) || norm(next) > 1e3) break
    path.push(next)
  }
  return path
}

export interface DeepNetwork {
  depth: number
  activation: 'sigmoid' | 'relu'
  skip: boolean
}

const WIDTH = 24

export function gradientSizes({ depth, activation, skip }: DeepNetwork) {
  const sample = gaussianSampler(11)
  const gain = Math.sqrt((activation === 'relu' ? 2 : 1) / WIDTH) * (skip ? 1 / Math.sqrt(depth) : 1)
  const f = activation === 'relu' ? (z: number) => Math.max(0, z) : sigmoid
  const slope = activation === 'relu' ? (z: number) => (z > 0 ? 1 : 0) : (z: number) => sigmoid(z) * (1 - sigmoid(z))
  const weights = range(depth).map(() => range(WIDTH).map(() => range(WIDTH).map(() => sample() * gain)))
  let h = range(WIDTH).map(sample)
  const slopes = weights.map((W) => {
    const z = W.map((row) => row.reduce((sum, w, j) => sum + w * h[j], 0))
    h = z.map((value, i) => f(value) + (skip ? h[i] : 0))
    return z.map(slope)
  })
  let gradient = range(WIDTH).map(sample)
  const start = Math.hypot(...gradient)
  const sizes = Array<number>(depth)
  for (let layer = depth - 1; layer >= 0; layer--) {
    sizes[layer] = Math.hypot(...gradient) / start
    const local = gradient.map((g, i) => g * slopes[layer][i])
    const incoming = gradient
    gradient = range(WIDTH).map((j) => local.reduce((sum, g, i) => sum + g * weights[layer][i][j], 0) + (skip ? incoming[j] : 0))
  }
  return sizes
}

export const REPLICATED_CHINCHILLA = { floor: 1.8172, a: 482.01, alpha: 0.3478, b: 2085.43, beta: 0.3658 }

export function predictedLoss(parameters: number, tokens: number) {
  const { floor, a, alpha, b, beta } = REPLICATED_CHINCHILLA
  return floor + a / parameters ** alpha + b / tokens ** beta
}

export const tokensFor = (compute: number, parameters: number) => compute / (6 * parameters)

export function bestSize(compute: number) {
  const sizes = range(1201).map((i) => 10 ** (6 + i / 150))
  return sizes.reduce((best, n) => (predictedLoss(n, tokensFor(compute, n)) < predictedLoss(best, tokensFor(compute, best)) ? n : best))
}

export const loraParameters = (width: number, rank: number) => 2 * width * rank
