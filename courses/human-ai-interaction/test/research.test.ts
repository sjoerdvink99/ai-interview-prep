import { expect, test } from 'bun:test'
import { estimate, relativeToSelf, workload } from '../src/lib/studies'

test('the workload is the plain average of six scales', () => {
  expect(workload({ mental: 60, physical: 0, time: 60, result: 30, effort: 60, stress: 30 })).toBe(40)
})

test('using everyone twice gives a much narrower answer', () => {
  const width = (design: 'between' | 'balanced') => {
    const { low, high } = estimate(design, 24, 5)
    return high - low
  }
  expect(width('between')).toBeGreaterThan(3 * width('balanced'))
  expect(estimate('between', 24, 5).low).toBeLessThan(0)
  expect(estimate('balanced', 24, 5).low).toBeGreaterThan(0)
})

test('a fixed order finds a gain that is not there', () => {
  expect(estimate('within', 24, 0).low).toBeGreaterThan(0)
  expect(estimate('balanced', 24, 0).center).toBe(0)
})

test('simulations are compared with the consistency of the person', () => {
  expect(relativeToSelf(72.8)).toBeCloseTo(91.6, 1)
})
