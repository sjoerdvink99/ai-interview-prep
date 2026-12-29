export type Choice = 0 | 1
export type Cell = readonly [Choice, Choice]
export type Payoffs = readonly [number, number]

export interface Game {
  name: string
  moves: readonly [string, string]
  payoffs: readonly [readonly [Payoffs, Payoffs], readonly [Payoffs, Payoffs]]
}

export const CELLS: readonly Cell[] = [
  [0, 0],
  [0, 1],
  [1, 0],
  [1, 1],
]

export const GAMES = {
  dilemma: {
    name: 'Prisoner’s dilemma',
    moves: ['share', 'hide'],
    payoffs: [
      [
        [3, 3],
        [0, 5],
      ],
      [
        [5, 0],
        [1, 1],
      ],
    ],
  },
  meeting: {
    name: 'Meeting up',
    moves: ['tool A', 'tool B'],
    payoffs: [
      [
        [4, 4],
        [0, 0],
      ],
      [
        [0, 0],
        [2, 2],
      ],
    ],
  },
  chicken: {
    name: 'Giving way',
    moves: ['wait', 'go'],
    payoffs: [
      [
        [2, 2],
        [1, 4],
      ],
      [
        [4, 1],
        [0, 0],
      ],
    ],
  },
  guard: {
    name: 'Guard and thief',
    moves: ['door', 'window'],
    payoffs: [
      [
        [1, -1],
        [-1, 1],
      ],
      [
        [-1, 1],
        [1, -1],
      ],
    ],
  },
} as const satisfies Record<string, Game>

export type GameId = keyof typeof GAMES

const flip = (choice: Choice): Choice => (choice === 0 ? 1 : 0)

export const payoff = (game: Game, [a, b]: Cell): Payoffs => game.payoffs[a][b]

export function gainFromSwitching(game: Game, [a, b]: Cell, player: Choice) {
  const other: Cell = player === 0 ? [flip(a), b] : [a, flip(b)]
  return payoff(game, other)[player] - payoff(game, [a, b])[player]
}

export const isEquilibrium = (game: Game, cell: Cell) => gainFromSwitching(game, cell, 0) <= 0 && gainFromSwitching(game, cell, 1) <= 0

export const equilibria = (game: Game) => CELLS.filter((cell) => isEquilibrium(game, cell))

export const TEMPTATION = 5
export const REWARD = 3
export const PUNISHMENT = 1
export const SUCKER = 0

export const thiefPayoffs = (guardAtDoor: number, prize: number) => ({
  door: (1 - guardAtDoor) * prize - guardAtDoor,
  window: guardAtDoor - (1 - guardAtDoor),
})

export const balancedGuard = (prize: number) => (prize + 1) / (prize + 3)

export type Move = 'share' | 'hide'

export const STRATEGIES = {
  'tit for tat': (theirs: readonly Move[]): Move => theirs.at(-1) ?? 'share',
  'always share': (): Move => 'share',
  'always hide': (): Move => 'hide',
  'hold a grudge': (theirs: readonly Move[]): Move => (theirs.includes('hide') ? 'hide' : 'share'),
  'forgive once': (theirs: readonly Move[]): Move => (theirs.at(-1) === 'hide' && theirs.at(-2) === 'hide' ? 'hide' : 'share'),
} as const

export type Strategy = keyof typeof STRATEGIES

export interface Round {
  moves: readonly [Move, Move]
  points: Payoffs
}

const index = (move: Move): Choice => (move === 'share' ? 0 : 1)
const opposite = (move: Move): Move => (move === 'share' ? 'hide' : 'share')

export function playRepeated(first: Strategy, second: Strategy, rounds: number, slipRound?: number): Round[] {
  const a: Move[] = []
  const b: Move[] = []
  return Array.from({ length: rounds }, (_, round) => {
    const planned = STRATEGIES[first](b)
    const moveB = STRATEGIES[second](a)
    const moveA = round === slipRound ? opposite(planned) : planned
    a.push(moveA)
    b.push(moveB)
    return { moves: [moveA, moveB], points: payoff(GAMES.dilemma, [index(moveA), index(moveB)]) }
  })
}

export const totals = (rounds: readonly Round[]): Payoffs =>
  rounds.reduce<Payoffs>(([a, b], { points }) => [a + points[0], b + points[1]], [0, 0])

export const valueOfSharing = (again: number) => REWARD / (1 - again)
export const valueOfHiding = (again: number) => TEMPTATION + (PUNISHMENT * again) / (1 - again)
export const TIPPING_POINT = (TEMPTATION - REWARD) / (TEMPTATION - PUNISHMENT)

export const LAKE = 100
export const FISHERS = 5
export const MONTHS = 12

export interface Month {
  before: number
  caught: number
}

export function fish(perAgent: number, greedyCatch = perAgent): Month[] {
  let stock = LAKE
  return Array.from({ length: MONTHS }, () => {
    const before = stock
    const caught = Math.min(stock, perAgent * (FISHERS - 1) + greedyCatch)
    stock = Math.min(LAKE, (stock - caught) * 2)
    return { before, caught }
  })
}
