import { linspace, range, seeded } from '@core/lib/math'
import { fitBradleyTerry, mean, normalSampler, sigmoid, simulateResponses, sum } from '../../lib/stats'

export const BROKEN_ITEM = 16

const MATRIX_ABILITIES = [0.3, -1.4, 1.9, -0.2, 2.6, -2.1, 1.2, 0.8, -0.8, 1.5, -1.7, 0.1]
const MATRIX_DIFFICULTIES = [0.4, -1.8, 1.2, -0.6, 2.4, -2.4, 0.9, -1.1, 1.7, 0, -0.3, 2, -2.1, 0.6, -1.4, 1.5, -0.1, -0.8, 2.8, 0.2]

export const RESPONSES = simulateResponses(
  MATRIX_ABILITIES,
  MATRIX_DIFFICULTIES.map((difficulty) => ({ difficulty, discrimination: 2.2 })),
  29,
).map((row, i) => row.map((value, j) => (j === BROKEN_ITEM ? (MATRIX_ABILITIES[i] > 0.2 ? 0 : 1) : value)))

export const rowTotals = RESPONSES.map(sum)
export const columnTotals = RESPONSES[0].map((_, j) => sum(RESPONSES.map((row) => row[j])))

const byTotal = [...rowTotals.keys()].sort((a, b) => rowTotals[b] - rowTotals[a])
export const strongRows = byTotal.slice(0, 6)
export const weakRows = byTotal.slice(6)

export const FIT_DIFFICULTIES = [-2, -1, 0, 1, 2]

export function logLikelihood(ability: number, correct: number) {
  const easiestFirst = FIT_DIFFICULTIES.map((difficulty, j) => {
    const p = sigmoid(ability - difficulty)
    return Math.log(j < correct ? p : 1 - p)
  })
  return sum(easiestFirst)
}

export const logPrior = (ability: number) => -(ability ** 2) / 2

export function bestAbility(correct: number, withPrior: boolean) {
  const grid = linspace(-6, 6, 1201)
  const value = (ability: number) => logLikelihood(ability, correct) + (withPrior ? logPrior(ability) : 0)
  return grid.reduce((best, ability) => (value(ability) > value(best) ? ability : best))
}

const FACTOR_MODELS = 300
export const FACTOR_ITEMS = 16

function correlations(rows: readonly (readonly number[])[]) {
  const columns = rows[0].map((_, j) => {
    const column = rows.map((row) => row[j])
    const center = mean(column)
    const scale = Math.sqrt(sum(column.map((value) => (value - center) ** 2)))
    return column.map((value) => (value - center) / scale)
  })
  return columns.map((a) => columns.map((b) => sum(a.map((value, i) => value * b[i]))))
}

function eigenvalues(matrix: readonly (readonly number[])[]) {
  const a = matrix.map((row) => [...row])
  const n = a.length
  for (let sweep = 0; sweep < 12; sweep += 1) {
    for (let p = 0; p < n; p += 1) {
      for (let q = p + 1; q < n; q += 1) {
        if (Math.abs(a[p][q]) < 1e-10) continue
        const angle = 0.5 * Math.atan2(2 * a[p][q], a[q][q] - a[p][p])
        const [c, s] = [Math.cos(angle), Math.sin(angle)]
        for (let k = 0; k < n; k += 1) [a[k][p], a[k][q]] = [c * a[k][p] - s * a[k][q], s * a[k][p] + c * a[k][q]]
        for (let k = 0; k < n; k += 1) [a[p][k], a[q][k]] = [c * a[p][k] - s * a[q][k], s * a[p][k] + c * a[q][k]]
      }
    }
  }
  return a.map((row, i) => row[i]).sort((x, y) => y - x)
}

export function factorEigenvalues(overlap: number) {
  const normal = normalSampler(41)
  const random = seeded(77)
  range(8).forEach(random)
  const intercepts = linspace(-1, 1, FACTOR_ITEMS / 2)
  const rows = range(FACTOR_MODELS).map(() => {
    const math = normal()
    const language = overlap * math + Math.sqrt(1 - overlap ** 2) * normal()
    return range(FACTOR_ITEMS).map((j) => {
      const isMath = j < FACTOR_ITEMS / 2
      return random() < sigmoid(2 * (isMath ? math : language) + intercepts[j % (FACTOR_ITEMS / 2)]) ? 1 : 0
    })
  })
  return eigenvalues(correlations(rows))
}

export const chanceEigenvalues = (() => {
  const random = seeded(5)
  range(8).forEach(random)
  const runs = range(20).map(() =>
    eigenvalues(correlations(range(FACTOR_MODELS).map(() => range(FACTOR_ITEMS).map(() => (random() < 0.5 ? 1 : 0))))),
  )
  return range(FACTOR_ITEMS).map((k) => runs.map((run) => run[k]).sort((a, b) => a - b)[18])
})()

export const countFactors = (values: readonly number[]) => {
  const stop = values.findIndex((value, k) => value <= chanceEigenvalues[k])
  return stop < 0 ? values.length : stop
}

export const PLAYERS = ['Ada', 'Bo', 'Cy'] as const

