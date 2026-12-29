import { gaussianSampler, range, type Vec } from '@core/lib/math'

const AI_IDEA: Vec = [0.35, 0.25]
const PEOPLE = 60

export interface Story {
  at: Vec
  quality: number
  ai: boolean
}

export function stories(share: number, pull: number): Story[] {
  const bell = gaussianSampler(5)
  return range(PEOPLE).map((i) => {
    const own: Vec = [bell() * 0.42, bell() * 0.42]
    const base = 5 + bell()
    const ai = (i * 37) % PEOPLE < Math.round(share * PEOPLE)
    const step = ai ? pull : 0
    return { at: [own[0] + step * (AI_IDEA[0] - own[0]), own[1] + step * (AI_IDEA[1] - own[1])], quality: base + (ai ? 1.5 * pull : 0), ai }
  })
}

export const averageQuality = (list: readonly Story[]) => list.reduce((sum, { quality }) => sum + quality, 0) / list.length

export function spread(list: readonly Story[]) {
  let sum = 0
  for (let i = 0; i < list.length; i++)
    for (let j = i + 1; j < list.length; j++) sum += Math.hypot(list[i].at[0] - list[j].at[0], list[i].at[1] - list[j].at[1])
  return sum / ((list.length * (list.length - 1)) / 2)
}

export const COMMENTS = [
  { text: 'A joke about the accent of a group', targeted: 0.85, others: 0.35 },
  { text: 'A swear word about the weather', targeted: 0.1, others: 0.15 },
  { text: 'A threat to a named person', targeted: 0.95, others: 0.9 },
] as const

export const JURY = 12

export function verdict(comment: number, targetedSeats: number) {
  const { targeted, others } = COMMENTS[comment]
  const votes = targetedSeats * targeted + (JURY - targetedSeats) * others
  return { votes, remove: votes > JURY / 2 }
}
