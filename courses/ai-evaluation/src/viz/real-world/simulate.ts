import { range, seeded } from '@core/lib/math'
import { mean, normalSampler, proportionError, sigmoid, sum, variance } from '../../lib/stats'

export const chainSuccess = (told: number, model: number, used: number) => (told * model * used) / 10_000

export interface Team {
  person: number
  ai: number
  acceptRight: number
  acceptWrong: number
}

export const teamAccuracy = ({ person, ai, acceptRight, acceptWrong }: Team) =>
  person * ai + (1 - person) * ai * acceptRight + person * (1 - ai) * (1 - acceptWrong)

export interface Task {
  minutes: number
  withAi: boolean
}

const TRUE_SLOWDOWN = 1.1

export function runStudy(tasks: number, randomized: boolean, seed: number): Task[] {
  const normal = normalSampler(seed)
  const random = seeded(seed + 101)
  range(8).forEach(random)
  return range(tasks).map(() => {
    const hardness = normal()
    const noise = normal()
    const withAi = random() < (randomized ? 0.5 : sigmoid(-2 * hardness))
    return { minutes: 60 * Math.exp(0.5 * hardness + 0.25 * noise) * (withAi ? TRUE_SLOWDOWN : 1), withAi }
  })
}

export function studyEffect(tasks: readonly Task[]) {
  const logs = (withAi: boolean) => tasks.filter((task) => task.withAi === withAi).map((task) => Math.log(task.minutes))
  const [ai, plain] = [logs(true), logs(false)]
  const difference = mean(ai) - mean(plain)
  const margin = 1.96 * Math.sqrt(variance(ai) / ai.length + variance(plain) / plain.length)
  const percent = (value: number) => (Math.exp(value) - 1) * 100
  return { effect: percent(difference), low: percent(difference - margin), high: percent(difference + margin) }
}

export const USES = [
  { name: 'Coding', accuracy: 0.9, start: 0.6, end: 0.2 },
  { name: 'Writing', accuracy: 0.8, start: 0.3, end: 0.3 },
  { name: 'Health questions', accuracy: 0.5, start: 0.1, end: 0.5 },
] as const

export const MONTHS = 12

export const shareAt = (use: (typeof USES)[number], month: number) => use.start + ((use.end - use.start) * month) / MONTHS

export const accuracyAt = (month: number) => sum(USES.map((use) => use.accuracy * shareAt(use, month)))

export function audit(sample: number, seed: number) {
  const random = seeded(seed)
  range(8).forEach(random)
  const checks = range(MONTHS + 1).map((month) => {
    const right = range(sample).filter(() => random() < accuracyAt(month)).length
    const share = right / sample
    const margin = 1.96 * proportionError(share, sample)
    return { month, share, margin, alarm: share + margin < accuracyAt(0) }
  })
  return { checks, firstAlarm: checks.find((check) => check.alarm)?.month }
}
