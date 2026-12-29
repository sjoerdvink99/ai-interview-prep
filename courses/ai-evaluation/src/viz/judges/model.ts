import { range } from '@core/lib/math'
import { logit, mean, normalSampler, sigmoid } from '../../lib/stats'

export function agreement(shareGood: number, accuracy: number) {
  const bothGood = shareGood * accuracy ** 2 + (1 - shareGood) * (1 - accuracy) ** 2
  const bothBad = shareGood * (1 - accuracy) ** 2 + (1 - shareGood) * accuracy ** 2
  const saysGood = shareGood * accuracy + (1 - shareGood) * (1 - accuracy)
  const observed = bothGood + bothBad
  const chance = saysGood ** 2 + (1 - saysGood) ** 2
  return { bothGood, bothBad, split: (1 - observed) / 2, observed, chance, kappa: (observed - chance) / (1 - chance) }
}

export function judgeWinRates(trueRate: number, positionPull: number, lengthPull: number) {
  const quality = logit(trueRate) + lengthPull
  const [first, second] = [sigmoid(quality + positionPull), sigmoid(quality - positionPull)]
  return { first, second, swapped: (first + second) / 2 }
}

export const rawScore = (truth: number, sensitivity: number, specificity: number) => truth * sensitivity + (1 - truth) * (1 - specificity)

export const correctedScore = (raw: number, sensitivity: number, specificity: number) =>
  (raw + specificity - 1) / (sensitivity + specificity - 1)

export const eloError = (votes: number) => (400 / Math.LN10) * (2 / Math.sqrt(votes))

export const TRUE_ELO = 1200

export function variantScores(variants: number, votes: number, seed: number) {
  const normal = normalSampler(seed)
  return range(variants).map(() => TRUE_ELO + eloError(votes) * normal())
}

const EXPECTED_MAX = (() => {
  const normal = normalSampler(77)
  const draws = range(6000).map(() => {
    let best = -Infinity
    return range(30).map(() => (best = Math.max(best, normal())))
  })
  return range(30).map((i) => (i === 0 ? 0 : mean(draws.map((draw) => draw[i]))))
})()

export const averageGain = (variants: number, votes: number) => EXPECTED_MAX[variants - 1] * eloError(votes)
