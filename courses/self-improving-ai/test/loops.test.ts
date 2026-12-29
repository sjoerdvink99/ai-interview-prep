import { expect, test } from 'bun:test'
import { afterCorrection, canReach24, coverage, moves, picked, PROBLEMS } from '../src/lib/answers'
import { expertIteration, progressPerRound, runLoop, testAccuracyNeeded } from '../src/lib/loop'

test('a loop stands still when the test is exactly as good as needed', () => {
  expect(testAccuracyNeeded(0.2)).toBeCloseTo(0.8)
  expect(progressPerRound(0.2, 0.8)).toBeCloseTo(0)
  expect(progressPerRound(0.2, 0.9)).toBeCloseTo(0.1)
  expect(progressPerRound(0.2, 0.5)).toBeCloseTo(-0.3)
})

test('the simulated loop agrees with the formula in the long run', () => {
  for (const testAccuracy of [0.6, 0.8, 0.95]) {
    const scores = runLoop({ goodIdeas: 0.3, testAccuracy, rounds: 20_000 })
    expect(scores[scores.length - 1] / 20_000).toBeCloseTo(progressPerRound(0.3, testAccuracy), 1)
  }
})

test('search only helps in the long run when the fast player copies it', () => {
  const last = (copied: number) => expertIteration({ rounds: 5, boost: 20, copied })[5]
  expect(last(0)).toEqual({ fast: 10, slow: 30 })
  expect(last(0.5).fast).toBe(60)
})

test('a second look can make the total worse', () => {
  expect(afterCorrection(0.76, 0.12, 0.2)).toBeCloseTo(0.7168)
  expect(afterCorrection(0.3, 0.12, 0.2)).toBeGreaterThan(0.3)
})

test('more tries always raise coverage, and a weak check stops the gain', () => {
  expect(coverage(PROBLEMS, 1000)).toBeGreaterThan(coverage(PROBLEMS, 100))
  expect(picked(PROBLEMS, 100, 1)).toBeCloseTo(coverage(PROBLEMS, 100))
  expect(picked(PROBLEMS, 1000, 0.9) - picked(PROBLEMS, 100, 0.9)).toBeLessThan(0.01)
})

test('only 7 of the 36 first moves with 4, 9, 10 and 13 can still make 24', () => {
  const first = moves([4, 9, 10, 13])
  expect(first).toHaveLength(36)
  const good = first.filter(({ left }) => canReach24(left)).map(({ text }) => text)
  expect(good).toHaveLength(7)
  expect(good).toContain('13 − 9')
  expect(good).not.toContain('4 + 9')
})
