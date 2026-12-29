import { expect, test } from 'bun:test'
import { FIBER_KM_PER_S, LINKS, WIDEST_ANGLE, freeShare, oneWaySeconds, shortestLink, slopeInside, staysInside } from '../src/lib/fiber'

test('light in glass covers about 204,000 km per second', () => {
  expect(FIBER_KM_PER_S).toBeCloseTo(204_190, -2)
})

test('light stays in the core up to about 8 degrees', () => {
  expect(WIDEST_ANGLE).toBeCloseTo(8.05, 2)
  expect(staysInside(8)).toBe(true)
  expect(staysInside(8.5)).toBe(false)
  expect(slopeInside(0)).toBe(0)
})

test('one way across the Atlantic takes about 33 ms', () => {
  expect(oneWaySeconds(6_644_000) * 1000).toBeCloseTo(32.5, 1)
})

test('each distance gets the shortest link that reaches', () => {
  expect([2, 80, 1_500, 30_000, 6_644_000].map((meters) => LINKS[shortestLink(meters)].name)).toEqual([
    'copper',
    'multimode fiber',
    'single-mode fiber',
    'long-reach optics',
    'fiber with amplifiers',
  ])
})

test('1,800 cables fill half of the space under a floor tile', () => {
  expect(freeShare(1800)).toBe(0.5)
  expect(freeShare(0)).toBe(1)
})
