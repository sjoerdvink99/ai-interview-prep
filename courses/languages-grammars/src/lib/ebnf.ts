export type Rr =
  | { k: 't'; text: string }
  | { k: 'nt'; name: string }
  | { k: 'seq'; items: Rr[] }
  | { k: 'alt'; items: Rr[] }
  | { k: 'opt' | 'rep' | 'plus'; e: Rr }

export interface Rule {
  name: string
  body: Rr
}

export function parseEbnf(src: string): Rule[] {
  const toks = src.match(/"[^"]*"|'[^']*'|::=|[A-Za-z_][\w-]*|[=|[\]{}()*+?;]/g) ?? []
  let i = 0
  const rules: Rule[] = []
  const alt = (): Rr => {
    const items = [seq()]
    while (toks[i] === '|') {
      i++
      items.push(seq())
    }
    return items.length > 1 ? { k: 'alt', items } : items[0]
  }
  const seq = (): Rr => {
    const items: Rr[] = []
    while (i < toks.length && !'|)]};'.includes(toks[i]) && !(toks[i + 1] === '=' || toks[i + 1] === '::=')) items.push(post())
    return items.length === 1 ? items[0] : { k: 'seq', items }
  }
  const post = (): Rr => {
    let e = atom()
    while ('*+?'.includes(toks[i] ?? '.') && toks[i]) {
      const op = toks[i++]
      e = { k: op === '*' ? 'rep' : op === '+' ? 'plus' : 'opt', e }
    }
    return e
  }
  const close = (c: string) => {
    if (toks[i++] !== c) throw new Error(`expected ${c}`)
  }
  const atom = (): Rr => {
    const t = toks[i++]
    if (t === '(') return (([e]) => (close(')'), e))([alt()])
    if (t === '[') return (([e]) => (close(']'), { k: 'opt', e }) as Rr)([alt()])
    if (t === '{') return (([e]) => (close('}'), { k: 'rep', e }) as Rr)([alt()])
    if (t?.[0] === '"' || t?.[0] === "'") return { k: 't', text: t.slice(1, -1) }
    if (t && /^[A-Za-z_]/.test(t)) return { k: 'nt', name: t }
    throw new Error(`unexpected ${t ?? 'end of input'}`)
  }
  while (i < toks.length) {
    const name = toks[i++]
    if (toks[i] !== '=' && toks[i] !== '::=') throw new Error(`expected = after ${name}`)
    i++
    rules.push({ name, body: alt() })
    if (toks[i] === ';') i++
  }
  return rules
}

export function toBnf(rules: Rule[]) {
  const out: { lhs: string; alts: string[][]; helper: boolean }[] = []
  for (const rule of rules) {
    let n = 0
    const helper = (alts: string[][]) => {
      const name = `${rule.name}_${++n}`
      out.push({ lhs: name, alts, helper: true })
      return name
    }
    const alts = (e: Rr): string[][] => (e.k === 'alt' ? e.items.flatMap(alts) : e.k === 'seq' ? [e.items.map(sym)] : [[sym(e)]])
    const sym = (e: Rr): string => {
      if (e.k === 't') return `"${e.text}"`
      if (e.k === 'nt') return e.name
      if (e.k === 'alt' || e.k === 'seq') return helper(alts(e))
      const name = `${rule.name}_${++n}`
      const body = alts(e.e)
      const entry = { lhs: name, alts: [] as string[][], helper: true }
      out.push(entry)
      entry.alts =
        e.k === 'opt' ? [...body, []] : e.k === 'rep' ? [...body.map((a) => [...a, name]), []] : [...body.map((a) => [...a, name]), ...body]
      return name
    }
    const at = out.length
    const entry = { lhs: rule.name, alts: alts(rule.body), helper: false }
    const helpers = out.splice(at).sort((a, b) => Number(a.lhs.split('_').pop()) - Number(b.lhs.split('_').pop()))
    out.push(entry, ...helpers)
  }
  return out
}
