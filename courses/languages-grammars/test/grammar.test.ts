import { describe, expect, test } from 'bun:test'
import { parseEbnf, toBnf } from '../src/lib/ebnf'
import {
  cyk,
  earley,
  firstFollow,
  generate,
  ll1Table,
  llTrace,
  lrTrace,
  parseAll,
  parseGrammar,
  slr,
  tokenize,
  treeSize,
  type Tree,
} from '../src/lib/grammar'

const LL = parseGrammar(`E -> T E'
E' -> + T E' | ε
T -> F T'
T' -> * F T' | ε
F -> ( E ) | id`)

const LR = parseGrammar(`E -> E + T | T
T -> T * F | F
F -> ( E ) | id`)

const AMBIGUOUS = parseGrammar('E -> E + E | E * E | id')

const sorted = (sets: Record<string, string[]>) => Object.fromEntries(Object.entries(sets).map(([name, set]) => [name, set.toSorted()]))
const leaves = (tree: Tree): string[] => (tree.children ? tree.children.flatMap(leaves) : tree.kind === 'eps' ? [] : [tree.label])

test('reads productions, alternatives and empty right sides', () => {
  expect(LL.start).toBe('E')
  expect(LL.nonterminals).toEqual(['E', "E'", 'T', "T'", 'F'])
  expect(LL.productions.find((production) => production.rhs.length === 0)?.lhs).toBe("E'")
  expect(tokenize(LL, 'id+id * id')).toEqual(['id', '+', 'id', '*', 'id'])
})

test('FIRST and FOLLOW match the textbook sets', () => {
  const { nullable, first, follow } = firstFollow(LL)
  expect(nullable.toSorted()).toEqual(["E'", "T'"])
  expect(sorted(first)).toEqual({ E: ['(', 'id'], "E'": ['+'], T: ['(', 'id'], "T'": ['*'], F: ['(', 'id'] })
  expect(sorted(follow)).toEqual({
    E: ['$', ')'],
    "E'": ['$', ')'],
    T: ['$', ')', '+'],
    "T'": ['$', ')', '+'],
    F: ['$', ')', '*', '+'],
  })
})

test('an LL(1) grammar has one production per table cell and a left-recursive one does not', () => {
  const largestCell = (table: ReturnType<typeof ll1Table>) =>
    Math.max(...Object.values(table).flatMap((row) => Object.values(row).map((cell) => cell.length)))
  expect(largestCell(ll1Table(LL))).toBe(1)
  expect(largestCell(ll1Table(LR))).toBeGreaterThan(1)
})

describe('parsers', () => {
  const cases: [input: string, valid: boolean][] = [
    ['id', true],
    ['id + id * id', true],
    ['( id + id ) * id', true],
    ['id +', false],
    ['( id', false],
    ['id id', false],
  ]

  test.each(cases)('LL, LR and Earley agree on %s', (input, valid) => {
    const tokens = tokenize(LR, input)
    const { steps, tree } = lrTrace(LR, tokens)
    expect(llTrace(LL, tokens).at(-1)?.status).toBe(valid ? 'accept' : 'error')
    expect(steps.at(-1)?.status).toBe(valid ? 'accept' : 'error')
    expect(earley(LR, tokens).complete).toBe(valid)
    if (valid) expect(leaves(tree!)).toEqual(tokens)
  })

  test('the SLR table has 12 states and no conflicts', () => {
    const { states, action } = slr(LR)
    expect(states).toHaveLength(12)
    expect(Object.values(action).every((row) => Object.values(row).every((cell) => cell.length === 1))).toBe(true)
  })

  test('Earley lists the tokens that can come next', () => {
    expect(earley(LR, ['id']).allowed.toSorted()).toEqual(['*', '+'])
    expect(earley(LR, ['+']).alive).toBe(false)
  })

  test('an ambiguous grammar gives more than one tree', () => {
    expect(parseAll(AMBIGUOUS, tokenize(AMBIGUOUS, 'id + id * id'))).toHaveLength(2)
    expect(parseAll(LR, tokenize(LR, 'id + id * id'))).toHaveLength(1)
  })

  test('CYK accepts exactly the strings a grammar in normal form generates', () => {
    const grammar = parseGrammar(`S -> A T | A B
T -> S B
A -> a
B -> b`)
    expect(cyk(grammar, [...'aabb']).accepts).toBe(true)
    expect(cyk(grammar, [...'aab']).accepts).toBe(false)
    expect(cyk(grammar, []).accepts).toBe(false)
  })
})

