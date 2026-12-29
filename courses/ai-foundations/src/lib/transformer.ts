import { range, type Vec } from '@core/lib/math'

export type Mask = 'causal' | 'full'

export const allowed = (mask: Mask, query: number, key: number) => mask === 'full' || key <= query

export function rotate([x, y]: Vec, angle: number): Vec {
  return [x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle)]
}

export type Pattern = 'mlp' | 'convolution' | 'recurrent' | 'graph' | 'attention'

export const GRAPH_EDGES: readonly [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [4, 6],
  [6, 7],
]

const linked = (a: number, b: number) => a === b || GRAPH_EDGES.some(([p, q]) => (p === a && q === b) || (p === b && q === a))

const READS: Record<Pattern, (output: number, input: number) => boolean> = {
  mlp: () => true,
  convolution: (output, input) => Math.abs(output - input) <= 1,
  recurrent: (output, input) => input <= output,
  graph: linked,
  attention: () => true,
}

export function reach(pattern: Pattern, size: number, layers: number) {
  const step = range(size).map((i) => range(size).map((j) => READS[pattern](i, j)))
  return range(layers - 1).reduce<boolean[][]>(
    (seen) => step.map((row) => range(size).map((j) => row.some((reads, k) => reads && seen[k][j]))),
    step,
  )
}

export interface ModelShape {
  vocabulary: number
  width: number
  context: number
  layers: number
}

export const GPT2_SMALL: ModelShape = { vocabulary: 50257, width: 768, context: 1024, layers: 12 }

export function countParameters({ vocabulary, width, context, layers }: ModelShape) {
  const embedding = vocabulary * width
  const position = context * width
  const attention = layers * (4 * width ** 2 + 4 * width)
  const mlp = layers * (8 * width ** 2 + 5 * width)
  const norm = layers * 4 * width + 2 * width
  return { embedding, position, attention, mlp, norm, total: embedding + position + attention + mlp + norm }
}

export const patchCount = (image: number, patch: number) => (image / patch) ** 2
