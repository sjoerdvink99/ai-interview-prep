import { expect, test } from 'bun:test'
import { LEVELS, SCHEMES, extraSpace, failuresPerDay, humanTime, readHours, survives } from '../src/lib/storage'

test('waits are scaled so that memory takes one second', () => {
  expect(LEVELS.map((level) => humanTime(level.waitSeconds))).toEqual(['1 second', '10 minutes', '12 hours', '14 years'])
})

test('every scheme survives exactly its spare disks', () => {
  for (const [scheme, spare] of [
    [SCHEMES.copies, 2],
    [SCHEMES.small, 2],
    [SCHEMES.wide, 3],
  ] as const) {
    expect(survives(scheme, spare)).toBe(true)
    expect(survives(scheme, spare + 1)).toBe(false)
  }
})

test('parity needs far less extra space than copies', () => {
  expect(extraSpace(SCHEMES.copies)).toBe(2)
  expect(extraSpace(SCHEMES.small)).toBe(0.5)
  expect(extraSpace(SCHEMES.wide)).toBeCloseTo(0.176, 3)
})

test('a 1.36% yearly rate gives about four dead disks a day in 100,000', () => {
  expect(failuresPerDay(100_000, 0.0136)).toBeCloseTo(3.7, 1)
})

test('reading a full 30 TB disk takes about 30 hours', () => {
  expect(readHours(30, 275)).toBeCloseTo(30.3, 1)
})
