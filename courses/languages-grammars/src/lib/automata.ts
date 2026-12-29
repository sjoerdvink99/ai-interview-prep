export const EPS = 'ε'

export interface Edge {
  from: string
  to: string
  label: string
}

export interface Automaton {
  states: string[]
  start: string
  accept: string[]
  edges: Edge[]
  pos?: Record<string, [number, number]>
}

export function closure(a: Automaton, set: Iterable<string>) {
  const out = new Set(set)
  const stack = [...out]
  while (stack.length) {
    const q = stack.pop()!
    for (const e of a.edges) {
      if (e.from !== q || e.label !== EPS || out.has(e.to)) continue
      out.add(e.to)
      stack.push(e.to)
    }
  }
  return out
}

export function move(a: Automaton, set: Set<string>, ch: string) {
  const out = new Set<string>()
  for (const e of a.edges) if (set.has(e.from) && e.label === ch) out.add(e.to)
  return out
}

export function run(a: Automaton, input: string) {
  const sets = [closure(a, [a.start])]
  for (const ch of input.split('')) sets.push(closure(a, move(a, sets[sets.length - 1], ch)))
  return sets
}

export const accepts = (a: Automaton, input: string) => {
  const sets = run(a, input)
  return [...sets[sets.length - 1]].some((q) => a.accept.includes(q))
}

export const alphabet = (a: Automaton) => [...new Set(a.edges.map((e) => e.label).filter((l) => l !== EPS))].sort()

export function subset(nfa: Automaton) {
  const sigma = alphabet(nfa)
  const name = (s: Set<string>) => (s.size ? `{${[...s].sort(byName).join(',')}}` : '∅')
  const startSet = closure(nfa, [nfa.start])
  const sets: Set<string>[] = [startSet]
  const edges: Edge[] = []
  const steps: { from: string; symbol: string; to: string; fresh: boolean }[] = []
  for (let i = 0; i < sets.length; i++) {
    for (const ch of sigma) {
      const next = closure(nfa, move(nfa, sets[i], ch))
      const fresh = !sets.some((s) => name(s) === name(next))
      if (fresh) sets.push(next)
      edges.push({ from: name(sets[i]), to: name(next), label: ch })
      steps.push({ from: name(sets[i]), symbol: ch, to: name(next), fresh })
    }
  }
  const dfa: Automaton = {
    states: sets.map(name),
    start: name(startSet),
    accept: sets.filter((s) => [...s].some((q) => nfa.accept.includes(q))).map(name),
    edges,
  }
  return { dfa, steps, sigma }
}

const byName = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true })

export type Regex =
  | { k: 'char'; c: string }
  | { k: 'eps' }
  | { k: 'alt'; l: Regex; r: Regex }
  | { k: 'cat'; l: Regex; r: Regex }
  | { k: 'star' | 'plus' | 'opt'; e: Regex }

export function parseRegex(src: string): Regex {
  let i = 0
  const s = src.replace(/\s+/g, '')
  const peek = () => s[i]
  const alt = (): Regex => {
    let l = cat()
    while (peek() === '|') {
      i++
      l = { k: 'alt', l, r: cat() }
    }
    return l
  }
  const cat = (): Regex => {
    let l: Regex | undefined
    while (i < s.length && peek() !== '|' && peek() !== ')') {
      const r = post()
      l = l ? { k: 'cat', l, r } : r
    }
    return l ?? { k: 'eps' }
  }
  const post = (): Regex => {
    let e = atom()
    while ('*+?'.includes(peek() ?? '.')) {
      const op = s[i++]
      e = { k: op === '*' ? 'star' : op === '+' ? 'plus' : 'opt', e }
    }
    return e
  }
  const atom = (): Regex => {
    const c = s[i++]
    if (c === '(') {
      const e = alt()
      if (s[i++] !== ')') throw new Error('missing )')
      return e
    }
    if (c === undefined || '*+?|)'.includes(c)) throw new Error(`unexpected ${c ?? 'end'} at ${i}`)
    return c === EPS ? { k: 'eps' } : { k: 'char', c }
  }
  const e = alt()
  if (i < s.length) throw new Error(`unexpected ${s[i]} at ${i + 1}`)
  return e
}

export function thompson(re: Regex): Automaton {
  let n = 0
  const edges: Edge[] = []
  const fresh = () => `q${n++}`
  const link = (from: string, to: string, label = EPS) => edges.push({ from, to, label })
  const build = (r: Regex): [string, string] => {
    if (r.k === 'char' || r.k === 'eps') {
      const [a, b] = [fresh(), fresh()]
      link(a, b, r.k === 'char' ? r.c : EPS)
      return [a, b]
    }
    if (r.k === 'cat') {
      const [a, b] = build(r.l)
      const [c, d] = build(r.r)
      link(b, c)
      return [a, d]
    }
    const s = fresh()
    if (r.k === 'alt') {
      const [a, b] = build(r.l)
      const [c, d] = build(r.r)
      const f = fresh()
      link(s, a)
      link(s, c)
      link(b, f)
      link(d, f)
      return [s, f]
    }
    const [a, b] = build(r.e)
    const f = fresh()
    link(s, a)
    link(b, f)
    if (r.k !== 'plus') link(s, f)
    if (r.k !== 'opt') link(b, a)
    return [s, f]
  }
  const [start, end] = build(re)
  const order = bfs({ states: [], start, accept: [], edges })
  const rename = Object.fromEntries(order.map((q, i) => [q, `${i}`]))
  return {
    states: order.map((q) => rename[q]),
    start: '0',
    accept: [rename[end]],
    edges: edges.map((e) => ({ ...e, from: rename[e.from], to: rename[e.to] })),
  }
}

function bfs(a: Automaton) {
  const order = [a.start]
  for (let i = 0; i < order.length; i++) for (const e of a.edges) if (e.from === order[i] && !order.includes(e.to)) order.push(e.to)
  return order
}

export function layered(a: Automaton, width: number, height: number) {
  const depth: Record<string, number> = { [a.start]: 0 }
  const order = bfs(a)
  for (const q of order) for (const e of a.edges) if (e.from === q && depth[e.to] === undefined) depth[e.to] = depth[q] + 1
  a.states.forEach((q) => (depth[q] ??= 0))
  const layers: string[][] = []
  for (const q of order.concat(a.states.filter((q) => !order.includes(q)))) (layers[depth[q]] ??= []).push(q)
  const pos: Record<string, [number, number]> = {}
  const dx = layers.length > 1 ? (width - 60) / (layers.length - 1) : 0
  layers.forEach((layer, i) =>
    layer.forEach((q, j) => {
      pos[q] = [30 + i * dx, height / 2 + (j - (layer.length - 1) / 2) * Math.min(70, (height - 50) / Math.max(1, layer.length - 1))]
    }),
  )
  return pos
}
