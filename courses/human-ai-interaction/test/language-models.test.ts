import { expect, test } from 'bun:test'
import { CASES, fits, LETTERS, passRate, PROMPTS } from '../src/lib/prompts'
import { parseSpec, rows, START, suggest, toText } from '../src/lib/spec'

const all = CASES.map((_, i) => i)

test('one easy case makes every prompt look good', () => {
  expect(PROMPTS.map((_, i) => passRate(i, [0]))).toEqual([1, 1, 1, 1])
  expect(PROMPTS.map((_, i) => Math.round(passRate(i, all) * 6))).toEqual([1, 3, 4, 6])
})

test('each detail halves the letters that fit', () => {
  const letters = Array.from({ length: LETTERS }, (_, i) => i)
  const left = (said: boolean[]) => letters.filter((letter) => fits(letter, said)).length
  expect(left([])).toBe(64)
  expect(left([true, false, true])).toBe(16)
  expect(left(Array(6).fill(true))).toBe(1)
})

test('a chart description survives the trip through text', () => {
  expect(parseSpec(toText(START))).toEqual(START)
})

test('a wrong description gets a message and not a chart', () => {
  expect(parseSpec('{')).toBeString()
  expect(parseSpec('null')).toBeString()
  expect(parseSpec('{"mark":"pie"}')).toContain('mark')
  expect(parseSpec(toText({ ...START, from: 90 }))).toContain('from')
})

test('accepting every suggestion ends', () => {
  let spec = { ...START, order: 'value' as const } as typeof START
  let count = 0
  for (let next = suggest(spec); next; next = suggest(spec)) {
    spec = { ...spec, ...next.change }
    count++
  }
  expect(count).toBe(3)
  expect(spec).toEqual({ mark: 'bar', order: 'month', from: 0, highlight: 'highest' })
  expect(
    rows(spec)
      .filter(({ marked }) => marked)
      .map(({ month }) => month),
  ).toEqual(['May'])
})
