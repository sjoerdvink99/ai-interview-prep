import { expect, test } from 'bun:test'
import { planHall, powerCurve } from '../src/lib/workloads'

test('peaks match the shares measured in production clusters', () => {
  expect(powerCurve('training', 'day').highest).toBeCloseTo(0.97, 2)
  expect(powerCurve('inference', 'day').highest).toBeCloseTo(0.79, 2)
})

test('training swings by 37.5 points within a minute and inference by under 9', () => {
  const training = powerCurve('training', 'minute')
  const inference = powerCurve('inference', 'minute')
  expect(training.highest - training.lowest).toBeCloseTo(0.375)
  expect(inference.highest - inference.lowest).toBeLessThan(0.09)
})

test('planning with the label leaves room and planning too low trips the breaker', () => {
  expect(planHall(10.2)).toMatchObject({ servers: 98, safe: true })
  expect(planHall(8.5)).toMatchObject({ servers: 117, safe: true })
  expect(planHall(8)).toMatchObject({ servers: 125, safe: false })
})
