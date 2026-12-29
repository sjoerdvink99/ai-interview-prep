import { expect, test } from 'bun:test'
import { aiAccuracy, teamAccuracy } from '../src/lib/boundary'
import { cheapestThreshold, detector, normalCdf } from '../src/lib/errors'
import { match } from '../src/lib/teach'

test('the AI has the same accuracy in every error pattern', () => {
  expect([aiAccuracy('simple'), aiAccuracy('complex'), aiAccuracy('random')]).toEqual([0.75, 0.75, 0.75])
})

test('a team gains most when the errors follow a simple rule', () => {
  expect(teamAccuracy('simple', 'darkSquares')).toBeCloseTo(0.95)
  expect(teamAccuracy('complex', 'darkSquares')).toBeCloseTo(0.825)
  expect(teamAccuracy('random', 'darkSquares')).toBeLessThan(0.825)
  expect(teamAccuracy('simple', 'always')).toBeCloseTo(0.8)
})

test('two thresholds can have the same accuracy and opposite errors', () => {
  const [low, high] = [detector(0.4), detector(0.6)]
  expect(low.accuracy).toBeCloseTo(high.accuracy)
  expect(low.falseAlarms).toBeCloseTo(high.misses)
  expect(low.misses).toBeLessThan(low.falseAlarms)
  expect(normalCdf(0)).toBeCloseTo(0.5)
})

test('expensive misses move the best threshold down', () => {
  expect(cheapestThreshold(1, 1)).toBeCloseTo(0.5)
  expect(cheapestThreshold(5, 1)).toBeLessThan(0.4)
  expect(cheapestThreshold(1, 5)).toBeGreaterThan(0.6)
})

test('good examples teach the system the leaf', () => {
  const start = [
    { x: 13, y: 8, leaf: true },
    { x: 3, y: 13, leaf: false },
  ]
  const more = [
    ...start,
    { x: 21, y: 8, leaf: true },
    { x: 23, y: 8, leaf: false },
    { x: 14, y: 15, leaf: false },
    { x: 14, y: 1, leaf: false },
    { x: 4, y: 7, leaf: false },
  ]
  expect(match(more)).toBeGreaterThan(match(start))
  expect(match(more)).toBeGreaterThan(0.8)
})
