const words = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .split(/\s+/)
    .filter(Boolean)

function longestCommon(a: readonly string[], b: readonly string[]) {
  let previous = Array<number>(b.length + 1).fill(0)
  for (const word of a) {
    const row = [0]
    b.forEach((other, j) => row.push(word === other ? previous[j] + 1 : Math.max(previous[j + 1], row[j])))
    previous = row
  }
  return previous[b.length]
}

export function overlap(first: string, second: string) {
  const [a, b] = [words(first), words(second)]
  const common = longestCommon(a, b)
  return common === 0 ? 0 : (2 * common) / (a.length + b.length)
}

export const POOL = [
  'Write a short poem about the sea',
  'Translate this sentence into French',
  'Give three reasons to learn the piano',
] as const

export const PROPOSALS = [
  'Write a short poem about the moon',
  'Write a poem about the sea',
  'Translate this sentence into Spanish',
  'Give three reasons to learn a second language',
  'Find the error in this Python function',
  'Plan a week of cheap dinners',
] as const

export const closest = (proposal: string, pool: readonly string[]) => Math.max(...pool.map((task) => overlap(proposal, task)))

export const challengerReward = (solved: number) => 1 - 2 * Math.abs(solved - 0.5)

export interface Puzzle {
  code: string
  run: (input: number) => number
  input: number
}

export const PUZZLES: readonly Puzzle[] = [
  { code: 'def f(x):\n    return 2 * x + 3', run: (x) => 2 * x + 3, input: 4 },
  { code: 'def f(x):\n    return x * x - 1', run: (x) => x * x - 1, input: 5 },
  { code: 'def f(x):\n    while x > 9:\n        x = x - 7\n    return x', run: (x) => (x > 9 ? ((x - 10) % 7) + 3 : x), input: 25 },
]

export type Cell = readonly [x: number, y: number]

export const GRID = { width: 15, height: 9 }
export const START: Cell = [2, 4]
export const GOAL: Cell = [12, 4]
export const isWall = ([x, y]: Cell) => (x === 8 && y >= 1 && y <= 7) || ((y === 1 || y === 7) && x >= 4 && x <= 8)

const key = ([x, y]: Cell) => y * GRID.width + x
const distance = (a: Cell, b: Cell) => Math.hypot(a[0] - b[0], a[1] - b[1])
const DIRECTIONS: readonly Cell[] = [
  [1, 0],
  [0, -1],
  [0, 1],
  [-1, 0],
]
const neighbors = ([x, y]: Cell) =>
  DIRECTIONS.map(([dx, dy]): Cell => [x + dx, y + dy]).filter(
    (cell) => cell[0] >= 0 && cell[1] >= 0 && cell[0] < GRID.width && cell[1] < GRID.height && !isWall(cell),
  )

export function aimAtGoal(steps: number) {
  const path = [START]
  for (let i = 0; i < steps; i++) {
    const here = path[path.length - 1]
    const next = neighbors(here).find((cell) => distance(cell, GOAL) < distance(here, GOAL))
    if (!next) break
    path.push(next)
  }
  return path
}

const novelty = (cell: Cell, seen: readonly Cell[]) => {
  const nearest = seen.map((other) => distance(cell, other)).sort((a, b) => a - b)
  return nearest.slice(0, 6).reduce((sum, d) => sum + d, 0) / Math.min(6, nearest.length)
}

export function seekNovelty(steps: number) {
  const seen = [START]
  const known = new Set([key(START)])
  for (let i = 0; i < steps && !known.has(key(GOAL)); i++) {
    const options = seen.flatMap(neighbors).filter((cell) => !known.has(key(cell)))
    if (!options.length) break
    const next = options.reduce((best, cell) => (novelty(cell, seen) > novelty(best, seen) + 1e-9 ? cell : best))
    seen.push(next)
    known.add(key(next))
  }
  return seen
}

export const reachesGoal = (cells: readonly Cell[]) => cells.some((cell) => key(cell) === key(GOAL))
