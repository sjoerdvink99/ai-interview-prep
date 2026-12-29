import { range, seeded } from '@core/lib/math'

const QUESTION_VARIANCE = 1 / 9
const RUN_VARIANCE = 1 / 6
const RUN_COST = 1
const POWER_FACTOR = 1.96 + 0.8416

export function planEval(budget: number, writingCost: number, runs: number) {
  const questions = Math.floor(budget / (writingCost + 2 * runs * RUN_COST))
  const smallest = POWER_FACTOR * Math.sqrt((QUESTION_VARIANCE + (2 * RUN_VARIANCE) / runs) / questions)
  return { questions, smallest: smallest * 100 }
}

export const RUN_OPTIONS = range(16).map((i) => i + 1)

export const bestRuns = (budget: number, writingCost: number) =>
  RUN_OPTIONS.reduce((best, runs) =>
    planEval(budget, writingCost, runs).smallest < planEval(budget, writingCost, best).smallest ? runs : best,
  )

export const TOTAL_QUESTIONS = 200

export const CAUSES = [
  { name: 'Missed a detail', count: 20 },
  { name: 'Grader was wrong', count: 14 },
  { name: 'Invented a fact', count: 12 },
  { name: 'Question unclear', count: 8 },
  { name: 'Wrong arithmetic', count: 6 },
] as const

export const FAILURES = (() => {
  const random = seeded(21)
  range(8).forEach(random)
  return CAUSES.flatMap(({ count }, cause) => range(count).map(() => ({ cause, order: random() })))
    .sort((a, b) => a.order - b.order)
    .map(({ cause }) => cause)
})()

export const countCauses = (read: number) => CAUSES.map((_, cause) => FAILURES.slice(0, read).filter((failure) => failure === cause).length)

export function correctedScore(fixGrader: boolean, dropUnclear: boolean) {
  const right = TOTAL_QUESTIONS - FAILURES.length + (fixGrader ? CAUSES[1].count : 0)
  return (right / (TOTAL_QUESTIONS - (dropUnclear ? CAUSES[3].count : 0))) * 100
}
