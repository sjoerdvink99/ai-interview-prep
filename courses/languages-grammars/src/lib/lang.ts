import type { Tree } from './grammar'

export type Op = '+' | '-' | '*' | '<' | '==' | '&&'

export type Expr =
  | { k: 'num'; v: number; id: number }
  | { k: 'bool'; v: boolean; id: number }
  | { k: 'var'; name: string; id: number }
  | { k: 'bin'; op: Op; l: Expr; r: Expr; id: number }
  | { k: 'if'; c: Expr; t: Expr; e: Expr; id: number }
  | { k: 'let'; name: string; value: Expr; body: Expr; id: number }

export type Value = number | boolean
export type Type = 'Int' | 'Bool'

export interface Token {
  type: 'num' | 'id' | 'kw' | 'op' | 'punct'
  text: string
  at: number
}

const KEYWORDS = ['let', 'in', 'if', 'then', 'else', 'true', 'false']
const BP: Record<Op, number> = { '&&': 1, '==': 2, '<': 3, '+': 4, '-': 4, '*': 5 }

export function lex(src: string): Token[] {
  const out: Token[] = []
  const re = /\s*(?:(\d+)|([A-Za-z_]\w*)|(==|&&|[+\-*<])|([()=]))/y
  re.lastIndex = 0
  while (re.lastIndex < src.length) {
    const at = re.lastIndex
    const m = re.exec(src)
    if (!m) {
      if (/^\s*$/.test(src.slice(at))) break
      throw new Error(`unexpected character '${src.slice(at).trim()[0]}' at ${at + 1}`)
    }
    const text = m[0].trim()
    const type = m[1] ? 'num' : m[2] ? (KEYWORDS.includes(text) ? 'kw' : 'id') : m[3] ? 'op' : 'punct'
    out.push({ type, text, at: at + m[0].indexOf(text) })
  }
  return out
}

export function parse(src: string): Expr {
  const toks = lex(src)
  let i = 0
  let id = 0
  const peek = () => toks[i]?.text
  const expect = (t: string) => {
    if (peek() !== t) throw new Error(`expected '${t}' but found ${peek() ? `'${peek()}'` : 'end of input'}`)
    i++
  }
  const prefix = (): Expr => {
    const t = toks[i++]
    if (!t) throw new Error('unexpected end of input')
    if (t.type === 'num') return { k: 'num', v: Number(t.text), id: id++ }
    if (t.text === 'true' || t.text === 'false') return { k: 'bool', v: t.text === 'true', id: id++ }
    if (t.type === 'id') return { k: 'var', name: t.text, id: id++ }
    if (t.text === '(') {
      const e = expr(0)
      expect(')')
      return e
    }
    if (t.text === 'if') {
      const c = expr(0)
      expect('then')
      const th = expr(0)
      expect('else')
      return { k: 'if', c, t: th, e: expr(0), id: id++ }
    }
    if (t.text === 'let') {
      const name = toks[i++]
      if (name?.type !== 'id') throw new Error('expected a variable name after let')
      expect('=')
      const value = expr(0)
      expect('in')
      return { k: 'let', name: name.text, value, body: expr(0), id: id++ }
    }
    throw new Error(`unexpected '${t.text}'`)
  }
  const expr = (min: number): Expr => {
    let l = prefix()
    for (;;) {
      const op = peek() as Op
      const bp = BP[op]
      if (!bp || bp <= min) return l
      i++
      l = { k: 'bin', op, l, r: expr(bp), id: id++ }
    }
  }
  const e = expr(0)
  if (i < toks.length) throw new Error(`unexpected '${peek()}'`)
  return e
}

const atomic = (e: Expr) => e.k === 'num' || e.k === 'bool' || e.k === 'var'

export function show(e: Expr): string {
  const wrap = (x: Expr) => (atomic(x) ? show(x) : `(${show(x)})`)
  switch (e.k) {
    case 'num':
      return String(e.v)
    case 'bool':
      return String(e.v)
    case 'var':
      return e.name
    case 'bin':
      return `${wrap(e.l)} ${e.op} ${wrap(e.r)}`
    case 'if':
      return `if ${show(e.c)} then ${show(e.t)} else ${show(e.e)}`
    case 'let':
      return `let ${e.name} = ${show(e.value)} in ${show(e.body)}`
  }
}

