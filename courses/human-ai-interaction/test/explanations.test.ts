import { expect, test } from 'bun:test'
import { differences } from '../src/lib/contrast'
import { AVERAGE, contributions, PASS, score, valueToPass } from '../src/lib/loan'
import { cheapest, strategyCosts, teamAccuracy, withExplanation } from '../src/lib/verify'

test('a contrast needs only the features that differ', () => {
  expect(differences('fly', 'bee')).toEqual(['wings', 'stinger'])
  expect(differences('fly', 'beetle')).toEqual(['eyes'])
  expect(differences('spider', 'fly')).toHaveLength(4)
})

test('contributions add up to the distance from the average person', () => {
  const person = { income: 45, debt: 14, years: 3 }
  const sum = contributions(person).reduce((a, b) => a + b, 0)
  expect(sum).toBe(score(person) - score(AVERAGE))
  expect(score(person)).toBe(41)
})

test('a counterfactual value passes exactly', () => {
  const person = { income: 45, debt: 14, years: 3 }
  expect(score({ ...person, years: valueToPass(person, 'years')! })).toBeCloseTo(PASS)
  expect(valueToPass({ income: 80, debt: 0, years: 5 }, 'income')).toBeNull()
})

test('persuasion does not help an equal team and insight does', () => {
  const base = { whenRight: 0.75, whenWrong: 0.4 }
  const before = teamAccuracy(0.8, 0.8, base)
  expect(teamAccuracy(0.8, 0.8, withExplanation(base, 0.2, 0))).toBeCloseTo(before)
  expect(teamAccuracy(0.8, 0.8, withExplanation(base, 0, 0.2))).toBeGreaterThan(before)
})

test('checking wins when it is cheap and mistakes are not', () => {
  const costs = { doing: 10, checking: 9, mistake: 30, aiAccuracy: 0.8 }
  expect(cheapest(strategyCosts(costs))).toBe('follow')
  expect(cheapest(strategyCosts({ ...costs, checking: 2 }))).toBe('check')
  expect(cheapest(strategyCosts({ ...costs, mistake: 90 }))).toBe('do')
})
