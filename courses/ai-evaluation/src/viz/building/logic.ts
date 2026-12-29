import { range, seeded } from '@core/lib/math'
import { mean, sd, sum } from '../../lib/stats'

export const SUBSKILLS = [
  { name: 'Find the right policy', share: 30, score: 95 },
  { name: 'Use a friendly tone', share: 20, score: 98 },
  { name: 'Answer two questions in one email', share: 20, score: 60 },
  { name: 'Say no when the policy says no', share: 15, score: 40 },
  { name: 'Ask for missing details', share: 15, score: 35 },
] as const

export function coverage(included: readonly boolean[]) {
  const picked = SUBSKILLS.filter((_, i) => included[i])
  const share = sum(picked.map((skill) => skill.share))
  return { share, score: share ? sum(picked.map((skill) => skill.share * skill.score)) / share : null }
}

export const TOPICS = [
  { name: 'Common facts', share: 0.4, accuracy: 0.95, online: 0.85 },
  { name: 'Mixing medicines', share: 0.25, accuracy: 0.7, online: 0.15 },
  { name: 'Reading a lab result', share: 0.2, accuracy: 0.6, online: 0 },
  { name: 'Rare conditions', share: 0.15, accuracy: 0.4, online: 0 },
] as const

export type Method = 'convenient' | 'random' | 'balanced'

export const TRUE_SCORE = sum(TOPICS.map((topic) => topic.share * topic.accuracy))

export const REPEATS = 200

export function sampleScores(method: Method, n: number, seed = 21) {
  const random = seeded(seed)
  range(8).forEach(random)
  const pick = () => {
    const u = random()
    let total = 0
    return TOPICS.find((topic) => (total += method === 'convenient' ? topic.online : topic.share) > u) ?? TOPICS[TOPICS.length - 1]
  }
  const balanced = TOPICS.flatMap((topic) => range(Math.round(topic.share * n)).map(() => topic))
  const scores = range(REPEATS).map(() => {
    const items = method === 'balanced' ? balanced : range(n).map(pick)
    return items.filter((topic) => random() < topic.accuracy).length / items.length
  })
  return { scores, average: mean(scores), spread: sd(scores) }
}

export const MODEL_STEPS = range(11)

export const digitAccuracy = (step: number) => 0.6 + 0.039 * step

export const wholeAnswerAccuracy = (step: number, digits: number) => digitAccuracy(step) ** digits

export const FORMATS = [
  { name: 'Question: … Answer:', a: 71, b: 68 },
  { name: 'Q: … A:', a: 64, b: 70 },
  { name: 'Options in brackets', a: 78, b: 69 },
  { name: 'Options with dots', a: 69, b: 71 },
  { name: 'New line per option', a: 73, b: 67 },
  { name: 'All on one line', a: 58, b: 70 },
  { name: 'Polite request', a: 75, b: 68 },
  { name: 'Short command', a: 70, b: 72 },
  { name: 'All capitals', a: 66, b: 69 },
  { name: 'Extra blank lines', a: 76, b: 71 },
] as const

export const BASELINES = {
  GPQA: [
    { who: 'Guessing', score: 25 },
    { who: 'Other experts, with web access', score: 34 },
    { who: 'Experts in the field', score: 65 },
  ],
  MMLU: [
    { who: 'Guessing', score: 25 },
    { who: 'Online crowd workers', score: 34.5 },
    { who: 'Experts, estimated', score: 89.8 },
  ],
} as const
