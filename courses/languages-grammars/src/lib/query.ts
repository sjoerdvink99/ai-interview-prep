export type Row = Record<string, string | number>

export interface Cond {
  field: string
  op: '=' | '!=' | '>' | '<' | '>=' | '<=' | 'contains'
  value: string | number
}

export interface Query {
  where: Cond[][]
  select: string[]
  sort?: { field: string; desc: boolean }
  limit?: number
}

export function parseQuery(src: string, fields: string[]): Query {
  const toks = src.match(/"[^"]*"|>=|<=|!=|[=<>,]|[\w.]+/g) ?? []
  let i = 0
  const q: Query = { where: [], select: [] }
  const field = () => {
    const f = toks[i++]
    if (!fields.includes(f)) throw new Error(`unknown field '${f ?? ''}'; try ${fields.join(', ')}`)
    return f
  }
  const value = () => {
    const t = toks[i++]
    if (t === undefined) throw new Error('expected a value')
    return t[0] === '"' ? t.slice(1, -1) : isNaN(Number(t)) ? t : Number(t)
  }
  while (i < toks.length) {
    const kw = toks[i++]
    if (kw === 'where') {
      let group: Cond[] = []
      for (;;) {
        const f = field()
        const op = toks[i++] as Cond['op']
        if (!['=', '!=', '>', '<', '>=', '<=', 'contains'].includes(op)) throw new Error(`unknown comparison '${op ?? ''}'`)
        group.push({ field: f, op, value: value() })
        if (toks[i] === 'and') i++
        else if (toks[i] === 'or') {
          i++
          q.where.push(group)
          group = []
        } else break
      }
      q.where.push(group)
    } else if (kw === 'select') {
      q.select.push(field())
      while (toks[i] === ',') {
        i++
        q.select.push(field())
      }
    } else if (kw === 'sort') {
      const f = field()
      const desc = toks[i] === 'desc'
      if (desc || toks[i] === 'asc') i++
      q.sort = { field: f, desc }
    } else if (kw === 'limit') q.limit = Number(value())
    else throw new Error(`expected where, select, sort or limit, found '${kw}'`)
  }
  return q
}

const test = (r: Row, c: Cond) => {
  const v = r[c.field]
  switch (c.op) {
    case '=':
      return v === c.value
    case '!=':
      return v !== c.value
    case '>':
      return v > c.value
    case '<':
      return v < c.value
    case '>=':
      return v >= c.value
    case '<=':
      return v <= c.value
    case 'contains':
      return String(v).toLowerCase().includes(String(c.value).toLowerCase())
  }
}

export function runQuery(q: Query, rows: Row[]) {
  let out = q.where.length ? rows.filter((r) => q.where.some((g) => g.every((c) => test(r, c)))) : [...rows]
  if (q.sort) {
    const { field, desc } = q.sort
    out.sort((a, b) => (a[field] < b[field] ? -1 : a[field] > b[field] ? 1 : 0) * (desc ? -1 : 1))
  }
  if (q.limit !== undefined) out = out.slice(0, q.limit)
  return out
}
