import { range, seeded } from '@core/lib/math'

export const progressPerRound = (goodIdeas: number, testAccuracy: number) => goodIdeas * testAccuracy - (1 - goodIdeas) * (1 - testAccuracy)

export const testAccuracyNeeded = (goodIdeas: number) => 1 - goodIdeas

export function runLoop({
  goodIdeas,
  testAccuracy,
  rounds,
  seed = 7,
}: {
  goodIdeas: number
  testAccuracy?: number
  rounds: number
  seed?: number
}) {
  const random = seeded(seed)
  const scores = [0]
  for (let i = 0; i < rounds; i++) {
    const good = random() < goodIdeas
    const roll = random()
    const kept = testAccuracy === undefined || good === roll < testAccuracy
    scores.push(scores[i] + (kept ? (good ? 1 : -1) : 0))
  }
  return scores
}

export function expertIteration({ rounds, boost, copied }: { rounds: number; boost: number; copied: number }) {
  let fast = 10
  return range(rounds + 1).map(() => {
    const slow = fast + boost
    const round = { fast, slow }
    fast += copied * boost
    return round
  })
}