export function toTree(e: Expr): Tree {
  switch (e.k) {
    case 'num':
    case 'bool':
      return { label: String(e.v), kind: 't' }
    case 'var':
      return { label: e.name, kind: 't' }
    case 'bin':
      return { label: e.op, kind: 'node', children: [toTree(e.l), toTree(e.r)] }
    case 'if':
      return { label: 'if', kind: 'node', children: [toTree(e.c), toTree(e.t), toTree(e.e)] }
    case 'let':
      return { label: `let ${e.name}`, kind: 'node', children: [toTree(e.value), toTree(e.body)] }
  }
}

export interface Derivation {
  rule: string
  ctx: string
  expr: string
  rel: '⇓' | ':'
  out: string
  premises: Derivation[]
  error?: string
}

type Env<T> = [string, T][]
const lookup = <T>(env: Env<T>, x: string) => [...env].reverse().find(([n]) => n === x)
const showEnv = <T>(env: Env<T>, arrow: string) => {
  const live = env.filter(([n], i) => !env.slice(i + 1).some(([m]) => m === n))
  return live.length ? live.map(([n, v]) => `${n}${arrow}${v}`).join(', ') : '∅'
}

const OPNAME: Record<Op, string> = { '+': 'Add', '-': 'Sub', '*': 'Mul', '<': 'Lt', '==': 'Eq', '&&': 'And' }

export function apply(op: Op, a: Value, b: Value): Value {
  const num = typeof a === 'number' && typeof b === 'number'
  const bool = typeof a === 'boolean' && typeof b === 'boolean'
  if (op === '==' && (num || bool)) return a === b
  if (op === '&&' && bool) return a && b
  if (!num) throw new Error(`${op} expects ${op === '&&' ? 'booleans' : 'integers'}`)
  return op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : a < b
}

export function evaluate(e: Expr, env: Env<Value> = []): { value?: Value; d: Derivation } {
  const node = (rule: string, premises: Derivation[], value?: Value, error?: string): { value?: Value; d: Derivation } => ({
    value,
    d: { rule, ctx: showEnv(env, '↦'), expr: show(e), rel: '⇓', out: error ? '⊥' : String(value), premises, error },
  })
  switch (e.k) {
    case 'num':
      return node('E-Num', [], e.v)
    case 'bool':
      return node(e.v ? 'E-True' : 'E-False', [], e.v)
    case 'var': {
      const hit = lookup(env, e.name)
      return hit ? node('E-Var', [], hit[1]) : node('E-Var', [], undefined, `${e.name} is unbound`)
    }
    case 'bin': {
      const l = evaluate(e.l, env)
      if (l.value === undefined) return node(`E-${OPNAME[e.op]}`, [l.d], undefined, 'operand failed')
      const r = evaluate(e.r, env)
      if (r.value === undefined) return node(`E-${OPNAME[e.op]}`, [l.d, r.d], undefined, 'operand failed')
      try {
        return node(`E-${OPNAME[e.op]}`, [l.d, r.d], apply(e.op, l.value, r.value))
      } catch (err) {
        return node(`E-${OPNAME[e.op]}`, [l.d, r.d], undefined, (err as Error).message)
      }
    }
    case 'if': {
      const c = evaluate(e.c, env)
      if (typeof c.value !== 'boolean') return node('E-If', [c.d], undefined, 'condition is not a boolean')
      const b = evaluate(c.value ? e.t : e.e, env)
      return node(c.value ? 'E-IfTrue' : 'E-IfFalse', [c.d, b.d], b.value, b.value === undefined ? 'branch failed' : undefined)
    }
    case 'let': {
      const v = evaluate(e.value, env)
      if (v.value === undefined) return node('E-Let', [v.d], undefined, 'binding failed')
      const b = evaluate(e.body, [...env, [e.name, v.value]])
      return node('E-Let', [v.d, b.d], b.value, b.value === undefined ? 'body failed' : undefined)
    }
  }
}

