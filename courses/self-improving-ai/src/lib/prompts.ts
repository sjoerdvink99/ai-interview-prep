export interface Candidate {
  name: string
  scores: readonly number[]
}

export const CANDIDATES: readonly Candidate[] = [
  { name: 'A', scores: [80, 75, 70, 75] },
  { name: 'B', scores: [95, 40, 60, 65] },
  { name: 'C', scores: [60, 90, 55, 50] },
  { name: 'D', scores: [70, 70, 65, 70] },
  { name: 'E', scores: [50, 55, 90, 60] },
]

export const average = (scores: readonly number[]) => scores.reduce((sum, score) => sum + score, 0) / scores.length

export const bestOnAverage = (candidates: readonly Candidate[]) =>
  candidates.reduce((best, candidate) => (average(candidate.scores) > average(best.scores) ? candidate : best))

export const winnersPerTask = (candidates: readonly Candidate[]) =>
  candidates.filter(({ scores }) => scores.some((score, task) => candidates.every((other) => other.scores[task] <= score)))

export const pipeline = (steps: readonly number[]) => steps.reduce((product, step) => product * step, 1)

export const gainFrom = (steps: readonly number[], index: number, better: number) =>
  pipeline(steps.map((step, i) => (i === index ? Math.min(1, step + better) : step))) - pipeline(steps)
