import { range } from '@core/lib/math'

export function normalCdf(x: number) {
  const t = 1 / (1 + 0.2316419 * Math.abs(x))
  const tail =
    (Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI)) *
    t *
    (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))))
  return x >= 0 ? 1 - tail : tail
}

const SPREAD = 0.15
export const MEAN_MEETING = 0.6
export const MEAN_OTHER = 0.4

export const density = (x: number, mean: number) => Math.exp(-((x - mean) ** 2) / (2 * SPREAD ** 2))

export function detector(threshold: number, emails = 100) {
  const half = emails / 2
  const misses = half * normalCdf((threshold - MEAN_MEETING) / SPREAD)
  const falseAlarms = half * (1 - normalCdf((threshold - MEAN_OTHER) / SPREAD))
  return { misses, falseAlarms, accuracy: 1 - (misses + falseAlarms) / emails }
}

export const totalCost = (threshold: number, missCost: number, alarmCost: number) => {
  const { misses, falseAlarms } = detector(threshold)
  return misses * missCost + falseAlarms * alarmCost
}

export const THRESHOLDS = range(61).map((i) => 0.2 + i / 100)

export const cheapestThreshold = (missCost: number, alarmCost: number) =>
  THRESHOLDS.reduce((best, t) => (totalCost(t, missCost, alarmCost) < totalCost(best, missCost, alarmCost) ? t : best))