const SIG: Record<Op, [Type, Type]> = {
  '+': ['Int', 'Int'],
  '-': ['Int', 'Int'],
  '*': ['Int', 'Int'],
  '<': ['Int', 'Bool'],
  '==': ['Int', 'Bool'],
  '&&': ['Bool', 'Bool'],
}

export function typeOf(e: Expr, ctx: Env<Type> = []): { type?: Type; d: Derivation } {
  const node = (rule: string, premises: Derivation[], type?: Type, error?: string): { type?: Type; d: Derivation } => ({
    type,
    d: { rule, ctx: showEnv(ctx, ':'), expr: show(e), rel: ':', out: type ?? '✗', premises, error },
  })
  switch (e.k) {
    case 'num':
      return node('T-Int', [], 'Int')
    case 'bool':
      return node('T-Bool', [], 'Bool')
    case 'var': {
      const hit = lookup(ctx, e.name)
      return hit ? node('T-Var', [], hit[1]) : node('T-Var', [], undefined, `${e.name} ∉ dom(Γ)`)
    }
    case 'bin': {
      const l = typeOf(e.l, ctx)
      const r = typeOf(e.r, ctx)
      const [arg, res] = SIG[e.op]
      const rule = `T-${OPNAME[e.op]}`
      if (!l.type || !r.type) return node(rule, [l.d, r.d])
      if (e.op === '==' && l.type === r.type) return node(rule, [l.d, r.d], 'Bool')
      if (l.type !== arg || r.type !== arg)
        return node(rule, [l.d, r.d], undefined, `${e.op} needs ${arg} and ${arg}, got ${l.type} and ${r.type}`)
      return node(rule, [l.d, r.d], res)
    }
    case 'if': {
      const c = typeOf(e.c, ctx)
      const t = typeOf(e.t, ctx)
      const f = typeOf(e.e, ctx)
      const ps = [c.d, t.d, f.d]
      if (!c.type || !t.type || !f.type) return node('T-If', ps)
      if (c.type !== 'Bool') return node('T-If', ps, undefined, `condition has type ${c.type}, not Bool`)
      if (t.type !== f.type) return node('T-If', ps, undefined, `branches disagree: ${t.type} vs ${f.type}`)
      return node('T-If', ps, t.type)
    }
    case 'let': {
      const v = typeOf(e.value, ctx)
      if (!v.type) return node('T-Let', [v.d])
      const b = typeOf(e.body, [...ctx, [e.name, v.type]])
      return node('T-Let', [v.d, b.d], b.type)
    }
  }
}

export interface Instr {
  op: 'PUSH' | 'LOAD' | 'BIND' | 'UNBIND' | 'JMPF' | 'JMP' | 'ADD' | 'SUB' | 'MUL' | 'LT' | 'EQ' | 'AND'
  arg?: string | number
  src?: string
}

const OPCODE: Record<Op, Instr['op']> = { '+': 'ADD', '-': 'SUB', '*': 'MUL', '<': 'LT', '==': 'EQ', '&&': 'AND' }
const INV: Record<string, Op> = Object.fromEntries(Object.entries(OPCODE).map(([k, v]) => [v, k as Op]))

export function compile(e: Expr): Instr[] {
  const code: Instr[] = []
  const emit = (i: Instr) => code.push(i) - 1
  const go = (e: Expr) => {
    switch (e.k) {
      case 'num':
      case 'bool':
        emit({ op: 'PUSH', arg: String(e.v), src: show(e) })
        return
      case 'var':
        emit({ op: 'LOAD', arg: e.name, src: e.name })
        return
      case 'bin':
        go(e.l)
        go(e.r)
        emit({ op: OPCODE[e.op], src: show(e) })
        return
      case 'if': {
        go(e.c)
        const jf = emit({ op: 'JMPF', src: `if ${show(e.c)}` })
        go(e.t)
        const j = emit({ op: 'JMP' })
        code[jf].arg = code.length
        go(e.e)
        code[j].arg = code.length
        return
      }
      case 'let':
        go(e.value)
        emit({ op: 'BIND', arg: e.name, src: `let ${e.name}` })
        go(e.body)
        emit({ op: 'UNBIND', arg: e.name })
    }
  }
  go(e)
  return code
}

