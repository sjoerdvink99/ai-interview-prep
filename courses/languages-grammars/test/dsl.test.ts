import { describe, expect, test } from 'bun:test'
import { scan } from '../src/lib/lexer'
import { parsePeg, runPeg } from '../src/lib/peg'
import { prattEval, prattParse, prattShow, type OpSpec } from '../src/lib/pratt'
import { parseQuery, runQuery } from '../src/lib/query'
import { parseTurtle, runTurtle } from '../src/lib/turtle'

describe('lexer', () => {
  const rules = [
    { name: 'if', pattern: 'if' },
    { name: 'id', pattern: '[a-z]+' },
    { name: 'space', pattern: ' +', skip: true },
  ]
  const types = (source: string, mode?: 'longest' | 'first') => scan(source, rules, mode).tokens.map(({ type, text }) => `${type}:${text}`)

  test('the longest match wins and ties go to the first rule', () => {
    expect(types('if iffy')).toEqual(['if:if', 'id:iffy'])
    expect(types('iffy', 'first')).toEqual(['if:if', 'id:fy'])
  })

  test('reports the first character it cannot read', () => {
    expect(scan('ab 9', rules).error).toEqual({ at: 3, char: '9' })
  })
})

describe('Pratt parser', () => {
  const operators: Record<string, OpSpec> = {
    '+': { bp: 1, assoc: 'left' },
    '-': { bp: 1, assoc: 'left' },
    '*': { bp: 2, assoc: 'left' },
    '^': { bp: 3, assoc: 'right' },
  }

  test.each([
    ['1 + 2 * 3', '(1 + (2 * 3))', 7],
    ['8 - 3 - 2', '((8 - 3) - 2)', 3],
    ['2 ^ 3 ^ 2', '(2 ^ (3 ^ 2))', 512],
    ['(1 + 2) * 3', '((1 + 2) * 3)', 9],
  ])('%s groups as %s', (source, grouped, value) => {
    const { root } = prattParse(source, operators)
    expect(prattShow(root)).toBe(grouped)
    expect(prattEval(root)).toBe(value)
  })

  test.each(['1 +', '(1', '1 2', '1 % 2'])('%s is rejected', (source) => {
    expect(() => prattParse(source, operators)).toThrow()
  })
})

describe('PEG', () => {
  test('ordered choice commits to the first match', () => {
    expect(runPeg(parsePeg('S <- "a" / "ab"'), 'S', 'ab').accepted).toBe(false)
    expect(runPeg(parsePeg('S <- "ab" / "a"'), 'S', 'ab').accepted).toBe(true)
  })

  test('repetition and lookahead', () => {
    const rules = parsePeg('S <- (!"b" "a")* "b"')
    expect(runPeg(rules, 'S', 'aaab').accepted).toBe(true)
    expect(runPeg(rules, 'S', 'aaa').accepted).toBe(false)
  })
})

describe('query language', () => {
  const rows = [
    { name: 'Ada', year: 1843 },
    { name: 'Grace', year: 1952 },
    { name: 'Alan', year: 1936 },
  ]
  const names = (source: string) => runQuery(parseQuery(source, ['name', 'year']), rows).map((row) => row.name)

  test('filters, sorts and limits', () => {
    expect(names('where year > 1900 sort year')).toEqual(['Alan', 'Grace'])
    expect(names('where name = "Ada" or name contains "gr" sort year desc')).toEqual(['Grace', 'Ada'])
    expect(names('sort year limit 1')).toEqual(['Ada'])
  })

  test('explains which fields exist', () => {
    expect(() => names('where age > 3')).toThrow("unknown field 'age'; try name, year")
  })
})

describe('turtle language', () => {
  test('a repeated side and turn closes a square', () => {
    const { segs, end } = runTurtle(parseTurtle('repeat 4 [ fd 10 rt 90 ]'))
    expect(segs).toHaveLength(4)
    expect(end.x).toBeCloseTo(0)
    expect(end.y).toBeCloseTo(0)
  })

  test('defined words can be called and unknown words are rejected', () => {
    expect(runTurtle(parseTurtle('define side [ fd 5 ] side side')).segs).toHaveLength(2)
    expect(() => parseTurtle('jump 3')).toThrow("unknown command 'jump'")
  })
})
