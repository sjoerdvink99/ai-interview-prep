import { range, seeded } from '@core/lib/math'
import { correlation, mean, normalCdf, normalSampler, proportionError, simulateResponses, sum } from '../../lib/stats'

const warm = (seed: number) => {
  const random = seeded(seed)
  range(8).forEach(random)
  return random
}

export function repeatedTests(accuracy: number, questions: number, seed: number, tests = 40) {
  const random = warm(seed)
  return range(tests).map(() => {
    const score = range(questions).filter(() => random() < accuracy).length / questions
    const margin = 1.96 * proportionError(score, questions)
    return { score, low: score - margin, high: score + margin, hit: Math.abs(score - accuracy) <= margin }
  })
}

export const GROUPED = { questions: 200, accuracy: 0.7 }

export function groupedError(size: number, similarity: number) {
  const naive = proportionError(GROUPED.accuracy, GROUPED.questions)
  const inflation = 1 + (size - 1) * similarity
  return { naive, clustered: naive * Math.sqrt(inflation), effective: GROUPED.questions / inflation }
}

export function groupedAnswers(size: number, similarity: number, seed = 5) {
  const random = warm(seed)
  const copy = Math.sqrt(similarity)
  const draw = () => random() < GROUPED.accuracy
  return range(GROUPED.questions / size).map(() => {
    const shared = draw()
    return range(size).map(() => {
      const copies = random() < copy
      const own = draw()
      return copies ? shared : own
    })
  })
}

export function compareModels(a: number, b: number, questions: number, similarity: number) {
  const [ea, eb] = [proportionError(a, questions), proportionError(b, questions)]
  const bothRight = a * b + similarity * Math.sqrt(a * (1 - a) * b * (1 - b))
  return {
    gap: b - a,
    separate: Math.sqrt(ea ** 2 + eb ** 2),
    paired: Math.sqrt(ea ** 2 + eb ** 2 - 2 * similarity * ea * eb),
    onlyA: Math.round((a - bothRight) * questions),
    onlyB: Math.round((b - bothRight) * questions),
  }
}

export const differenceVariance = (gap: number, disagree: number) => disagree - gap ** 2

export const power = (gap: number, disagree: number, questions: number) =>
  normalCdf(gap * Math.sqrt(questions / differenceVariance(gap, disagree)) - 1.96)

export const questionsNeeded = (gap: number, disagree: number) =>
  Math.ceil(((1.96 + 0.8416) ** 2 * differenceVariance(gap, disagree)) / gap ** 2)

const RELIABILITY_MODELS = 30

export function twoTests(spread: number, questions: number, seed: number) {
  const normal = normalSampler(seed)
  const abilities = range(RELIABILITY_MODELS).map(() => spread * normal())
  const items = range(2 * questions).map(() => ({ difficulty: normal() }))
  return simulateResponses(abilities, items, seed + 1).map((row) => [
    (100 * sum(row.slice(0, questions))) / questions,
    (100 * sum(row.slice(questions))) / questions,
  ])
}

export const reliability = (spread: number, questions: number, runs = 40) =>
  mean(
    range(runs).map((run) => {
      const pairs = twoTests(spread, questions, 100 + run * 7)
      return correlation(
        pairs.map(([first]) => first),
        pairs.map(([, second]) => second),
      )
    }),
  )

export interface Components {
  model: number
  modelQuestion: number
  modelGrader: number
  rest: number
}

export const SCENARIOS: Record<'questions' | 'graders', Components> = {
  questions: { model: 1, modelQuestion: 4, modelGrader: 0.02, rest: 0.8 },
  graders: { model: 1, modelQuestion: 0.5, modelGrader: 0.3, rest: 0.8 },
}

export function dStudy({ model, modelQuestion, modelGrader, rest }: Components, questions: number, graders: number) {
  const parts = { questions: modelQuestion / questions, graders: modelGrader / graders, rest: rest / (questions * graders) }
  return { ...parts, g: model / (model + parts.questions + parts.graders + parts.rest) }
}
