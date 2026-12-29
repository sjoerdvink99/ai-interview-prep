import { range } from '@core/lib/math'

export interface Case {
  id: number
  square: boolean
  dark: boolean
  small: boolean
}

export const CASES: readonly Case[] = range(48).map((id) => ({
  id,
  square: id % 2 === 0,
  dark: Math.floor(id / 2) % 2 === 0,
  small: Math.floor(id / 4) % 2 === 0,
}))

const RANDOM_FAILURES = new Set([1, 6, 8, 13, 19, 22, 24, 30, 33, 40, 43, 47])

export const PATTERNS = {
  simple: { label: 'Simple', fails: (c: Case) => c.square && c.dark },
  complex: { label: 'Complicated', fails: (c: Case) => (c.square && c.dark && c.small) || (!c.square && !c.dark && !c.small) },
  random: { label: 'Random', fails: (c: Case) => RANDOM_FAILURES.has(c.id) },
} as const

export const HABITS = {
  never: { label: 'Always follow the AI', override: () => false },
  darkSquares: { label: 'Do dark squares myself', override: (c: Case) => c.square && c.dark },
  squares: { label: 'Do all squares myself', override: (c: Case) => c.square },
  always: { label: 'Do everything myself', override: () => true },
} as const

export type Pattern = keyof typeof PATTERNS
export type Habit = keyof typeof HABITS

export const PERSON_ACCURACY = 0.8

export const aiAccuracy = (pattern: Pattern) => CASES.filter((c) => !PATTERNS[pattern].fails(c)).length / CASES.length

export function teamAccuracy(pattern: Pattern, habit: Habit) {
  const scores: number[] = CASES.map((c) => (HABITS[habit].override(c) ? PERSON_ACCURACY : PATTERNS[pattern].fails(c) ? 0 : 1))
  return scores.reduce((sum, score) => sum + score, 0) / CASES.length
}
