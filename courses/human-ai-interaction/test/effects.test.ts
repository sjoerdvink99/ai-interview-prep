import { expect, test } from 'bun:test'
import { averageQuality, spread, stories, verdict } from '../src/lib/effects'

test('more help gives better stories that are more alike', () => {
  const [none, all] = [stories(0, 0.5), stories(1, 0.5)]
  expect(averageQuality(all)).toBeCloseTo(averageQuality(none) + 0.75)
  expect(spread(all)).toBeCloseTo(spread(none) / 2)
  expect(stories(0.5, 0.5).filter(({ ai }) => ai)).toHaveLength(30)
})

test('who sits in the jury can change the decision', () => {
  expect(verdict(0, 2).remove).toBe(false)
  expect(verdict(0, 6).remove).toBe(true)
  expect([0, 6, 12].map((seats) => verdict(1, seats).remove)).toEqual([false, false, false])
  expect([0, 6, 12].map((seats) => verdict(2, seats).remove)).toEqual([true, true, true])
})
