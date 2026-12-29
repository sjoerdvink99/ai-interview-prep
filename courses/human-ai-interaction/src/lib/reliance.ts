import { clamp, range, seeded } from '@core/lib/math'

export interface Reliance {
  followsGoodAdvice: number
  resistsBadAdvice: number
}

export function teamAccuracy(person: number, ai: number, { followsGoodAdvice, resistsBadAdvice }: Reliance) {
  const bothRight = person * ai
  const aiRescues = (1 - person) * ai * followsGoodAdvice
  const personResists = person * (1 - ai) * resistsBadAdvice
  return bothRight + aiRescues + personResists
}

export function forecastErrors(rounds: number, seed: number, spread: number) {
  const random = seeded(seed)
  const bell = () => (random() + random() + random() + random() - 2) * spread
  return range(rounds).map(() => Math.abs(bell()))
}

export const mean = (values: readonly number[]) => values.reduce((sum, v) => sum + v, 0) / values.length

const RELIABILITY = [0.55, 0.65, 0.75, 0.85, 0.95]

export const calibrationRows = (overconfidence: number) =>
  RELIABILITY.map((stated) => ({
    stated,
    actual: clamp(stated - overconfidence * (stated - 0.5) * 0.8, 0, 1),
    share: 1 / RELIABILITY.length,
  }))

export function checkBelow(overconfidence: number, threshold: number, personAccuracy = 0.9) {
  const rows = calibrationRows(overconfidence)
  const checked = rows.filter(({ stated }) => stated < threshold).length / rows.length
  const accuracy = rows.reduce((sum, { stated, actual, share }) => sum + share * (stated < threshold ? personAccuracy : actual), 0)
  return { checked, accuracy }
}
