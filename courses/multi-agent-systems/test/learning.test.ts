import { expect, test } from 'bun:test'
import { range } from '@core/lib/math'
import { agreement, newFlock, ownEffect, reachesGood, selfPlay, stepFlock, teamScore, weakness, type FlockRules } from '../src/lib/learning'

const successes = (missCost: number) => range(40).filter((seed) => reachesGood(missCost, 0.1, seed + 1, 400)).length

test('a high price for missing each other keeps learners on the safe choice', () => {
  expect(successes(0)).toBeGreaterThan(successes(10))
})

test('training against the latest version runs in circles', () => {
  const versions = selfPlay('latest', 30)
  expect(versions[0]).toEqual([1, 0, 0])
  expect(versions[1]).toEqual([0, 1, 0])
  expect(versions[2]).toEqual([0, 0, 1])
  expect(versions[3]).toEqual([1, 0, 0])
  expect(weakness(versions[29])).toBe(1)
})

test('training against all past versions approaches the even mix', () => {
  const mixes = selfPlay('all past', 2000)
  expect(weakness(mixes[1999])).toBeLessThan(0.05)
})

test('only robots that change the result get credit', () => {
  expect(teamScore([true, true, false, false])).toBe(8)
  expect(ownEffect([true, true, false, false], 0)).toBe(9)
  expect(ownEffect([true, true, false, false], 2)).toBe(0)
  expect(ownEffect([true, true, true, false], 0)).toBe(-1)
  expect(ownEffect([true, false, false, false], 0)).toBe(-1)
})

test('birds that copy their neighbors end up flying the same way', () => {
  const fly = (rules: FlockRules) => range(600).reduce((birds) => stepFlock(birds, rules), newFlock(40, 7))
  expect(agreement(fly({ apart: 1, align: 1, together: 1 }))).toBeGreaterThan(0.8)
  expect(agreement(fly({ apart: 0, align: 0, together: 0 }))).toBeLessThan(0.4)
})
