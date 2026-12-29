import { clamp, range, type Vec } from '@core/lib/math'
import { normalSampler, sigmoid } from '../../lib/stats'

export const SKILLS = ['Copy', 'Count', 'Add', 'Email', 'Summary', 'Law', 'Proof', 'Code'] as const
export type Skill = (typeof SKILLS)[number]
export type Solver = 'person' | 'jagged' | 'even'

export const PROFILES: Record<Solver, number[]> = {
  person: [0.99, 0.98, 0.95, 0.9, 0.85, 0.5, 0.45, 0.38],
  jagged: [0.98, 0.45, 0.8, 0.97, 0.95, 0.8, 0.4, 0.65],
  even: [0.9, 0.8, 0.85, 0.8, 0.8, 0.65, 0.6, 0.6],
}

export const jobSuccess = (solver: Solver, needed: readonly Skill[]) =>
  needed.reduce((product, skill) => product * PROFILES[solver][SKILLS.indexOf(skill)], 1)

export const EFFORTS = ['One plain prompt', 'Clear instructions', 'Worked examples', 'Tools', 'Several attempts', 'Fine-tuning'] as const

const START = { a: -1.4, b: -0.6 }
const GAINS = { a: [0, 0.3, 0.3, 1.1, 0.7, 0.9], b: [0, 0.3, 0.1, 0.3, 0.4, 0.3] }

export const elicited = (model: 'a' | 'b', step: number) =>
  sigmoid(GAINS[model].slice(0, step + 1).reduce((total, gain) => total + gain, START[model]))

interface Awareness {
  spotsTest: number
  falseAlarm: number
  badWatched: number
  badUnwatched: number
}

export function badRates({ spotsTest, falseAlarm, badWatched, badUnwatched }: Awareness) {
  const mix = (believesTest: number) => believesTest * badWatched + (1 - believesTest) * badUnwatched
  return { test: mix(spotsTest), use: mix(falseAlarm) }
}

const KNOWN = { mean: 60, sd: 12 }
const FRESH = { mean: 50, sd: 14 }
const normal = normalSampler(5)
const MODELS = range(30).map(() => ({ skill: clamp(normal(), -2.4, 2.4), noise: clamp(normal(), -2.4, 2.4) }))

export const pastModels = (similarity: number) =>
  MODELS.map(({ skill, noise }): Vec => [
    KNOWN.mean + KNOWN.sd * skill,
    clamp(FRESH.mean + FRESH.sd * (similarity * skill + Math.sqrt(1 - similarity ** 2) * noise), 0, 100),
  ])

export function forecast(score: number, similarity: number) {
  const center = FRESH.mean + (similarity * FRESH.sd * (score - KNOWN.mean)) / KNOWN.sd
  const margin = 1.96 * FRESH.sd * Math.sqrt(1 - similarity ** 2)
  return { center, margin, low: Math.max(0, center - margin), high: Math.min(100, center + margin) }
}
