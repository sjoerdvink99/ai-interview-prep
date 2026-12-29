import { describe, expect, test } from 'bun:test'
import { cellsLost, gasShare, inertGasVolume } from '../src/lib/fire'
import { copiesAlive, hasMajority, moduleLoads, PARTS, tierOutcome } from '../src/lib/redundancy'
import { downtimeHours, fmtAvailability, fmtDuration, inParallel, inSeries, pairDowntime } from '../src/lib/reliability'
import { timeLeft, TOTAL_MINUTES } from '../src/lib/security'

describe('availability', () => {
  test('each nine divides the downtime by ten', () => {
    expect(downtimeHours(0.99)).toBeCloseTo(87.6, 6)
    expect(downtimeHours(0.999)).toBeCloseTo(8.76, 6)
    expect(downtimeHours(0.9999) * 60).toBeCloseTo(52.56, 6)
  })

  test('the worked power chain drops from 10.5 to 1.8 hours with a second UPS', () => {
    expect(downtimeHours(inSeries([0.9999, 0.999, 0.9999]))).toBeCloseTo(10.5, 1)
    expect(downtimeHours(inSeries([0.9999, inParallel([0.999, 0.999]), 0.9999]))).toBeCloseTo(1.76, 2)
  })

  test('a shared cause dominates a redundant pair', () => {
    const { byChance, shared } = pairDowntime(0.99, 0.1)
    expect(byChance).toBeCloseTo(0.71, 2)
    expect(shared).toBeCloseTo(8.76, 2)
    expect(pairDowntime(0.99, 0).byChance).toBeCloseTo(downtimeHours(inParallel([0.99, 0.99])), 6)
  })

  test('durations and percentages read well', () => {
    expect(fmtDuration(downtimeHours(0.99))).toBe('3.7 days')
    expect(fmtDuration(downtimeHours(0.999999))).toBe('31.5 seconds')
    expect(fmtDuration(0)).toBe('under 0.1 seconds')
    expect(fmtAvailability(inSeries([0.99, 0.99, 0.99]))).toBe('97.03%')
    expect(fmtAvailability(inParallel([0.99, 0.99, 0.99]))).toBe('99.9999%')
  })
})

describe('redundancy', () => {
  test('N fails with one broken module and N+1 with two', () => {
    expect(moduleLoads('N', 0, false)).toEqual({ on: true, loads: [1] })
    expect(moduleLoads('N', 1, false).on).toBe(false)
    expect(moduleLoads('N+1', 0, false).loads).toEqual([0.8])
    expect(moduleLoads('N+1', 1, false).on).toBe(true)
    expect(moduleLoads('N+1', 2, false).on).toBe(false)
  })

  test('only 2N survives a lost switchboard', () => {
    expect(moduleLoads('N+1', 0, true).on).toBe(false)
    expect(moduleLoads('2N', 0, false).loads).toEqual([0.5, 0.5])
    expect(moduleLoads('2N', 0, true)).toEqual({ on: true, loads: [0, 1] })
  })

  test('tiers follow the published definitions', () => {
    for (const part of PARTS.III) expect(tierOutcome('III', part, 'planned work')).toBe('on')
    for (const part of PARTS.IV) expect(tierOutcome('IV', part, 'sudden failure')).toBe('on')
    expect(tierOutcome('I', 'UPS', 'planned work')).toBe('off')
    expect(tierOutcome('I', 'grid', 'sudden failure')).toBe('on')
    expect(tierOutcome('II', 'UPS', 'planned work')).toBe('on')
    expect(tierOutcome('II', 'path A', 'planned work')).toBe('off')
    expect(tierOutcome('III', 'path A', 'sudden failure')).toBe('at risk')
  })

  test('two copies in one building lose the majority with it', () => {
    expect(copiesAlive([2, 1, 0], [true, false, false])).toBe(1)
    expect(hasMajority([2, 1, 0], [true, false, false])).toBe(false)
    expect(hasMajority([1, 1, 1], [true, false, false])).toBe(true)
  })
})

describe('fire', () => {
  test('the worked room needs 411 cubic meters of gas', () => {
    expect(inertGasVolume(800, 12.5)).toBeCloseTo(411, 0)
    expect(gasShare(12.5)).toBeCloseTo(0.4, 2)
  })

  test('only water stops the chain of cells', () => {
    expect(cellsLost(12, 'nothing')).toBe(6)
    expect(cellsLost(12, 'gas')).toBe(6)
    expect(cellsLost(12, 'water')).toBe(2)
  })
})

test('an earlier alarm leaves more time', () => {
  expect(TOTAL_MINUTES).toBe(10)
  expect(timeLeft('fence')).toBe(10)
  expect(timeLeft('hall door')).toBe(6)
  expect(timeLeft('rack')).toBe(2)
})
