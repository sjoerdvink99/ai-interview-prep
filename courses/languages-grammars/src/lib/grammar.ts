export const EPS = 'ε'
export const END = '$'

export interface Production {
  lhs: string
  rhs: string[]
}

export interface Grammar {
  start: string
  nonterminals: string[]
  terminals: string[]
  productions: Production[]
}

export interface Tree {
  label: string
  kind?: 'nt' | 't' | 'eps' | 'node'
  tone?: 'ok' | 'bad' | 'active' | 'dim'
  children?: Tree[]
}

export function parseGrammar(src: string): Grammar {
  const productions: Production[] = []
  for (const line of src.split('\n')) {
    const m = line.match(/^\s*(\S+)\s*(?:->|→|::=)\s*(.*)$/)
    if (!m) continue
    for (const alt of m[2].split('|')) {
      const rhs = alt
        .trim()
        .split(/\s+/)
        .filter((s) => s && s !== EPS)
      productions.push({ lhs: m[1], rhs })
    }
  }
  const nonterminals = [...new Set(productions.map((p) => p.lhs))]
  const nt = new Set(nonterminals)
  const terminals = [...new Set(productions.flatMap((p) => p.rhs.filter((s) => !nt.has(s))))]
  return { start: nonterminals[0] ?? 'S', nonterminals, terminals, productions }
}

export const isNT = (g: Grammar, s: string) => g.nonterminals.includes(s)
export const prodsOf = (g: Grammar, a: string) => g.productions.filter((p) => p.lhs === a)
export const showRhs = (rhs: string[]) => (rhs.length ? rhs.join(' ') : EPS)
export const showProd = (p: Production) => `${p.lhs} → ${showRhs(p.rhs)}`

export function tokenize(g: Grammar, input: string) {
  const terms = [...g.terminals].sort((a, b) => b.length - a.length)
  const out: string[] = []
  let i = 0
  while (i < input.length) {
    if (/\s/.test(input[i])) {
      i++
      continue
    }
    const t = terms.find((t) => input.startsWith(t, i)) ?? input[i]
    out.push(t)
    i += t.length
  }
  return out
}

const NO_TREES: Tree[] = []
const NO_CHILDREN: Tree[][] = []

export function parseAll(g: Grammar, tokens: string[], limit = 12): Tree[] {
  const n = tokens.length
  const at = (i: number, j: number) => i * (n + 1) + j
  const found = new Map(g.nonterminals.map((a) => [a, [] as Tree[][]]))
  const rules = g.productions.map((p) => ({
    ...p,
    parts: p.rhs.map((s) => found.get(s)),
    rest: [...p.rhs, ''].map(() => [] as Tree[][][]),
  }))
  const leaves = tokens.map((t): Tree[] => [{ label: t, kind: 't' }])
  const combine = (rule: (typeof rules)[number], dot: number, i: number, j: number) => {
    const part = rule.parts[dot]
    const rest = rule.rest[dot + 1]
    const lists: Tree[][] = []
    const hi = part ? j : Math.min(j, i + 1)
    for (let k = part ? i : i + 1; k <= hi && lists.length < limit; k++) {
      const tails = rest[at(k, j)]
      if (!tails) continue
      const heads = part ? part[at(i, k)] : tokens[i] === rule.rhs[dot] ? leaves[i] : undefined
      if (!heads) continue
      for (const t of tails) for (const h of heads) if (lists.length < limit) lists.push([h, ...t])
    }
    return lists.length ? lists : NO_CHILDREN
  }
  const fill = (i: number, j: number) => {
    const cell = at(i, j)
    for (const rule of rules) if (i === j) rule.rest[rule.rhs.length][cell] = [[]]
    for (let changed = true; changed;) {
      changed = false
      for (const a of g.nonterminals) {
        const known = found.get(a)![cell] ?? NO_TREES
        const trees: Tree[] = []
        for (const rule of rules) {
          if (rule.lhs !== a) continue
          for (let dot = rule.rhs.length - 1; dot >= 0; dot--) {
            const lists = combine(rule, dot, i, j)
            if (lists.length) rule.rest[dot][cell] = lists
          }
          for (const kids of rule.rest[0][cell] ?? NO_CHILDREN)
            if (trees.length < limit) trees.push({ label: a, kind: 'nt', children: kids.length ? kids : [{ label: EPS, kind: 'eps' }] })
        }
        if (known.length >= limit || trees.length === known.length) continue
        found.get(a)![cell] = trees
        changed = true
      }
    }
  }
  for (let length = 0; length <= n; length++) for (let i = 0; i + length <= n; i++) fill(i, i + length)
  return found.get(g.start)?.[at(0, n)] ?? []
}