export interface VMState {
  pc: number
  stack: Value[]
  env: Env<Value>
  error?: string
}

export function execute(code: Instr[]): VMState[] {
  const states: VMState[] = [{ pc: 0, stack: [], env: [] }]
  for (let guard = 0; guard < 500; guard++) {
    const s = states[states.length - 1]
    if (s.pc >= code.length || s.error) break
    const ins = code[s.pc]
    const stack = [...s.stack]
    let env = [...s.env]
    let pc = s.pc + 1
    let error: string | undefined
    try {
      if (ins.op === 'PUSH') stack.push(ins.arg === 'true' ? true : ins.arg === 'false' ? false : Number(ins.arg))
      else if (ins.op === 'LOAD') {
        const hit = lookup(env, String(ins.arg))
        if (!hit) throw new Error(`${ins.arg} is unbound`)
        stack.push(hit[1])
      } else if (ins.op === 'BIND') env.push([String(ins.arg), stack.pop()!])
      else if (ins.op === 'UNBIND') env = env.slice(0, -1)
      else if (ins.op === 'JMP') pc = Number(ins.arg)
      else if (ins.op === 'JMPF') {
        if (stack.pop() === false) pc = Number(ins.arg)
      } else {
        const b = stack.pop()!
        const a = stack.pop()!
        stack.push(apply(INV[ins.op], a, b))
      }
    } catch (err) {
      error = (err as Error).message
    }
    states.push({ pc, stack, env, error })
  }
  return states
}

const lit = (e: Expr) => e.k === 'num' || e.k === 'bool'

function subst(e: Expr, x: string, v: Expr): Expr {
  switch (e.k) {
    case 'var':
      return e.name === x ? { ...v, id: e.id } : e
    case 'bin':
      return { ...e, l: subst(e.l, x, v), r: subst(e.r, x, v) }
    case 'if':
      return { ...e, c: subst(e.c, x, v), t: subst(e.t, x, v), e: subst(e.e, x, v) }
    case 'let':
      return { ...e, value: subst(e.value, x, v), body: e.name === x ? e.body : subst(e.body, x, v) }
    default:
      return e
  }
}

export interface Rewrite {
  rule: string
  before: string
  after: string
}

export function optimize(e: Expr, passes: { fold: boolean; branch: boolean; propagate: boolean }, log: Rewrite[] = []): Expr {
  const rec = (x: Expr) => optimize(x, passes, log)
  const note = (rule: string, before: Expr, after: Expr) => (log.push({ rule, before: show(before), after: show(after) }), after)
  switch (e.k) {
    case 'bin': {
      const l = rec(e.l)
      const r = rec(e.r)
      const out: Expr = { ...e, l, r }
      if (passes.fold && lit(l) && lit(r)) {
        try {
          const v = apply(e.op, (l as { v: Value }).v, (r as { v: Value }).v)
          return note('fold', out, typeof v === 'number' ? { k: 'num', v, id: e.id } : { k: 'bool', v, id: e.id })
        } catch {
          return out
        }
      }
      return out
    }
    case 'if': {
      const c = rec(e.c)
      const out: Expr = { ...e, c, t: rec(e.t), e: rec(e.e) }
      if (passes.branch && c.k === 'bool') return note('dead branch', out, c.v ? out.t : out.e)
      return out
    }
    case 'let': {
      const value = rec(e.value)
      if (passes.propagate && lit(value)) {
        const inlined = subst(e.body, e.name, value)
        note('propagate', { ...e, value }, inlined)
        return rec(inlined)
      }
      return { ...e, value, body: rec(e.body) }
    }
    default:
      return e
  }
}

export function freeVars(e: Expr, bound: string[] = []): string[] {
  switch (e.k) {
    case 'var':
      return bound.includes(e.name) ? [] : [e.name]
    case 'bin':
      return [...new Set([...freeVars(e.l, bound), ...freeVars(e.r, bound)])]
    case 'if':
      return [...new Set([e.c, e.t, e.e].flatMap((x) => freeVars(x, bound)))]
    case 'let':
      return [...new Set([...freeVars(e.value, bound), ...freeVars(e.body, [...bound, e.name])])]
    default:
      return []
  }
}
