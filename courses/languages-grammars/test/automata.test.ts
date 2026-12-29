import { describe, expect, test } from 'bun:test'
import { accepts, alphabet, closure, parseRegex, subset, thompson, type Automaton } from '../src/lib/automata'
import { pdaRun, type Pda } from '../src/lib/pda'
import { runTm, type TuringMachine } from '../src/lib/turing'

const words = (letters: string, max: number): string[] =>
  max === 0 ? [''] : ['', ...words(letters, max - 1).flatMap((word) => [...letters].map((letter) => letter + word))]

const endsInAb: Automaton = {
  states: ['0', '1', '2'],
  start: '0',
  accept: ['2'],
  edges: [
    { from: '0', to: '0', label: 'a' },
    { from: '0', to: '0', label: 'b' },
    { from: '0', to: '1', label: 'a' },
    { from: '1', to: '2', label: 'b' },
  ],
}

describe('finite automata', () => {
  test('closure follows chains of empty moves', () => {
    const chain: Automaton = {
      states: ['0', '1', '2'],
      start: '0',
      accept: ['2'],
      edges: [
        { from: '0', to: '1', label: 'ε' },
        { from: '1', to: '2', label: 'ε' },
      ],
    }
    expect([...closure(chain, ['0'])]).toEqual(['0', '1', '2'])
    expect(accepts(chain, '')).toBe(true)
    expect(alphabet(chain)).toEqual([])
  })

  test('the subset construction keeps the language and removes choice', () => {
    const { dfa } = subset(endsInAb)
    for (const word of words('ab', 5)) expect(accepts(dfa, word), word).toBe(accepts(endsInAb, word))
    const moves = dfa.edges.map((edge) => `${edge.from} ${edge.label}`)
    expect(new Set(moves).size).toBe(moves.length)
  })
})

describe('regular expressions', () => {
  test.each(['(a|b)*ab', 'a+b?', '(ab)*', 'a|', '(a?b)+a', 'ε|bb'])('%s compiles to machines that match the built-in engine', (source) => {
    const nfa = thompson(parseRegex(source))
    const { dfa } = subset(nfa)
    const native = new RegExp(`^(?:${source.replaceAll('ε', '')})$`)
    for (const word of words('ab', 5)) {
      expect(accepts(nfa, word), word).toBe(native.test(word))
      expect(accepts(dfa, word), word).toBe(native.test(word))
    }
  })

  test.each(['(a', 'a)', '*a', 'a|*'])('%s is rejected', (source) => {
    expect(() => parseRegex(source)).toThrow()
  })
})

test('a pushdown automaton accepts equal runs of a and b', () => {
  const machine: Pda = {
    states: ['p', 'q', 'r', 'f'],
    start: 'p',
    accept: ['f'],
    pos: {},
    rules: [
      { from: 'p', read: 'ε', pop: 'ε', push: '$', to: 'q' },
      { from: 'q', read: 'a', pop: 'ε', push: 'A', to: 'q' },
      { from: 'q', read: 'ε', pop: 'ε', push: 'ε', to: 'r' },
      { from: 'r', read: 'b', pop: 'A', push: 'ε', to: 'r' },
      { from: 'r', read: 'ε', pop: '$', push: 'ε', to: 'f' },
    ],
  }
  expect(pdaRun(machine, 'a'.repeat(1000) + 'b'.repeat(1000)).accepted).toBe(true)
  expect(pdaRun(machine, 'ab').path.at(-1)).toMatchObject({ state: 'f', pos: 2, stack: [] })
  expect(pdaRun(machine, 'a'.repeat(30) + 'b'.repeat(30)).accepted).toBe(true)
  for (const word of words('ab', 6)) {
    const half = word.length / 2
    expect(pdaRun(machine, word).accepted, word).toBe(
      word === 'a'.repeat(Math.floor(half)) + 'b'.repeat(Math.ceil(half)) && word.length % 2 === 0,
    )
  }
})

describe('Turing machines', () => {
  const flip: TuringMachine = {
    start: 's',
    accept: 'done',
    rules: { 's,0': ['1', 'R', 's'], 's,1': ['0', 'R', 's'], 's,_': ['_', 'L', 'done'] },
  }

  test('rewrites the tape and accepts', () => {
    const { configs, outcome } = runTm(flip, '0110')
    const { tape } = configs[configs.length - 1]
    expect(outcome).toBe('accept')
    expect([0, 1, 2, 3].map((cell) => tape[cell]).join('')).toBe('1001')
  })

  test('rejects without a rule and reports a machine that keeps running', () => {
    expect(runTm(flip, '2').outcome).toBe('reject')
    expect(runTm({ start: 's', accept: 'done', rules: { 's,_': ['_', 'R', 's'] } }, '', 50).outcome).toBe('running')
  })
})
