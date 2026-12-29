import { range } from '@core/lib/math'

export const GRID = { columns: 6, rows: 4 }
export const START = 18
export const GOAL = 5
export const PIT = 11
export const WALLS: readonly number[] = [8, 14, 15]
export const ACTIONS = ['up', 'right', 'down', 'left'] as const

const MOVES = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
]

export type Values = number[][]

export const emptyValues = (): Values => range(GRID.columns * GRID.rows).map(() => [0, 0, 0, 0])

export const isEnd = (cell: number) => cell === GOAL || cell === PIT

export function move(cell: number, action: number) {
  const [x, y] = [(cell % GRID.columns) + MOVES[action][0], Math.floor(cell / GRID.columns) + MOVES[action][1]]
  const next = y * GRID.columns + x
  const blocked = x < 0 || y < 0 || x >= GRID.columns || y >= GRID.rows || WALLS.includes(next)
  const landed = blocked ? cell : next
  return { cell: landed, reward: landed === GOAL ? 1 : landed === PIT ? -1 : 0 }
}

const bestActions = (values: readonly number[]) => {
  const top = Math.max(...values)
  return values.flatMap((value, action) => (value === top ? [action] : []))
}

export interface LearningSettings {
  explore: number
  discount: number
  rate: number
}

export function runEpisode(values: Values, { explore, discount, rate }: LearningSettings, random: () => number) {
  const next = values.map((row) => [...row])
  const path = [START]
  let cell = START
  while (!isEnd(cell) && path.length < 60) {
    const options = random() < explore ? range(ACTIONS.length) : bestActions(next[cell])
    const action = options[Math.floor(random() * options.length)]
    const result = move(cell, action)
    const future = isEnd(result.cell) ? 0 : Math.max(...next[result.cell])
    next[cell][action] += rate * (result.reward + discount * future - next[cell][action])
    cell = result.cell
    path.push(cell)
  }
  return { values: next, path }
}

export function greedyPath(values: Values) {
  const path = [START]
  while (!isEnd(path[path.length - 1]) && path.length < 30) {
    const cell = path[path.length - 1]
    if (Math.max(...values[cell]) <= 0) break
    path.push(move(cell, values[cell].indexOf(Math.max(...values[cell]))).cell)
  }
  return path
}

export function majorityAccuracy(correct: number, votes: number) {
  let term = (1 - correct) ** votes
  let total = 0
  for (let k = 0; k <= votes; k++) {
    if (k > votes / 2) total += term
    term *= ((votes - k) / (k + 1)) * (correct / (1 - correct))
  }
  return total
}

export const guessScore = (confidence: number, penalty: number) => confidence - (1 - confidence) * penalty

export const guessThreshold = (penalty: number) => penalty / (1 + penalty)
