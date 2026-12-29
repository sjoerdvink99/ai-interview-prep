export const SCALES = ['mental', 'physical', 'time', 'result', 'effort', 'stress'] as const
export type Scale = (typeof SCALES)[number]

export const workload = (scores: Record<Scale, number>) => SCALES.reduce((sum, scale) => sum + scores[scale], 0) / SCALES.length

export type Design = 'between' | 'within' | 'balanced'

const PEOPLE_DIFFER = 15
const NOISE = 6
const PRACTICE = 4

export function estimate(design: Design, participants: number, truth: number) {
  const variance = design === 'between' ? (4 * (PEOPLE_DIFFER ** 2 + NOISE ** 2)) / participants : (2 * NOISE ** 2) / participants
  const center = truth + (design === 'within' ? PRACTICE : 0)
  const margin = 1.96 * Math.sqrt(variance)
  return { center, low: center - margin, high: center + margin }
}

export const SIMULATIONS = [
  { label: 'facts only', share: 60.4 },
  { label: 'survey', share: 69.3 },
  { label: 'interview', share: 69.4 },
  { label: 'both', share: 72.8 },
  { label: 'the person', share: 79.5 },
] as const

export const relativeToSelf = (share: number) => (share / SIMULATIONS[SIMULATIONS.length - 1].share) * 100
