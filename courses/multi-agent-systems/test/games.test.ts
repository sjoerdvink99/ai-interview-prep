import { expect, test } from 'bun:test'
import {
  balancedGuard,
  equilibria,
  fish,
  GAMES,
  playRepeated,
  thiefPayoffs,
  TIPPING_POINT,
  totals,
  valueOfHiding,
  valueOfSharing,
} from '../src/lib/games'

test('each game has the equilibria the lesson names', () => {
  expect(equilibria(GAMES.dilemma)).toEqual([[1, 1]])
  expect(equilibria(GAMES.meeting)).toEqual([
    [0, 0],
    [1, 1],
  ])
  expect(equilibria(GAMES.chicken)).toEqual([
    [0, 1],
    [1, 0],
  ])
  expect(equilibria(GAMES.guard)).toEqual([])
})

test('the balanced guard leaves the thief nothing to choose', () => {
  for (const prize of [1, 2, 4]) {
    const { door, window } = thiefPayoffs(balancedGuard(prize), prize)
    expect(door).toBeCloseTo(window)
  }
  expect(balancedGuard(1)).toBe(0.5)
})

test('repeated games give the totals in the lesson', () => {
  expect(totals(playRepeated('tit for tat', 'tit for tat', 10))).toEqual([30, 30])
  expect(totals(playRepeated('tit for tat', 'always hide', 10))).toEqual([9, 14])
  expect(totals(playRepeated('always share', 'always hide', 10))).toEqual([0, 50])
  expect(totals(playRepeated('tit for tat', 'tit for tat', 10, 3))).toEqual([29, 24])
  expect(totals(playRepeated('forgive once', 'forgive once', 10, 3))).toEqual([32, 27])
})

test('sharing pays from the tipping point on', () => {
  expect(TIPPING_POINT).toBe(0.5)
  expect(valueOfSharing(0.5)).toBe(valueOfHiding(0.5))
  expect(valueOfSharing(0.8)).toBeCloseTo(15)
  expect(valueOfHiding(0.8)).toBeCloseTo(9)
})

test('the lake survives ten tons each and collapses above that', () => {
  const total = (months: ReturnType<typeof fish>) => months.reduce((sum, { caught }) => sum + caught, 0)
  expect(total(fish(10))).toBe(600)
  expect(fish(10).every(({ before }) => before === 100)).toBe(true)
  expect(
    fish(12)
      .map(({ before }) => before)
      .slice(0, 5),
  ).toEqual([100, 80, 40, 0, 0])
  expect(total(fish(12))).toBe(160)
  expect(total(fish(20))).toBe(100)
})
