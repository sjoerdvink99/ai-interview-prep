import { expect, test } from 'bun:test'
import { current, phasePower, wireLoss } from '../src/lib/electricity'

test('current is power divided by voltage', () => {
  expect(current(2000, 230)).toBeCloseTo(8.7, 1)
})

test('fifteen times the voltage loses about 220 times less', () => {
  expect(wireLoss(120_000, 54, 0.01) / wireLoss(120_000, 800, 0.01)).toBeCloseTo((800 / 54) ** 2, 6)
})

test('one phase pulses and three phases deliver steady power', () => {
  const turns = Array.from({ length: 50 }, (_, i) => i / 50)
  expect(Math.min(...turns.map((turn) => phasePower(turn, 1)))).toBeCloseTo(0)
  for (const turn of turns) expect(phasePower(turn, 3)).toBeCloseTo(1.5)
})
