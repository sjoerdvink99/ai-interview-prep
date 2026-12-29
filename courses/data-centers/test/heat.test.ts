import { expect, test } from 'bun:test'
import { airFlow, airWarming, evaporation, flowsOutside, waterFlow, waterHeat, waterWarming } from '../src/lib/heat'

test('a 120 kW rack needs a gale of air or a bathtub of water a minute', () => {
  expect(airFlow(120, 12)).toBeCloseTo(8.3, 1)
  expect(waterFlow(120, 12)).toBeCloseTo(143.5, 1)
})

test('water carries about 3,500 times more heat than the same volume of air', () => {
  const airLitersPerMinute = airFlow(120, 12) * 60_000
  expect(airLitersPerMinute / waterFlow(120, 12)).toBeCloseTo(3466, 0)
})

test('water flow and heat are each other turned around', () => {
  expect(waterHeat(waterFlow(120, 10), 10)).toBeCloseTo(120)
})

test('evaporating a liter carries 58 times more than warming it by 10 degrees', () => {
  expect(waterFlow(120, 10) / evaporation(120)).toBeCloseTo(58.4, 1)
  expect(evaporation(120) * 60).toBeCloseTo(177, 0)
})

test('ten servers warm the air of a closet by 10 degrees in about 72 seconds', () => {
  expect(airWarming(5, 72, 30)).toBeCloseTo(10, 0)
})

test('a kettle element boils a cup in 42 seconds and barely warms a bath', () => {
  expect(20 + waterWarming(2, 42, 0.25)).toBeCloseTo(100, 0)
  expect(waterWarming(2, 42, 150)).toBeCloseTo(0.13, 2)
})

test('heat leaves by itself only toward a colder place', () => {
  expect(flowsOutside(45, 30)).toBe(true)
  expect(flowsOutside(20, 30)).toBe(false)
})
