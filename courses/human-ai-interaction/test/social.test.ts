import { expect, test } from 'bun:test'
import { answer, turnAround } from '../src/lib/eliza'
import { applyOddsRatio, flatteryOverRounds, slope, study } from '../src/lib/social'

test('the first rule that fits gives the reply', () => {
  expect(answer('I feel tired because of my work').reply).toBe('Do you often feel tired because of your work?')
  expect(answer('My sister is angry with me.').reply).toBe('Tell me more about your sister.')
  expect(answer('Hello')).toEqual({ rule: 'no rule fits', reply: 'Please go on.' })
  expect(turnAround('angry with me')).toBe('angry with you')
})

test('flattery grows only when it wins more than half of the time', () => {
  expect(flatteryOverRounds(0.2, 0.5, 40).at(-1)).toBeCloseTo(0.2)
  expect(flatteryOverRounds(0.2, 0.55, 40).at(-1)).toBeGreaterThan(0.9)
  expect(flatteryOverRounds(0.2, 0.45, 40).at(-1)).toBeLessThan(0.02)
})

test('odds of 1.81 turn an even chance into 64.4%', () => {
  expect(applyOddsRatio(0.5, 1.812)).toBeCloseTo(0.644, 3)
})

test('free choice shows an effect that is not there and a lottery does not', () => {
  expect(slope(study(0, 0.6, false))).toBeGreaterThan(0.35)
  expect(Math.abs(slope(study(0, 0.6, true)))).toBeLessThan(0.15)
  expect(slope(study(0.4, 0.6, true))).toBeCloseTo(0.4, 0)
})
