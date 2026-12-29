import { gaussianSampler, linspace, range } from '@core/lib/math'

export function flatteryOverRounds(start: number, preference: number, rounds: number) {
  const shares = [start]
  for (let i = 0; i < rounds; i++) {
    const share = shares[i]
    shares.push(share ** 2 + 2 * share * (1 - share) * preference)
  }
  return shares
}

export function applyOddsRatio(chance: number, ratio: number) {
  const odds = (chance / (1 - chance)) * ratio
  return odds / (1 + odds)
}

export interface Participant {
  before: number
  use: number
  after: number
}

export function study(effect: number, pull: number, assigned: boolean, people = 120): Participant[] {
  const bell = gaussianSampler(11)
  const evenly = linspace(-1.6, 1.6, people)
  return range(people).map((i) => {
    const before = bell()
    const own = pull * before + Math.sqrt(1 - pull ** 2) * bell()
    const use = assigned ? evenly[(i * 53) % people] : own
    return { before, use, after: 0.8 * before + effect * use + 0.35 * bell() }
  })
}

export function slope(people: readonly Participant[]) {
  const mean = (pick: (p: Participant) => number) => people.reduce((sum, p) => sum + pick(p), 0) / people.length
  const [x, y] = [mean((p) => p.use), mean((p) => p.after)]
  const covariance = people.reduce((sum, p) => sum + (p.use - x) * (p.after - y), 0)
  return covariance / people.reduce((sum, p) => sum + (p.use - x) ** 2, 0)
}