export const VOTES = {
  even: {
    label: 'Fair schedule',
    wins: [
      [0, 64, 80],
      [36, 0, 70],
      [20, 30, 0],
    ],
  },
  uneven: {
    label: 'Easy opponents',
    wins: [
      [0, 64, 8],
      [36, 0, 700],
      [2, 300, 0],
    ],
  },
  circle: {
    label: 'Circle',
    wins: [
      [0, 70, 30],
      [30, 0, 70],
      [70, 30, 0],
    ],
  },
}

export type VoteSet = keyof typeof VOTES

export const toElo = (strength: number) => 1500 + (400 / Math.LN10) * strength

export function rankPlayers(name: VoteSet) {
  const { wins } = VOTES[name]
  const strengths = fitBradleyTerry(wins)
  const winRates = wins.map((row, i) => sum(row) / (sum(row) + sum(wins.map((other) => other[i]))))
  const pairs = [
    [0, 1],
    [1, 2],
    [0, 2],
  ].map(([i, j]) => ({
    i,
    j,
    votes: wins[i][j] + wins[j][i],
    observed: wins[i][j] / (wins[i][j] + wins[j][i]),
    predicted: sigmoid(strengths[i] - strengths[j]),
  }))
  return { strengths, winRates, pairs }
}

const POOL = linspace(-3, 3, 200)
const GRID = linspace(-5, 5, 201)
export const MAX_QUESTIONS = 100

export interface TestStep {
  estimate: number
  error: number
}

export function runTest(ability: number, adaptive: boolean): TestStep[] {
  const random = seeded(9)
  range(8).forEach(random)
  const left = [...POOL]
  let logWeights = GRID.map(logPrior)
  let estimate = 0
  return range(MAX_QUESTIONS).map(() => {
    const pick = adaptive
      ? left.reduce((best, difficulty, k) => (Math.abs(difficulty - estimate) < Math.abs(left[best] - estimate) ? k : best), 0)
      : Math.floor(random() * left.length)
    const [difficulty] = left.splice(pick, 1)
    const correct = random() < sigmoid(ability - difficulty)
    logWeights = logWeights.map((weight, k) => {
      const p = sigmoid(GRID[k] - difficulty)
      return weight + Math.log(correct ? p : 1 - p)
    })
    const top = Math.max(...logWeights)
    const weights = logWeights.map((weight) => Math.exp(weight - top))
    const total = sum(weights)
    estimate = sum(weights.map((weight, k) => weight * GRID[k])) / total
    return { estimate, error: Math.sqrt(sum(weights.map((weight, k) => weight * (GRID[k] - estimate) ** 2)) / total) }
  })
}

export const questionsNeeded = (steps: readonly TestStep[], error: number) => {
  const index = steps.findIndex((step) => step.error <= error)
  return index < 0 ? null : index + 1
}

const STRATA = linspace(-4, 4, 81)

export function compareGroups(gap: number, bias: number) {
  const density = (ability: number, center: number) => Math.exp(-((ability - center) ** 2) / 2)
  const cells = STRATA.map((ability) => ({
    a: density(ability, 0),
    b: density(ability, -gap),
    pa: sigmoid(ability),
    pb: sigmoid(ability - bias),
  }))
  const [totalA, totalB] = [sum(cells.map((cell) => cell.a)), sum(cells.map((cell) => cell.b))]
  const weighted = (top: (cell: (typeof cells)[number]) => number) =>
    sum(cells.map((cell) => top(cell) / (cell.a / totalA + cell.b / totalB)))
  return {
    rateA: sum(cells.map((cell) => cell.a * cell.pa)) / totalA,
    rateB: sum(cells.map((cell) => cell.b * cell.pb)) / totalB,
    oddsRatio:
      weighted((cell) => ((cell.a * cell.pa) / totalA) * ((cell.b * (1 - cell.pb)) / totalB)) /
      weighted((cell) => ((cell.a * (1 - cell.pa)) / totalA) * ((cell.b * cell.pb) / totalB)),
  }
}

const LAW_COMPUTE = linspace(20, 25, 11)
const LAW_ITEMS = linspace(-3, 3, 60).map((difficulty) => ({ difficulty }))

export const trueAbility = (compute: number, bends: boolean) => 0.9 * (Math.min(compute, bends ? 23 : 25) - 22.5)

function abilityFromScore(score: number) {
  let [low, high] = [-8, 8]
  for (let round = 0; round < 40; round += 1) {
    const middle = (low + high) / 2
    if (sum(LAW_ITEMS.map((item) => sigmoid(middle - item.difficulty))) < score) low = middle
    else high = middle
  }
  return low
}

export function fitLaw(used: number, bends: boolean) {
  const abilities = LAW_COMPUTE.map((compute) => trueAbility(compute, bends))
  const responses = simulateResponses(abilities, LAW_ITEMS, 13)
  const known = LAW_COMPUTE.slice(0, used)
  const estimates = responses.map((row) => abilityFromScore(sum(row)))
  const [mx, my] = [mean(known), mean(estimates.slice(0, used))]
  const slope = sum(known.map((x, i) => (x - mx) * (estimates[i] - my))) / sum(known.map((x) => (x - mx) ** 2))
  const line = (compute: number) => my + slope * (compute - mx)
  return {
    points: LAW_COMPUTE.map((compute, i) => ({ compute, ability: estimates[i], used: i < used })),
    line,
    slope,
    expected: mean(LAW_ITEMS.map((item) => sigmoid(line(25) - item.difficulty))),
    actual: mean(responses[responses.length - 1]),
  }
}