export function treeSize(tree: Tree) {
  const sizes = new Map<Tree, number>()
  const size = (t: Tree): number => {
    const known = sizes.get(t)
    if (known) return known
    const total = (t.children ?? []).reduce((sum, child) => sum + size(child), 1)
    sizes.set(t, total)
    return total
  }
  return size(tree)
}

export function generate(g: Grammar, maxLen = 6, count = 24) {
  const rank = new Map(g.terminals.toSorted((a, b) => a.localeCompare(b)).map((t, i) => [t, i]))
  const compare = (a: string[], b: string[]) => {
    const i = a.findIndex((t, k) => t !== b[k])
    return i < 0 ? 0 : rank.get(a[i])! - rank.get(b[i])!
  }
  const smallest = (words: string[][]) => [...new Map(words.map((w) => [w.join(' '), w])).values()].sort(compare).slice(0, count)
  const words = new Map(g.nonterminals.map((a) => [a, [] as string[][][]]))
  const ofLength = (rhs: string[], length: number) => {
    let suffixes: string[][][] = [[[]]]
    for (const s of rhs.toReversed()) {
      const heads = words.get(s) ?? [[], [[s]]]
      suffixes = Array.from({ length: length + 1 }, (_, total) =>
        smallest(
          Array.from({ length: total + 1 }, (_, k) =>
            (heads[k] ?? []).flatMap((h) => (suffixes[total - k] ?? []).map((t) => [...h, ...t])).slice(0, count),
          ).flat(),
        ),
      )
    }
    return suffixes[length] ?? []
  }
  for (let length = 0; length <= maxLen; length++) {
    for (let changed = true; changed;) {
      changed = false
      for (const a of g.nonterminals) {
        const known = words.get(a)!
        const next = smallest(prodsOf(g, a).flatMap((p) => ofLength(p.rhs, length)))
        const same = known[length]?.length === next.length && next.every((w, i) => compare(w, known[length][i]) === 0)
        known[length] = next
        if (!same) changed = true
      }
    }
  }
  return (words.get(g.start) ?? [])
    .flat()
    .slice(0, count)
    .map((w) => w.join(' '))
}

export type Sets = Record<string, string[]>

export interface FirstFollow {
  nullable: string[]
  first: Sets
  follow: Sets
  rounds: { phase: 'FIRST' | 'FOLLOW'; first: Sets; follow: Sets; nullable: string[] }[]
}

const copy = (s: Record<string, Set<string>>): Sets => Object.fromEntries(Object.entries(s).map(([k, v]) => [k, [...v]]))

export function firstOfSeq(g: Grammar, seq: string[], first: Sets, nullable: string[]) {
  const out = new Set<string>()
  for (const s of seq) {
    if (!isNT(g, s)) {
      out.add(s)
      return { set: out, nullable: false }
    }
    first[s].forEach((x) => out.add(x))
    if (!nullable.includes(s)) return { set: out, nullable: false }
  }
  return { set: out, nullable: true }
}

export function firstFollow(g: Grammar): FirstFollow {
  const first = Object.fromEntries(g.nonterminals.map((a) => [a, new Set<string>()]))
  const follow = Object.fromEntries(g.nonterminals.map((a) => [a, new Set<string>()]))
  const nullable = new Set<string>()
  follow[g.start].add(END)
  const rounds: FirstFollow['rounds'] = []
  const snap = (phase: 'FIRST' | 'FOLLOW') => rounds.push({ phase, first: copy(first), follow: copy(follow), nullable: [...nullable] })
  snap('FIRST')
  for (let changed = true; changed;) {
    changed = false
    for (const p of g.productions) {
      const r = firstOfSeq(g, p.rhs, copy(first), [...nullable])
      for (const x of r.set) {
        if (first[p.lhs].has(x)) continue
        first[p.lhs].add(x)
        changed = true
      }
      if (r.nullable && !nullable.has(p.lhs)) {
        nullable.add(p.lhs)
        changed = true
      }
    }
    if (changed) snap('FIRST')
  }
  const F = copy(first)
  const N = [...nullable]
  snap('FOLLOW')
  for (let changed = true; changed;) {
    changed = false
    for (const p of g.productions) {
      p.rhs.forEach((s, i) => {
        if (!isNT(g, s)) return
        const r = firstOfSeq(g, p.rhs.slice(i + 1), F, N)
        const add = [...r.set, ...(r.nullable ? follow[p.lhs] : [])]
        for (const x of add) {
          if (follow[s].has(x)) continue
          follow[s].add(x)
          changed = true
        }
      })
    }
    if (changed) snap('FOLLOW')
  }
  return { nullable: N, first: F, follow: copy(follow), rounds }
}

