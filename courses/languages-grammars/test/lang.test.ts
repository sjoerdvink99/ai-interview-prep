import { describe, expect, test } from 'bun:test'
import { compile, evaluate, execute, freeVars, optimize, parse, show, typeOf } from '../src/lib/lang'

const PROGRAMS: [source: string, value: number | boolean][] = [
  ['1 + 2 * 3', 7],
  ['(1 + 2) * 3', 9],
  ['10 - 3 - 2', 5],
  ['1 + 1 == 2 && 3 < 4', true],
  ['let x = 2 in let y = x * 3 in y + x', 8],
  ['let x = 1 in (let x = 5 in x) + x', 6],
  ['if 2 < 1 then 10 else 20', 20],
  ['let big = 5 in if big < 3 then big else big * big', 25],
]

const ALL_PASSES = { fold: true, branch: true, propagate: true }

describe.each(PROGRAMS)('%s', (source, value) => {
  const program = parse(source)

  test('evaluates, compiles and optimizes to the same value', () => {
    expect(evaluate(program).value).toBe(value)
    expect(execute(compile(program)).at(-1)?.stack).toEqual([value])
    expect(show(optimize(program, ALL_PASSES))).toBe(String(value))
  })

  test('has the type of its value and no free variables', () => {
    expect(typeOf(program).type).toBe(typeof value === 'number' ? 'Int' : 'Bool')
    expect(freeVars(program)).toEqual([])
  })

  test('means the same after printing and parsing again', () => {
    expect(evaluate(parse(show(program))).value).toBe(value)
  })
})

test('ill-typed programs have no type', () => {
  expect(typeOf(parse('1 + true')).type).toBeUndefined()
  expect(typeOf(parse('if 1 then 2 else 3')).type).toBeUndefined()
})

test('unbound variables are free and stop the machine', () => {
  const program = parse('let x = y in x + z')
  expect(freeVars(program)).toEqual(['y', 'z'])
  expect(execute(compile(program)).at(-1)?.error).toBe('y is unbound')
})

test.each(['1 +', '(1', 'let = 2 in 3', '1 2', '3 $ 4'])('%s is a syntax error', (source) => {
  expect(() => parse(source)).toThrow()
})
