import { range, seeded } from '@core/lib/math'

export interface Item {
  difficulty: number
  discrimination?: number
  guessing?: number
}

export const sigmoid = (x: number) => 1 / (1 + Math.exp(-x))
export const logit = (p: number) => Math.log(p / (1 - p))
export const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0)
export const mean = (values: readonly number[]) => sum(values) / values.length
export const variance = (values: readonly number[]) => {
  const center = mean(values)
  return sum(values.map((value) => (value - center) ** 2)) / (values.length - 1)
}
export const sd = (values: readonly number[]) => Math.sqrt(variance(values))

export function correlation(a: readonly number[], b: readonly number[]) {
  const [ma, mb] = [mean(a), mean(b)]
  return sum(a.map((value, i) => (value - ma) * (b[i] - mb))) / ((a.length - 1) * sd(a) * sd(b))
}

export const proportionError = (p: number, n: number) => Math.sqrt((p * (1 - p)) / n)

export function normalSampler(seed: number) {
  const random = seeded(seed)
  range(8).forEach(random)
  return () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random())
}

export function normalCdf(z: number) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z))
  const poly = t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))))
  const tail = (Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI)) * poly
  return z >= 0 ? 1 - tail : tail
}

export const successProbability = (ability: number, { difficulty, discrimination = 1, guessing = 0 }: Item) =>
  guessing + (1 - guessing) * sigmoid(discrimination * (ability - difficulty))

export function itemInformation(ability: number, item: Item) {
  const { discrimination = 1, guessing = 0 } = item
  const p = successProbability(ability, item)
  return (discrimination ** 2 * (1 - p) * (p - guessing) ** 2) / (p * (1 - guessing) ** 2)
}

export function simulateResponses(abilities: readonly number[], items: readonly Item[], seed: number) {
  const random = seeded(seed)
  range(8).forEach(random)
  return abilities.map((ability) => items.map((item) => (random() < successProbability(ability, item) ? 1 : 0)))
}

export function fitRasch(responses: readonly (readonly number[])[], { priorSd = 1.5, rounds = 40 } = {}) {
  const abilities = responses.map(() => 0)
  const difficulties = responses[0].map(() => 0)
  const ridge = 1 / priorSd ** 2
  const step = (value: number, residual: number, information: number) => value + (residual - ridge * value) / (information + ridge)
  for (let round = 0; round < rounds; round += 1) {
    responses.forEach((row, i) => {
      const p = difficulties.map((difficulty) => sigmoid(abilities[i] - difficulty))
      abilities[i] = step(abilities[i], sum(row) - sum(p), sum(p.map((v) => v * (1 - v))))
    })
    difficulties.forEach((difficulty, j) => {
      const p = abilities.map((ability) => sigmoid(ability - difficulty))
      difficulties[j] = step(difficulty, sum(p) - sum(responses.map((row) => row[j])), sum(p.map((v) => v * (1 - v))))
    })
  }
  const center = mean(difficulties)
  return { abilities: abilities.map((value) => value - center), difficulties: difficulties.map((value) => value - center) }
}

export function fitBradleyTerry(wins: readonly (readonly number[])[], { priorSd = 3, rounds = 60 } = {}) {
  const strengths = wins.map(() => 0)
  const ridge = 1 / priorSd ** 2
  for (let round = 0; round < rounds; round += 1) {
    strengths.forEach((strength, i) => {
      const games = wins.map((row, j) => wins[i][j] + row[i])
      const p = strengths.map((other) => sigmoid(strength - other))
      const expected = sum(games.map((count, j) => (j === i ? 0 : count * p[j])))
      const information = sum(games.map((count, j) => (j === i ? 0 : count * p[j] * (1 - p[j]))))
      strengths[i] = strength + (sum(wins[i]) - expected - ridge * strength) / (information + ridge)
    })
  }
  const center = mean(strengths)
  return strengths.map((value) => value - center)
}
