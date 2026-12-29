import { expect, test } from 'bun:test'
import { pathsBetween, transferSeconds, uplinkShare } from '../src/lib/network'

test('a broken spine removes one path and a broken leaf removes all', () => {
  expect(pathsBetween([true, true, true, true], true, true)).toEqual([0, 1, 2, 3])
  expect(pathsBetween([false, true, true, true], true, true)).toEqual([1, 2, 3])
  expect(pathsBetween([true, true, true, true], false, true)).toEqual([])
})

test('40 servers at 25 Gb/s on four 100 Gb/s uplinks are oversubscribed 2.5 to 1', () => {
  expect(uplinkShare(40, 25, 4, 100)).toEqual({ down: 1000, up: 400, ratio: 2.5, perServer: 10 })
})

test('spare uplinks do not make a server faster than its own port', () => {
  expect(uplinkShare(10, 25, 4, 100).perServer).toBe(25)
})

test('500 GB takes 160 seconds at 25 Gb/s and 400 at 10', () => {
  expect(transferSeconds(500, 25)).toBe(160)
  expect(transferSeconds(500, 10)).toBe(400)
})
