import { linspace } from '@core/lib/math'

export const afterCorrection = (start: number, broken: number, fixed: number) => start * (1 - broken) + (1 - start) * fixed

export const PROBLEMS = linspace(0, 1, 60).map((x) => 0.7 * x ** 4)

const mean = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / values.length

export const coverage = (chances: readonly number[], tries: number) => mean(chances.map((p) => 1 - (1 - p) ** tries))

export function picked(chances: readonly number[], tries: number, accuracy: number) {
  return mean(
    chances.map((p) => {
      const right = p * accuracy
      const accepted = right + (1 - p) * (1 - accuracy)
      return accepted === 0 ? 0 : (right / accepted) * (1 - (1 - accepted) ** tries)
    }),
  )
}

export interface Move {
  text: string
  left: number[]
}

export function moves(numbers: readonly number[]): Move[] {
  return numbers.flatMap((a, i) =>
    numbers.flatMap((b, j) => {
      if (i === j) return []
      const rest = numbers.filter((_, k) => k !== i && k !== j)
      const results: [string, number][] = [
        ...(i < j
          ? ([
              [`${a} + ${b}`, a + b],
              [`${a} × ${b}`, a * b],
            ] as [string, number][])
          : []),
        [`${a} − ${b}`, a - b],
        ...(b === 0 ? [] : ([[`${a} ÷ ${b}`, a / b]] as [string, number][])),
      ]
      return results.map(([text, value]) => ({ text, left: [...rest, value] }))
    }),
  )
}

export function canReach24(numbers: readonly number[]): boolean {
  if (numbers.length === 1) return Math.abs(numbers[0] - 24) < 1e-6
  return moves(numbers).some(({ left }) => canReach24(left))
}
