import { describe, expect, test } from 'bun:test'
import { conversionSteps, convert, formatDuration, formatNumber, QUANTITIES, type Quantity } from '../src/lib/units'

const quantity = (id: string): Quantity => {
  const found = QUANTITIES.find((q) => q.id === id)
  if (!found) throw new Error(id)
  return found
}

describe('unit conversion', () => {
  test.each([
    ['speed', 400, 'Gb/s', 'GB/s', 50],
    ['speed', 3.35, 'TB/s', 'GB/s', 3350],
    ['data', 1, 'B', 'b', 8],
    ['data', 140, 'GB', 'GiB', 130.385],
    ['time', 100, 'µs', 'ms', 0.1],
    ['time', 1, 'days', 's', 86_400],
    ['compute', 989, 'TFLOP/s', 'PFLOP/s', 0.989],
    ['power', 1, 'GW', 'MW', 1000],
    ['energy', 1, 'kWh', 'J', 3_600_000],
    ['energy', 27.5, 'GWh', 'MWh', 27_500],
  ])('%s: %d %s to %s', (id, value, from, to, expected) => {
    expect(convert(quantity(id), value, from, to)).toBeCloseTo(expected, 3)
  })

  test('the written steps lead from every unit to every other unit', () => {
    for (const q of QUANTITIES) {
      for (const from of q.units) {
        for (const to of q.units) {
          const steps = conversionSteps(q, 7, from.symbol, to.symbol)
          if (from === to) expect(steps).toEqual([])
          else expect(steps.at(-1)?.symbol).toBe(to.symbol)
          let value = 7
          for (const step of steps) {
            const [sign, ...factor] = step.operation.split(' ')
            const by = Number(
              factor
                .join('')
                .replaceAll(',', '')
                .replace(/^10(?=[⁰¹²³⁴⁵⁶⁷⁸⁹])/, '1×10')
                .replace(/×10([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/, (_, power: string) => `e${[...power].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join('')}`),
            )
            value = sign === '×' ? value * by : value / by
            expect(value / step.value).toBeCloseTo(1, 3)
          }
        }
      }
    }
  })

  test('bits become bytes by dividing by 8', () => {
    expect(conversionSteps(quantity('speed'), 400, 'Gb/s', 'GB/s').map((s) => [s.rule, s.operation])).toEqual([
      ['1 Gb/s = 10⁹ b/s', '× 10⁹'],
      ['8 b/s = 1 B/s', '÷ 8'],
      ['1 GB/s = 10⁹ B/s', '÷ 10⁹'],
    ])
  })

  test('every example uses units that exist', () => {
    for (const q of QUANTITIES) expect(convert(q, q.example.value, q.example.from, q.example.to)).toBeGreaterThan(0)
  })
})

describe('formatting', () => {
  test('numbers', () => {
    expect([0, 50, 27_500_000, 0.1, 1e9, 4e11, 1.5e-7].map(formatNumber)).toEqual([
      '0',
      '50',
      '27,500,000',
      '0.1',
      '10⁹',
      '4 × 10¹¹',
      '1.5 × 10⁻⁷',
    ])
  })

  test('durations', () => {
    expect([5e-10, 6e-7, 1e-4, 20, 1e6, 54 * 86_400e9].map(formatDuration)).toEqual([
      '0.5 ns',
      '600 ns',
      '100 µs',
      '20 s',
      '12 days',
      '150 million years',
    ])
  })
})
