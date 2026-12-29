import { permutations } from './teamwork'

export type Ranking = readonly string[]

export interface Bloc {
  size: number
  ranking: Ranking
}

export type Scores = Record<string, number>

const tally = (options: Ranking, score: (option: string) => number): Scores =>
  Object.fromEntries(options.map((option) => [option, score(option)]))

export const plurality = (blocs: readonly Bloc[]) =>
  tally(blocs[0].ranking, (option) => blocs.reduce((sum, bloc) => sum + (bloc.ranking[0] === option ? bloc.size : 0), 0))

export const borda = (blocs: readonly Bloc[]) =>
  tally(blocs[0].ranking, (option) =>
    blocs.reduce((sum, bloc) => sum + bloc.size * (bloc.ranking.length - 1 - bloc.ranking.indexOf(option)), 0),
  )

export const prefer = (blocs: readonly Bloc[], a: string, b: string) =>
  blocs.reduce((sum, { size, ranking }) => sum + (ranking.indexOf(a) < ranking.indexOf(b) ? size : 0), 0)

export function winners(scores: Scores) {
  const top = Math.max(...Object.values(scores))
  return Object.keys(scores).filter((option) => scores[option] === top)
}

export const pairwiseWinner = (blocs: readonly Bloc[]) =>
  blocs[0].ranking.find((option) =>
    blocs[0].ranking.every((other) => other === option || prefer(blocs, option, other) > prefer(blocs, other, option)),
  )

const choose = (n: number, k: number): number => (k === 0 ? 1 : (choose(n - 1, k - 1) * n) / k)

export function majorityCorrect(accuracy: number, agents: number) {
  let total = 0
  for (let right = Math.floor(agents / 2) + 1; right <= agents; right += 1)
    total += choose(agents, right) * accuracy ** right * (1 - accuracy) ** (agents - right)
  return total
}

export type PriceRule = 'first price' | 'second price'

export function profit(rule: PriceRule, value: number, bid: number, rival: number) {
  if (bid <= rival) return 0
  return value - (rule === 'first price' ? bid : rival)
}

export function expectedProfit(rule: PriceRule, value: number, bid: number, top: number) {
  const reach = Math.min(bid, top)
  return rule === 'first price' ? ((value - bid) * reach) / top : (value * reach - reach ** 2 / 2) / top
}

export const MEMBERS = ['coder', 'tester', 'researcher'] as const

const TEAM_VALUES: Record<string, number> = { '': 0, '0': 30, '1': 0, '2': 12, '0,1': 60, '0,2': 60, '1,2': 12, '0,1,2': 90 }

export const teamValue = (members: readonly number[]) => TEAM_VALUES[[...members].sort((a, b) => a - b).join(',')]

export interface JoinOrder {
  order: readonly number[]
  added: readonly number[]
}

export const JOIN_ORDERS: readonly JoinOrder[] = permutations([0, 1, 2]).map((order) => ({
  order,
  added: order.map((_, i) => teamValue(order.slice(0, i + 1)) - teamValue(order.slice(0, i))),
}))

export const shapley = (member: number) =>
  JOIN_ORDERS.reduce((sum, { order, added }) => sum + added[order.indexOf(member)], 0) / JOIN_ORDERS.length
