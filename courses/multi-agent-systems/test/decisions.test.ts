import { expect, test } from 'bun:test'
import {
  borda,
  expectedProfit,
  majorityCorrect,
  pairwiseWinner,
  plurality,
  profit,
  shapley,
  teamValue,
  winners,
  type Bloc,
} from '../src/lib/decisions'

const split: Bloc[] = [
  { size: 4, ranking: ['A', 'B', 'C'] },
  { size: 3, ranking: ['C', 'B', 'A'] },
  { size: 2, ranking: ['B', 'C', 'A'] },
]

const cycle: Bloc[] = [
  { size: 3, ranking: ['A', 'B', 'C'] },
  { size: 3, ranking: ['B', 'C', 'A'] },
  { size: 3, ranking: ['C', 'A', 'B'] },
]

test('three voting rules can disagree on the same ballots', () => {
  expect(plurality(split)).toEqual({ A: 4, B: 2, C: 3 })
  expect(borda(split)).toEqual({ A: 8, B: 11, C: 8 })
  expect(winners(plurality(split))).toEqual(['A'])
  expect(pairwiseWinner(split)).toBe('B')
})

test('a cycle has no pairwise winner', () => {
  expect(pairwiseWinner(cycle)).toBeUndefined()
  expect(winners(borda(cycle))).toHaveLength(3)
})

test('a majority helps above one half and hurts below it', () => {
  expect(majorityCorrect(0.7, 1)).toBeCloseTo(0.7)
  expect(majorityCorrect(0.7, 3)).toBeCloseTo(0.784)
  expect(majorityCorrect(0.7, 5)).toBeCloseTo(0.837, 3)
  expect(majorityCorrect(0.7, 15)).toBeCloseTo(0.95, 3)
  expect(majorityCorrect(0.4, 5)).toBeCloseTo(0.317, 3)
  expect(majorityCorrect(0.5, 9)).toBeCloseTo(0.5)
})

test('honest bids are best in a second price auction', () => {
  for (const rival of [10, 40, 59, 61, 90]) {
    const honest = profit('second price', 60, 60, rival)
    for (let bid = 0; bid <= 100; bid += 5) expect(profit('second price', 60, bid, rival)).toBeLessThanOrEqual(honest)
  }
})

test('in a first price auction against one uniform rival the best bid is half the value', () => {
  const at = (bid: number) => expectedProfit('first price', 60, bid, 100)
  for (let bid = 0; bid <= 100; bid += 1) expect(at(bid)).toBeLessThanOrEqual(at(30))
  expect(at(30)).toBe(9)
  expect(expectedProfit('second price', 60, 60, 100)).toBe(18)
})

test('fair shares add up to the value of the team', () => {
  expect([0, 1, 2].map(shapley)).toEqual([54, 15, 21])
  expect(teamValue([0, 1, 2])).toBe(90)
})
