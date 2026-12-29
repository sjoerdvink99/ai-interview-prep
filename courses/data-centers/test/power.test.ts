import { describe, expect, test } from 'bun:test'
import {
  BATTERIES,
  batteryKWh,
  clearFault,
  clusterLoad,
  CLUSTER_AVERAGE_MW,
  COORDINATED,
  copperSide,
  engineSpeed,
  FULL_SPEED,
  fuelPerHour,
  HASTY_ROW,
  shareFeeds,
  smoothingEnergyKWh,
  smoothWithBattery,
  smoothWithFloor,
  stepPower,
  swing,
  turnsVoltage,
} from '../src/lib/power'

test('voltage follows the number of turns', () => {
  expect(turnsVoltage(10_000, 50, 2)).toBe(400)
  expect(turnsVoltage(10_000, 50, 75)).toBe(15_000)
})

describe('breakers', () => {
  test('a coordinated tree opens only the nearest breaker', () => {
    expect(clearFault('rack', COORDINATED)).toEqual({ opened: 'rack1', dark: [1], seconds: 0.02 })
    expect(clearFault('row', COORDINATED)).toEqual({ opened: 'rowA', dark: [0, 1, 2], seconds: 0.2 })
    expect(clearFault('main', COORDINATED).dark).toEqual([0, 1, 2, 3, 4, 5])
  })

  test('a row breaker that is too quick darkens the whole row', () => {
    expect(clearFault('rack', HASTY_ROW)).toMatchObject({ opened: 'rowA', dark: [0, 1, 2] })
  })
})

test('battery energy is power times time and lithium weighs a quarter of lead', () => {
  expect(batteryKWh(1000, 6)).toBe(100)
  expect(BATTERIES.lithium.kgPerKWh / BATTERIES.lead.kgPerKWh).toBeCloseTo(0.24, 2)
})

test('fuel use matches the data sheet and falls between its points', () => {
  expect([0.25, 0.5, 0.75, 1].map(fuelPerHour)).toEqual([269, 456, 669, 759])
  expect(fuelPerHour(0.6)).toBeWithin(456, 669)
})

test('the engine starts at rest, reaches full speed and recovers from the load', () => {
  expect(engineSpeed(0)).toBe(0)
  expect(engineSpeed(12)).toBe(FULL_SPEED)
  expect(engineSpeed(15)).toBeLessThan(FULL_SPEED)
  expect(engineSpeed(22)).toBe(FULL_SPEED)
})

test('the surviving feed takes the whole load and trips above its limit', () => {
  expect(shareFeeds(8, true)).toEqual({ a: 4, b: 4, tripped: false })
  expect(shareFeeds(8, false)).toEqual({ a: 0, b: 8, tripped: false })
  expect(shareFeeds(14, true).tripped).toBe(false)
  expect(shareFeeds(14, false).tripped).toBe(true)
})

test('copper area follows the current', () => {
  expect(copperSide(5000)).toBeCloseTo(50)
})

describe('power swings', () => {
  const { load, dt } = clusterLoad(2, 4, 100)

  test('a GPU alternates between computing and waiting', () => {
    expect(stepPower(0.5, 0.25, 0.4)).toBe(1)
    expect(stepPower(0.8, 0.25, 0.4)).toBe(0.4)
    expect(stepPower(-0.1, 0.25, 0.4)).toBe(0.4)
  })

  test('a battery of the right size flattens the load', () => {
    expect(smoothingEnergyKWh(2)).toBeCloseTo(6.25)
    const grid = smoothWithBattery(load, dt, CLUSTER_AVERAGE_MW, 6.5).map((point) => point.grid)
    expect(swing(grid)).toBeCloseTo(0)
  })

  test('a battery that is too small leaves the swing', () => {
    const grid = smoothWithBattery(load, dt, CLUSTER_AVERAGE_MW, 3).map((point) => point.grid)
    expect(swing(grid)).toBeCloseTo(60)
  })

  test('a floor raises the dips and burns energy', () => {
    const floored = smoothWithFloor(load, 90)
    expect(swing(floored)).toBe(10)
    const sum = (series: number[]) => series.reduce((total, value) => total + value, 0)
    expect(sum(floored) / sum(load) - 1).toBeCloseTo(0.147, 3)
  })
})
