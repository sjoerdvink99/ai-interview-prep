export const BLANK = '_'

export interface TuringMachine {
  start: string
  accept: string
  rules: Record<string, [write: string, move: 'L' | 'R', next: string]>
}

export interface TmConfig {
  state: string
  head: number
  tape: Record<number, string>
  rule?: string
}

export const ruleKey = (state: string, sym: string) => `${state},${sym}`

export function runTm(m: TuringMachine, input: string, max = 300) {
  const tape: Record<number, string> = {}
  ;[...input].forEach((c, i) => (tape[i] = c))
  const configs: TmConfig[] = [{ state: m.start, head: 0, tape }]
  for (let i = 0; i < max; i++) {
    const c = configs[configs.length - 1]
    if (c.state === m.accept) return { configs, outcome: 'accept' as const }
    const key = ruleKey(c.state, c.tape[c.head] ?? BLANK)
    const r = m.rules[key]
    if (!r) return { configs, outcome: 'reject' as const }
    const next = { ...c.tape, [c.head]: r[0] }
    configs.push({ state: r[2], head: c.head + (r[1] === 'R' ? 1 : -1), tape: next, rule: key })
  }
  return { configs, outcome: configs[configs.length - 1].state === m.accept ? ('accept' as const) : ('running' as const) }
}
