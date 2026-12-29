export interface Acceptance {
  whenRight: number
  whenWrong: number
}

export const withExplanation = (base: Acceptance, persuasion: number, insight: number): Acceptance => ({
  whenRight: Math.min(1, Math.max(0, base.whenRight + persuasion + insight)),
  whenWrong: Math.min(1, Math.max(0, base.whenWrong + persuasion - insight)),
})

export const teamAccuracy = (ai: number, person: number, { whenRight, whenWrong }: Acceptance) =>
  ai * (whenRight + (1 - whenRight) * person) + (1 - ai) * (1 - whenWrong) * person

export type Strategy = 'follow' | 'check' | 'do'

export interface Costs {
  doing: number
  checking: number
  mistake: number
  aiAccuracy: number
}

export const strategyCosts = ({ doing, checking, mistake, aiAccuracy }: Costs): Record<Strategy, number> => ({
  follow: (1 - aiAccuracy) * mistake,
  check: checking + (1 - aiAccuracy) * doing,
  do: doing,
})

export const cheapest = (costs: Record<Strategy, number>) =>
  (Object.keys(costs) as Strategy[]).reduce((best, key) => (costs[key] < costs[best] ? key : best))