export function ll1Table(g: Grammar, ff = firstFollow(g)) {
  const table: Record<string, Record<string, Production[]>> = Object.fromEntries(g.nonterminals.map((a) => [a, {}]))
  for (const p of g.productions) {
    const r = firstOfSeq(g, p.rhs, ff.first, ff.nullable)
    const look = [...r.set, ...(r.nullable ? ff.follow[p.lhs] : [])]
    for (const t of look) (table[p.lhs][t] ??= []).push(p)
  }
  return table
}

export interface LLStep {
  stack: string[]
  pos: number
  action: string
  cell?: [string, string]
  status?: 'accept' | 'error'
}

export const withEnd = (tokens: string[]) => [...tokens.map((t) => (t === END ? `'${END}'` : t)), END]

export function llTrace(g: Grammar, tokens: string[]): LLStep[] {
  const table = ll1Table(g)
  const input = withEnd(tokens)
  const stack = [END, g.start]
  const steps: LLStep[] = []
  let pos = 0
  for (let guard = 0; guard < 400 + 10 * tokens.length; guard++) {
    const top = stack[stack.length - 1]
    const a = input[pos]
    const base = { stack: [...stack], pos }
    if (top === END && a === END) return [...steps, { ...base, action: 'accept', status: 'accept' }]
    if (!isNT(g, top)) {
      if (top !== a) return [...steps, { ...base, action: `error: expected ${top}, saw ${a}`, status: 'error' }]
      steps.push({ ...base, action: `match ${a}` })
      stack.pop()
      pos++
      continue
    }
    const p = table[top][a]?.[0]
    if (!p) return [...steps, { ...base, action: `error: M[${top}, ${a}] is empty`, cell: [top, a], status: 'error' }]
    steps.push({ ...base, action: `predict ${showProd(p)}`, cell: [top, a] })
    stack.pop()
    stack.push(...[...p.rhs].reverse())
  }
  return steps
}

export interface Item {
  prod: number
  dot: number
}

export function slr(g: Grammar) {
  let start = `${g.start}'`
  while (isNT(g, start) || g.terminals.includes(start)) start += "'"
  const prods: Production[] = [{ lhs: start, rhs: [g.start] }, ...g.productions]
  const gg: Grammar = { ...g, start, nonterminals: [start, ...g.nonterminals], productions: prods }
  const key = (items: Item[]) =>
    items
      .map((i) => `${i.prod}.${i.dot}`)
      .sort()
      .join(',')
  const closure = (kernel: Item[]) => {
    const out = [...kernel]
    for (let k = 0; k < out.length; k++) {
      const s = prods[out[k].prod].rhs[out[k].dot]
      if (!s || !isNT(gg, s)) continue
      prods.forEach((p, i) => {
        if (p.lhs === s && !out.some((it) => it.prod === i && it.dot === 0)) out.push({ prod: i, dot: 0 })
      })
    }
    return out
  }
  const states: Item[][] = [closure([{ prod: 0, dot: 0 }])]
  const goto: Record<number, Record<string, number>> = {}
  for (let i = 0; i < states.length; i++) {
    const symbols = [...new Set(states[i].map((it) => prods[it.prod].rhs[it.dot]).filter(Boolean))]
    for (const x of symbols) {
      const next = closure(states[i].filter((it) => prods[it.prod].rhs[it.dot] === x).map((it) => ({ prod: it.prod, dot: it.dot + 1 })))
      let j = states.findIndex((s) => key(s) === key(next))
      if (j < 0) j = states.push(next) - 1
      ;(goto[i] ??= {})[x] = j
    }
  }
  const { follow } = firstFollow(g)
  const action: Record<number, Record<string, string[]>> = {}
  states.forEach((items, i) => {
    const row = (action[i] = {} as Record<string, string[]>)
    const put = (t: string, a: string) => (row[t] ??= []).includes(a) || row[t].push(a)
    for (const it of items) {
      const p = prods[it.prod]
      const s = p.rhs[it.dot]
      if (s && !isNT(gg, s)) put(s, `s${goto[i][s]}`)
      if (!s && it.prod === 0) put(END, 'acc')
      if (!s && it.prod > 0) for (const t of follow[p.lhs]) put(t, `r${it.prod}`)
    }
  })
  return { prods, states, goto, action, nonterminals: g.nonterminals, terminals: [...g.terminals, END] }
}

export const showItem = (prods: Production[], it: Item) => {
  const p = prods[it.prod]
  const rhs = [...p.rhs]
  rhs.splice(it.dot, 0, '·')
  return `${p.lhs} → ${rhs.join(' ')}`
}

export interface LRStep {
  states: number[]
  symbols: string[]
  pos: number
  action: string
  status?: 'accept' | 'error'
}

