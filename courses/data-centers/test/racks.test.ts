import { expect, test } from 'bun:test'
import { fillRack } from '../src/lib/racks'

const none = { gpu: 0, storage: 0, standard: 0 }

test('a 10 kW rack runs out of power after 14 standard servers', () => {
  const rack = fillRack({ ...none, standard: 40 }, 10)
  expect(rack.placed).toHaveLength(14)
  expect(rack.refused).toBe(26)
  expect(rack.stoppedBy).toBe('power')
})

test('a 45 kW rack runs out of space for standard servers', () => {
  const rack = fillRack({ ...none, standard: 41 }, 45)
  expect(rack.placed).toHaveLength(40)
  expect(rack.kw).toBeCloseTo(28)
  expect(rack.kg).toBe(720)
  expect(rack.stoppedBy).toBe('space')
})

test('storage boxes run into the weight limit', () => {
  const rack = fillRack({ ...none, storage: 10 }, 45)
  expect(rack.placed).toHaveLength(9)
  expect(rack.stoppedBy).toBe('weight')
})

test('GPU servers need a rack with a lot of power', () => {
  expect(fillRack({ ...none, gpu: 1 }, 10).placed).toHaveLength(0)
  expect(fillRack({ ...none, gpu: 4 }, 45)).toMatchObject({ units: 34, refused: 0 })
})

test('machines are stacked without gaps', () => {
  const { placed } = fillRack({ gpu: 1, storage: 1, standard: 2 }, 45)
  expect(placed.map((machine) => machine.bottom)).toEqual([0, 8, 12, 13])
})
