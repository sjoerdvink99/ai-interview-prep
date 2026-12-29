export type Peg =
  | { k: 'lit'; s: string }
  | { k: 'ref'; name: string }
  | { k: 'seq'; items: Peg[] }
  | { k: 'choice'; items: Peg[] }
  | { k: 'star' | 'plus' | 'opt' | 'and' | 'not'; e: Peg }

export function parsePeg(src: string): Record<string, Peg> & { _start?: never } {
  const toks = src.match(/"[^"]*"|<-|[A-Za-z_]\w*|[/()*+?&!]|\n/g) ?? []
  let i = 0
  const skipNl = () => {
    while (toks[i] === '\n') i++
  }
  const choice = (): Peg => {
    const items = [seq()]
    while (toks[i] === '/') {
      i++
      items.push(seq())
    }
    return items.length > 1 ? { k: 'choice', items } : items[0]
  }
  const seq = (): Peg => {
    const items: Peg[] = []
    while (i < toks.length && !['/', ')', '\n'].includes(toks[i])) items.push(prefix())
    return items.length === 1 ? items[0] : { k: 'seq', items }
  }
  const prefix = (): Peg => {
    if (toks[i] === '&' || toks[i] === '!') return { k: toks[i++] === '&' ? 'and' : 'not', e: prefix() }
    let e = atom()
    while ('*+?'.includes(toks[i] ?? '.') && toks[i]) e = { k: toks[i] === '*' ? 'star' : toks[i] === '+' ? 'plus' : 'opt', e: (i++, e) }
    return e
  }
  const atom = (): Peg => {
    const t = toks[i++]
    if (t === '(') {
      const e = choice()
      i++
      return e
    }
    if (t?.[0] === '"') return { k: 'lit', s: t.slice(1, -1) }
    if (t && /^\w/.test(t)) return { k: 'ref', name: t }
    throw new Error(`unexpected ${t ?? 'end'}`)
  }
  const rules: Record<string, Peg> = {}
  skipNl()
  while (i < toks.length) {
    const name = toks[i++]
    if (toks[i++] !== '<-') throw new Error(`expected <- after ${name}`)
    rules[name] = choice()
    skipNl()
  }
  return rules
}

export const showPeg = (e: Peg): string =>
  e.k === 'lit'
    ? `"${e.s}"`
    : e.k === 'ref'
      ? e.name
      : e.k === 'seq'
        ? e.items.map(showPeg).join(' ')
        : e.k === 'choice'
          ? e.items.map(showPeg).join(' / ')
          : e.k === 'and' || e.k === 'not'
            ? `${e.k === 'and' ? '&' : '!'}${showPeg(e.e)}`
            : `(${showPeg(e.e)})${{ star: '*', plus: '+', opt: '?' }[e.k]}`

export interface PegStep {
  depth: number
  expr: string
  at: number
  end: number | null
}

export function runPeg(rules: Record<string, Peg>, start: string, input: string) {
  const trace: PegStep[] = []
  const go = (e: Peg, at: number, depth: number): number | null => {
    if (trace.length > 400) return null
    const step: PegStep = { depth, expr: e.k === 'ref' ? e.name : showPeg(e), at, end: null }
    const record = e.k === 'ref' || e.k === 'lit' || e.k === 'choice'
    if (record) trace.push(step)
    const end = match(e, at, depth + (record ? 1 : 0))
    step.end = end
    return end
  }
  const match = (e: Peg, at: number, depth: number): number | null => {
    switch (e.k) {
      case 'lit':
        return input.startsWith(e.s, at) ? at + e.s.length : null
      case 'ref':
        if (!rules[e.name]) throw new Error(`unknown rule ${e.name}`)
        return go(rules[e.name], at, depth)
      case 'seq': {
        let p: number | null = at
        for (const x of e.items) if ((p = go(x, p, depth)) === null) return null
        return p
      }
      case 'choice':
        for (const x of e.items) {
          const p = go(x, at, depth)
          if (p !== null) return p
        }
        return null
      case 'star':
      case 'plus': {
        let p = at
        let n = 0
        for (let q; (q = go(e.e, p, depth)) !== null && q > p; n++) p = q
        return e.k === 'plus' && n === 0 ? null : p
      }
      case 'opt':
        return go(e.e, at, depth) ?? at
      case 'and':
        return go(e.e, at, depth) === null ? null : at
      case 'not':
        return go(e.e, at, depth) === null ? at : null
    }
  }
  if (!rules[start]) throw new Error(`unknown rule ${start}`)
  const end = go({ k: 'ref', name: start }, 0, 0)
  return { end, trace, accepted: end === input.length }
}
