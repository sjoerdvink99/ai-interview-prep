import { range, seeded } from '@core/lib/math'

export const measured = (push: number) => 1.2 * push

export const real = (push: number, judgeQuality: number) => push * (1.2 - push / (4 * judgeQuality))

export const bestPush = (judgeQuality: number) => 2.4 * judgeQuality

export const WORDS = [0.3, 0.2, 0.14, 0.1, 0.08, 0.06, 0.05, 0.04, 0.02, 0.01]

function sample(chances: readonly number[], count: number, random: () => number) {
  const counts = chances.map(() => 0)
  for (let i = 0; i < count; i++) {
    let rest = random()
    const index = chances.findIndex((chance) => (rest -= chance) < 0)
    counts[index < 0 ? chances.length - 1 : index] += 1
  }
  return counts
}

const normalize = (counts: readonly number[]) => {
  const total = counts.reduce((sum, count) => sum + count, 0)
  return counts.map((count) => count / total)
}

export function generations({
  rounds,
  keepReal,
  size = 100,
  seed = 5,
}: {
  rounds: number
  keepReal: boolean
  size?: number
  seed?: number
}) {
  const random = seeded(seed)
  let data = WORDS.map((chance) => Math.round(chance * size))
  let model = normalize(data)
  for (let i = 0; i < rounds; i++) {
    const written = sample(model, size, random)
    data = keepReal ? data.map((count, k) => count + written[k]) : written
    model = normalize(data)
  }
  return model
}

export function updates({ rounds, allowedLoss, seed = 3 }: { rounds: number; allowedLoss: number; seed?: number }) {
  const random = seeded(seed)
  let [fresh, old] = [30, 80]
  let kept = 0
  const points = [{ round: 0, fresh, old }]
  for (let round = 1; round <= rounds; round++) {
    const gain = 1 + random() * 4
    const loss = random() * 5 - 1
    if (loss <= allowedLoss) {
      kept += 1
      fresh = Math.min(100, fresh + gain)
      old = Math.max(0, Math.min(100, old - loss))
    }
    points.push({ round, fresh, old })
  }
  return { points, kept }
}

function binomialCdf(tasks: number, chance: number) {
  let term = (1 - chance) ** tasks
  let total = term
  return range(tasks + 1).map((k) => {
    if (k > 0) {
      term *= ((tasks - k + 1) / k) * (chance / (1 - chance))
      total += term
    }
    return Math.min(1, total)
  })
}

export function luckiestScore(candidates: number, tasks: number, skill = 0.5) {
  const cdf = binomialCdf(tasks, skill)
  return range(tasks).reduce((sum, k) => sum + (1 - cdf[k] ** candidates), 0) / tasks
}
