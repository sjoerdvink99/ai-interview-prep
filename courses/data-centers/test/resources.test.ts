import { describe, expect, test } from 'bun:test'
import { GEMINI_PROMPT, GRIDS } from '../src/lib/facility'
import {
  answerWh,
  breakEvenDays,
  breakEvenGrowth,
  embodiedTons,
  gpuHour,
  gridDay,
  homesForAYear,
  joulesPerToken,
  operationalTons,
  runGWh,
  solarMatchedByHour,
  waterLiters,
  yearlyFactor,
  yearlyPayment,
} from '../src/lib/resources'

const grid = (name: string) => GRIDS.find((g) => g.name === name)!.gPerKWh

describe('energy', () => {
  test('one answer from a busy server', () => {
    expect(joulesPerToken(10.2, 1.2, 10_000)).toBeCloseTo(1.224, 3)
    expect(answerWh(10.2, 1.2, 10_000, 500)).toBeCloseTo(0.17, 2)
    expect(answerWh(10.2, 1.2, 400, 500)).toBeCloseTo(4.25, 2)
    expect(answerWh(120, 1.2, 40_000, 500)).toBeCloseTo(0.5, 2)
  })

  test('a kettle of water equals several hundred answers', () => {
    expect(Math.round(100 / GEMINI_PROMPT.wh)).toBe(417)
  })

  test('training energy of the Llama 3.1 family in homes', () => {
    expect(homesForAYear(39.3 * 0.7)).toBeCloseTo(2620, 0)
  })

  test('use catches up with training', () => {
    expect(breakEvenDays(30, 1e8, 0.3)).toBeCloseTo(1000)
    expect(breakEvenDays(30, 1e9, 0.3)).toBeCloseTo(100)
    expect(breakEvenDays(30, 1e7, 5)).toBeCloseTo(600)
  })
})

describe('the grid', () => {
  test('a quarter of flexibility removes the overload of a 2.5 GW site', () => {
    expect(gridDay(2.5, 0).hoursOver).toBeCloseTo(1.75)
    expect(gridDay(2.5, 0.25).hoursOver).toBe(0)
    expect(gridDay(2.5, 0.25).energyCut).toBeLessThan(0.02)
  })

  test('a 4 GW site must cut about half', () => {
    expect(gridDay(4, 0.4).hoursOver).toBeGreaterThan(0)
    expect(gridDay(4, 0.52).hoursOver).toBe(0)
  })
})

describe('carbon', () => {
  const energy = runGWh(16384, 54, 1)

  test('the same run on two grids', () => {
    expect(operationalTons(energy, grid('US average'))).toBeCloseTo(8069, 0)
    expect(operationalTons(energy, grid('Hydro / nuclear heavy'))).toBeCloseTo(637, 0)
  })

  test('embodied carbon of the run', () => {
    expect(embodiedTons(16384, 284, 54, 5)).toBeCloseTo(138, 0)
  })

  test('solar that matches a full year covers less than half of the hours', () => {
    expect(solarMatchedByHour()).toBeCloseTo(0.45, 2)
  })
})

test('evaporative and dry cooling nearly tie on the US grid', () => {
  const year = 100_000 * 8760
  const total = (pue: number, wue: number, perKWh: number) => {
    const { onSite, atPlant } = waterLiters(year, pue, wue, perKWh)
    return (onSite + atPlant) / 1e9
  }
  expect(total(1.12, 1.6, 4.5)).toBeCloseTo(5.8, 1)
  expect(total(1.5, 0.05, 4.5)).toBeCloseTo(6.0, 1)
  expect(total(1.12, 1.6, 0.1) / total(1.5, 0.05, 0.1)).toBeGreaterThan(8)
})

describe('money', () => {
  const base = { capital: 100_000, years: 5, rate: 0.08, price: 0.08, busy: 1 }

  test('one GPU-hour', () => {
    expect(gpuHour(base).total).toBeCloseTo(2.9, 2)
    expect(gpuHour({ ...base, busy: 0.8 }).total).toBeCloseTo(3.59, 2)
  })

  test('a yearly payment without interest is the price divided by the years', () => {
    expect(yearlyPayment(70_000, 0, 5)).toBe(14_000)
  })
})

test('total use depends on savings and growth together', () => {
  expect(yearlyFactor(0.3, 0.6) ** 8).toBeCloseTo(2.48, 2)
  expect(breakEvenGrowth(0.3)).toBeCloseTo(0.43, 2)
  expect(yearlyFactor(0.6, breakEvenGrowth(0.6))).toBeCloseTo(1)
})
