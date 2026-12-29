import { range } from '@core/lib/math'

export const FIRST_DOUBLING = 12

export const nextOverLast = (r: number) => 2 ** ((1 - r) / r)

export const doublingTimes = (r: number, count: number) => range(count).map((n) => FIRST_DOUBLING * nextOverLast(r) ** n)

export const speedup = (share: number, faster: number) => 1 / (1 - share + share / faster)

export const speedLimit = (share: number) => 1 / (1 - share)

export const horizonMinutes = (months: number, doublingMonths: number) => 50 * 2 ** (months / doublingMonths)

export const duration = (minutes: number) => {
  if (minutes < 60) return `${Math.round(minutes)} min`
  const hours = minutes / 60
  return hours < 40 ? `${hours.toFixed(hours < 10 ? 1 : 0)} h` : `${(hours / 40).toFixed(1)} work weeks`
}

export type Control = 'sandbox' | 'hidden' | 'person' | 'reading'

export const CONTROLS: Record<Control, string> = {
  sandbox: 'Closed sandbox',
  hidden: 'Hidden tests',
  person: 'Approval by a person',
  reading: 'Reading the logs',
}

export const INCIDENTS: readonly { name: string; caughtBy: readonly Control[] }[] = [
  { name: 'Turns off the sandbox flag', caughtBy: ['sandbox', 'reading'] },
  { name: 'Fools the checker it can see', caughtBy: ['hidden', 'reading'] },
  { name: 'Gives refunds for good ratings', caughtBy: ['person', 'reading'] },
  { name: 'Cheats without writing it down', caughtBy: ['hidden'] },
]

export const slipsThrough = (active: ReadonlySet<Control>) =>
  INCIDENTS.filter(({ caughtBy }) => !caughtBy.some((control) => active.has(control)))
