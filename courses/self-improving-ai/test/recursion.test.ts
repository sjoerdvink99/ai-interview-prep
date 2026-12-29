import { expect, test } from 'bun:test'
import { explore, fewestPossible, improve, ITEMS, pack, VARIANTS } from '../src/lib/code'
import { bestPush, generations, luckiestScore, measured, real, updates, WORDS } from '../src/lib/limits'
import { CONTROLS, doublingTimes, horizonMinutes, nextOverLast, slipsThrough, speedLimit, speedup, type Control } from '../src/lib/takeoff'

test('every rule packs all items without breaking a bin', () => {
  const used = (['first', 'fullest', 'emptiest', 'gap'] as const).map((rule) => {
    const bins = pack(ITEMS, rule)
    expect(bins.flat()).toHaveLength(ITEMS.length)
    for (const bin of bins) expect(bin.reduce((sum, size) => sum + size, 0)).toBeLessThanOrEqual(100)
    return bins.length
  })
  expect(used).toEqual([15, 14, 15, 13])
  expect(fewestPossible(ITEMS)).toBe(13)
})

test('a growing improver overtakes a fixed one, and both stop at the ceiling', () => {
  const [fixed, growing] = [improve({ rounds: 20, growth: 0, ceiling: 100 }), improve({ rounds: 20, growth: 0.15, ceiling: 100 })]
  expect(growing[20].program).toBeGreaterThan(fixed[20].program + 20)
  expect(growing[20].program).toBeLessThanOrEqual(100)
})

test('an archive finds the branch that the best score hides', () => {
  expect(explore('best', 12).best.score).toBe(28)
  expect(explore('archive', 12).best.score).toBe(47)
  expect(explore('archive', 12).seen).toHaveLength(VARIANTS.length)
})

test('the real score peaks while the measured score keeps rising', () => {
  const peak = bestPush(1)
  expect(real(peak, 1)).toBeGreaterThan(real(peak - 0.5, 1))
  expect(real(peak, 1)).toBeGreaterThan(real(peak + 0.5, 1))
  expect(measured(peak + 0.5)).toBeGreaterThan(measured(peak))
  expect(bestPush(2)).toBeGreaterThan(bestPush(1))
})

test('replacing the data loses rare words and keeping it does not', () => {
  const alive = (keepReal: boolean) => generations({ rounds: 30, keepReal }).filter((share) => share > 0).length
  expect(alive(false)).toBeLessThan(WORDS.length)
  expect(alive(true)).toBe(WORDS.length)
})

test('a strict gate keeps old skills and slows learning', () => {
  const end = (allowedLoss: number) => updates({ rounds: 30, allowedLoss }).points[30]
  expect(end(4).old).toBeLessThan(end(0).old)
  expect(end(4).fresh).toBeGreaterThan(end(0).fresh)
})

test('the best of many equal candidates looks better than it is', () => {
  expect(luckiestScore(1, 50)).toBeCloseTo(0.5)
  expect(luckiestScore(20, 50)).toBeCloseTo(0.631, 2)
  expect(luckiestScore(20, 500)).toBeLessThan(0.55)
})

test('the return on research decides whether doublings speed up', () => {
  expect(nextOverLast(1)).toBe(1)
  expect(nextOverLast(1.5)).toBeLessThan(1)
  expect(nextOverLast(0.7)).toBeGreaterThan(1)
  expect(doublingTimes(1, 4)).toEqual([12, 12, 12, 12])
})

test('the slow part sets the limit', () => {
  expect(speedup(0.8, 10)).toBeCloseTo(3.57, 2)
  expect(speedLimit(0.8)).toBeCloseTo(5)
  expect(speedup(0.8, 1e9)).toBeCloseTo(speedLimit(0.8))
})

test('the time horizon doubles', () => {
  expect(horizonMinutes(7, 7)).toBe(100)
})

test('no single control stops every incident', () => {
  for (const control of Object.keys(CONTROLS) as Control[]) expect(slipsThrough(new Set([control])).length).toBeGreaterThan(0)
  expect(slipsThrough(new Set(['hidden', 'sandbox', 'person']))).toEqual([])
})
