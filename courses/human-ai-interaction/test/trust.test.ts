import { expect, test } from 'bun:test'
import { leftForPerson } from '../src/lib/automation'
import { calibrationRows, checkBelow, forecastErrors, mean, teamAccuracy } from '../src/lib/reliance'

test('automating easy tasks makes the remaining ones harder and lowers practice', () => {
  const [before, after] = [leftForPerson(0), leftForPerson(15)]
  expect(before.averageMinutes).toBeCloseTo(3.5)
  expect(after.averageMinutes).toBeGreaterThan(5)
  expect(after.practice).toBe(0.25)
})

test('always following scores like the AI and never following like the person', () => {
  expect(teamAccuracy(0.7, 0.8, { followsGoodAdvice: 1, resistsBadAdvice: 0 })).toBeCloseTo(0.8)
  expect(teamAccuracy(0.7, 0.8, { followsGoodAdvice: 0, resistsBadAdvice: 1 })).toBeCloseTo(0.7)
  expect(teamAccuracy(0.7, 0.8, { followsGoodAdvice: 1, resistsBadAdvice: 1 })).toBeCloseTo(0.94)
})

test('the model is better on average and still loses some rounds', () => {
  const [model, person] = [forecastErrors(12, 7, 14), forecastErrors(12, 21, 24)]
  expect(mean(model)).toBeLessThan(mean(person))
  expect(model.some((error, i) => error > person[i])).toBe(true)
})

test('a calibrated AI is right as often as it says', () => {
  for (const { stated, actual } of calibrationRows(0)) expect(actual).toBeCloseTo(stated)
})

test('overconfidence hides the answers that need a check', () => {
  expect(checkBelow(1, 0.8).accuracy).toBeLessThan(checkBelow(0, 0.8).accuracy)
  expect(checkBelow(1, 0.8).checked).toBe(checkBelow(0, 0.8).checked)
})
