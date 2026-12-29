import { expect, test } from 'bun:test'
import { attention, deferred, overlap } from '../src/lib/teams'

test('a team can win only when the mistakes differ', () => {
  expect(overlap(8, 1).team).toBeCloseTo(0.8)
  expect(overlap(0, 1).team).toBeCloseTo(1)
  expect(overlap(6, 0.5).team).toBeCloseTo(0.75)
  expect(overlap(6, 0.5).ceiling).toBeCloseTo(0.85)
})

test('handing over hard cases helps when the person is good at them', () => {
  const together = deferred('different', 0.65)
  expect(together).toBeGreaterThan(deferred('different', 0) + 0.05)
  expect(together).toBeGreaterThan(deferred('different', 1))
})

test('handing over never helps when the person is weaker everywhere', () => {
  for (const share of [0.1, 0.5, 1]) expect(deferred('same', share)).toBeLessThan(deferred('same', 0))
})

test('more autonomy costs less attention and makes more choices alone', () => {
  const levels = ([1, 2, 3, 4, 5] as const).map(attention)
  expect(levels.map(({ minutes }) => minutes)).toEqual([70, 40, 15, 11, 10])
  expect(levels.map(({ decidedAlone }) => decidedAlone)).toEqual([0, 0, 0, 2, 3])
})