export function lrTrace(g: Grammar, tokens: string[]) {
  const t = slr(g)
  const input = withEnd(tokens)
  const states = [0]
  const symbols: string[] = []
  const trees: Tree[] = []
  const steps: LRStep[] = []
  let pos = 0
  for (let guard = 0; guard < 400 + 10 * tokens.length; guard++) {
    const s = states[states.length - 1]
    const a = input[pos]
    const act = t.action[s][a]?.[0]
    const base = { states: [...states], symbols: [...symbols], pos }
    if (!act)
      return {
        table: t,
        steps: [...steps, { ...base, action: `error: no action for state ${s} on ${a}`, status: 'error' as const }],
        tree: undefined,
      }
    if (act === 'acc') return { table: t, steps: [...steps, { ...base, action: 'accept', status: 'accept' as const }], tree: trees[0] }
    if (act[0] === 's') {
      steps.push({ ...base, action: `shift ${a}, go to ${act.slice(1)}` })
      states.push(Number(act.slice(1)))
      symbols.push(a)
      trees.push({ label: a, kind: 't' })
      pos++
      continue
    }
    const p = t.prods[Number(act.slice(1))]
    steps.push({ ...base, action: `reduce ${showProd(p)}` })
    const n = p.rhs.length
    states.splice(states.length - n, n)
    symbols.splice(symbols.length - n, n)
    const kids = trees.splice(trees.length - n, n)
    trees.push({ label: p.lhs, kind: 'nt', children: kids.length ? kids : [{ label: EPS, kind: 'eps' }] })
    symbols.push(p.lhs)
    states.push(t.goto[states[states.length - 1]][p.lhs])
  }
  return { table: t, steps, tree: undefined }
}

export interface CykCell {
  set: string[]
  why: Record<string, string>
}

export function cyk(g: Grammar, tokens: string[]) {
  const n = tokens.length
  const T: CykCell[][] = Array.from({ length: n }, () => Array.from({ length: n }, () => ({ set: [], why: {} })))
  const order: [number, number][] = []
  for (let len = 1; len <= n; len++) {
    for (let i = 0; i + len <= n; i++) {
      const j = i + len - 1
      const cell = T[i][j]
      for (const p of g.productions) {
        if (len === 1 && p.rhs.length === 1 && p.rhs[0] === tokens[i] && !cell.set.includes(p.lhs)) {
          cell.set.push(p.lhs)
          cell.why[p.lhs] = `${showProd(p)}`
        }
        if (len > 1 && p.rhs.length === 2) {
          for (let k = i; k < j; k++) {
            if (T[i][k].set.includes(p.rhs[0]) && T[k + 1][j].set.includes(p.rhs[1]) && !cell.set.includes(p.lhs)) {
              cell.set.push(p.lhs)
              cell.why[p.lhs] = `${showProd(p)} with split after ${tokens[k]}`
            }
          }
        }
      }
      order.push([i, j])
    }
  }
  return { T, order, accepts: n > 0 && T[0][n - 1].set.includes(g.start) }
}

interface EarleyItem {
  prod: number
  dot: number
  origin: number
}

export function earley(g: Grammar, tokens: string[]) {
  const prods: Production[] = [{ lhs: 'γ', rhs: [g.start] }, ...g.productions]
  const chart: EarleyItem[][] = Array.from({ length: tokens.length + 1 }, () => [])
  const add = (k: number, it: EarleyItem) => {
    if (!chart[k].some((x) => x.prod === it.prod && x.dot === it.dot && x.origin === it.origin)) chart[k].push(it)
  }
  add(0, { prod: 0, dot: 0, origin: 0 })
  for (let k = 0; k <= tokens.length; k++) {
    for (let x = 0; x < chart[k].length; x++) {
      const it = chart[k][x]
      const p = prods[it.prod]
      const next = p.rhs[it.dot]
      if (next === undefined) {
        for (const parent of chart[it.origin]) if (prods[parent.prod].rhs[parent.dot] === p.lhs) add(k, { ...parent, dot: parent.dot + 1 })
      } else if (isNT(g, next)) {
        prods.forEach((q, i) => q.lhs === next && add(k, { prod: i, dot: 0, origin: k }))
        for (const done of chart[k])
          if (done.origin === k && prods[done.prod].lhs === next && done.dot === prods[done.prod].rhs.length)
            add(k, { ...it, dot: it.dot + 1 })
      } else if (tokens[k] === next) add(k + 1, { ...it, dot: it.dot + 1 })
    }
    if (k < tokens.length && !chart[k + 1].length) return { alive: false, complete: false, allowed: [] as string[], at: k }
  }
  const last = chart[tokens.length]
  const allowed = [...new Set(last.map((it) => prods[it.prod].rhs[it.dot]).filter((s) => s !== undefined && !isNT(g, s)))]
  const complete = last.some((it) => it.prod === 0 && it.dot === 1)
  return { alive: true, complete, allowed, at: tokens.length }
}
