import { range } from '@core/lib/math'

export interface Example {
  x: number
  y: number
  leaf: boolean
}

export const COLUMNS = 24
export const ROWS = 16

export const CELLS = range(COLUMNS * ROWS).map((i) => ({ x: (i % COLUMNS) + 0.5, y: Math.floor(i / COLUMNS) + 0.5 }))

export const isLeaf = (x: number, y: number) => ((x - 14) / 7) ** 2 + ((y - 8) / 5) ** 2 < 1

export function predict(examples: readonly Example[], x: number, y: number) {
  if (!examples.length) return false
  const distance = (e: Example) => (e.x - x) ** 2 + (e.y - y) ** 2
  return examples.reduce((nearest, e) => (distance(e) < distance(nearest) ? e : nearest)).leaf
}

export const match = (examples: readonly Example[]) =>
  CELLS.filter(({ x, y }) => predict(examples, x, y) === isLeaf(x, y)).length / CELLS.length
