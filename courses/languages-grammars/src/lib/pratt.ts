import type { Tree } from './grammar'

export interface OpSpec {
  bp: number
  assoc: 'left' | 'right'
}

type Node = { op?: string; value?: number; l?: Node; r?: Node }

export function prattParse(src: string, ops: Record<string, OpSpec>) {
  const toks = src.match(/\d+|[^\s\d]/g) ?? []
  let i = 0
  const steps: string[] = []
  const prefix = (): Node => {
    const t = toks[i++]
    if (t === '(') {
      const e = expr(0)
      if (toks[i++] !== ')') throw new Error('missing )')
      return e
    }
    if (t === undefined || !/^\d+$/.test(t)) throw new Error(`expected a number, found ${t ?? 'end'}`)
    return { value: Number(t) }
  }
  const expr = (min: number): Node => {
    let l = prefix()
    for (;;) {
      const op = toks[i]
      const spec = ops[op]
      if (!spec) {
        if (op !== undefined && op !== ')') throw new Error(`unknown operator ${op}`)
        return l
      }
      if (spec.bp <= min) {
        steps.push(`stop at ${op}: its power ${spec.bp} ≤ ${min}`)
        return l
      }
      i++
      const rmin = spec.assoc === 'left' ? spec.bp : spec.bp - 0.5
      steps.push(`take ${op} (power ${spec.bp}), parse right side with minimum ${rmin}`)
      l = { op, l, r: expr(rmin) }
    }
  }
  const root = expr(0)
  if (i < toks.length) throw new Error(`unexpected ${toks[i]}`)
  return { root, steps }
}

export const prattTree = (n: Node): Tree =>
  n.op ? { label: n.op, kind: 'node', children: [prattTree(n.l!), prattTree(n.r!)] } : { label: String(n.value), kind: 't' }

export const prattShow = (n: Node): string => (n.op ? `(${prattShow(n.l!)} ${n.op} ${prattShow(n.r!)})` : String(n.value))

export function prattEval(n: Node): number {
  if (!n.op) return n.value!
  const [a, b] = [prattEval(n.l!), prattEval(n.r!)]
  return n.op === '+' ? a + b : n.op === '-' ? a - b : n.op === '*' ? a * b : n.op === '/' ? a / b : a ** b
}