test('parseAll finds derivations through mutually recursive unit rules', () => {
  const grammar = parseGrammar('S -> A S S | b A\nA -> b | S')
  expect(parseAll(grammar, [...'bbb'], 1)).toHaveLength(1)
  expect(earley(grammar, [...'bbb']).complete).toBe(true)
})

test('an empty grammar generates and parses nothing', () => {
  const empty = parseGrammar('')
  expect(generate(empty)).toEqual([])
  expect(parseAll(empty, ['S'])).toEqual([])
})

test('the SLR start symbol does not clash with a primed nonterminal', () => {
  const { steps } = lrTrace(LL, tokenize(LL, 'id + id * id'))
  expect(steps.at(-1)?.status).toBe('accept')
  expect(slr(LL).prods[0]).toEqual({ lhs: "E''", rhs: ['E'] })
})

test('a dollar sign in the input is not the end marker', () => {
  expect(llTrace(LL, ['id', '$', 'id']).at(-1)?.status).toBe('error')
  expect(lrTrace(LR, ['id', '$', 'id']).steps.at(-1)?.status).toBe('error')
})

test('generate does not skip a short string that needs many steps', () => {
  expect(generate(parseGrammar('S -> S S | b | A\nA -> A a | ε'), 7, 16)).toContain('a b a')
})

test('generate lists the shortest strings first, then alphabetically', () => {
  const grammar = parseGrammar('S -> A | b S | S a a\nA -> S A | ε | a')
  expect(generate(grammar, 3, 8)).toEqual(['', 'a', 'b', 'a a', 'a b', 'b a', 'b b', 'a a a'])
})

test('parseAll counts trees through nonterminals that derive themselves', () => {
  const cyclic = parseGrammar('S -> A | a\nA -> S')
  expect(parseAll(cyclic, ['a'], 6)).toHaveLength(6)
})

test('parsing stays fast when every nonterminal can become every other', () => {
  const names = [...'SABCDEFGHIJKLMNOP']
  const clique = names.map((a) => `${a} -> ${names.filter((b) => b !== a).join(' | ')}`).join('\n')
  expect(parseAll(parseGrammar(clique), ['a'], 1)).toEqual([])
  expect(parseAll(parseGrammar(`${clique} | a`), ['a'], 1)).toHaveLength(1)
})

test('the size of a tree with shared parts is counted without walking every copy', () => {
  const levels = Array.from({ length: 40 }, (_, i) => `N${i} -> N${i + 1} N${i + 1}`)
  const [tree] = parseAll(parseGrammar([...levels, 'N40 -> ε'].join('\n')), [], 1)
  expect(treeSize(tree)).toBe(2 ** 40 - 1 + 2 ** 41)
})

test('the LL and LR traces finish on long inputs', () => {
  const tokens = Array.from({ length: 401 }, (_, i) => (i % 2 ? '+' : 'id'))
  expect(llTrace(LL, tokens).at(-1)?.status).toBe('accept')
  expect(lrTrace(LR, tokens).steps.at(-1)?.status).toBe('accept')
})

test('every generated string can be parsed again', () => {
  const strings = generate(LR, 5, 20)
  expect(strings.length).toBeGreaterThan(5)
  for (const string of strings) expect(earley(LR, string.split(' ')).complete, string).toBe(true)
})

describe('EBNF', () => {
  test('repetition and options become helper rules', () => {
    const rules = toBnf(parseEbnf('list = item { "," item } ; item = [ "-" ] digit ;'))
    expect(rules.map((rule) => rule.lhs)).toEqual(['list', 'list_1', 'item', 'item_1'])
    expect(rules.filter((rule) => rule.helper).every((rule) => rule.alts.some((alternative) => alternative.length === 0))).toBe(true)
  })

  test('an unclosed group is rejected', () => {
    expect(() => parseEbnf('a = ( "x"')).toThrow('expected )')
  })
})
