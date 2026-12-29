export interface PdaRule {
  from: string
  read: string
  pop: string
  push: string
  to: string
}

export interface Pda {
  states: string[]
  start: string
  accept: string[]
  rules: PdaRule[]
  pos: Record<string, [number, number]>
}

export interface Config {
  state: string
  pos: number
  stack: string[]
  rule?: PdaRule
}

export const ruleLabel = (r: PdaRule) => `${r.read}, ${r.pop} → ${r.push}`

interface Stack {
  id: number
  height: number
  top?: string
  below?: Stack
}

interface Step {
  config: { state: string; pos: number; rule?: PdaRule }
  stack: Stack
  length: number
  previous?: Step
}

const symbolsOf = (stack: Stack) => {
  const out: string[] = []
  for (let s: Stack | undefined = stack; s?.top !== undefined; s = s.below) out.push(s.top)
  return out.reverse()
}

const pathTo = (last: Step) => {
  const path: Config[] = []
  for (let s: Step | undefined = last; s; s = s.previous) path.push({ ...s.config, stack: symbolsOf(s.stack) })
  return path.reverse()
}

export function pdaRun(m: Pda, input: string, maxStack = Math.max(24, input.length + 2)) {
  const stacks = new Map<string, Stack>()
  const push = (below: Stack, top: string) => {
    const key = `${below.id}|${top}`
    const known = stacks.get(key)
    if (known) return known
    const made = { id: stacks.size + 1, height: below.height + 1, top, below }
    stacks.set(key, made)
    return made
  }
  const start: Step = { config: { state: m.start, pos: 0 }, stack: { id: 0, height: 0 }, length: 1 }
  const seen = new Set<string>()
  const queue = [start]
  let best = start
  for (const step of queue) {
    const { state, pos } = step.config
    if (pos > best.config.pos || (pos === best.config.pos && step.length > best.length)) best = step
    if (pos === input.length && m.accept.includes(state)) return { accepted: true, path: pathTo(step) }
    for (const r of m.rules) {
      if (r.from !== state) continue
      if (r.pop !== 'ε' && r.pop !== step.stack.top) continue
      if (r.read !== 'ε' && r.read !== input[pos]) continue
      const rest = r.pop === 'ε' ? step.stack : step.stack.below!
      const stack = r.push === 'ε' ? rest : [...r.push].reduceRight(push, rest)
      if (stack.height > maxStack) continue
      const config = { state: r.to, pos: pos + (r.read === 'ε' ? 0 : 1), rule: r }
      const key = `${config.state}|${config.pos}|${stack.id}`
      if (seen.has(key)) continue
      seen.add(key)
      queue.push({ config, stack, length: step.length + 1, previous: step })
    }
  }
  return { accepted: false, path: pathTo(best) }
}
