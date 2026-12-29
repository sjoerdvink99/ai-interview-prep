import type { Tree } from './grammar'

export type Cmd =
  | { k: 'move'; n: number }
  | { k: 'turn'; n: number }
  | { k: 'pen'; down: boolean }
  | { k: 'color'; c: string }
  | { k: 'repeat'; n: number; body: Cmd[] }
  | { k: 'define'; name: string; body: Cmd[] }
  | { k: 'call'; name: string }

const ALIAS: Record<string, string> = { fd: 'forward', bk: 'back', lt: 'left', rt: 'right' }

export function parseTurtle(src: string): Cmd[] {
  const toks = (src.replace(/#.*$/gm, '').match(/\[|\]|[^\s[\]]+/g) ?? []).map((t) => ALIAS[t] ?? t)
  let i = 0
  const num = () => {
    const t = toks[i++]
    if (t === undefined || isNaN(Number(t))) throw new Error(`expected a number, found ${t ?? 'end'}`)
    return Number(t)
  }
  const block = () => {
    if (toks[i++] !== '[') throw new Error(`expected [`)
    const body = program(']')
    i++
    return body
  }
  const defined = new Set<string>()
  const program = (end?: string): Cmd[] => {
    const out: Cmd[] = []
    while (i < toks.length && toks[i] !== end) {
      const t = toks[i++]
      if (t === 'forward' || t === 'back') out.push({ k: 'move', n: t === 'back' ? -num() : num() })
      else if (t === 'left' || t === 'right') out.push({ k: 'turn', n: t === 'left' ? -num() : num() })
      else if (t === 'penup' || t === 'pendown') out.push({ k: 'pen', down: t === 'pendown' })
      else if (t === 'color') out.push({ k: 'color', c: toks[i++] ?? 'ink' })
      else if (t === 'repeat') out.push({ k: 'repeat', n: num(), body: block() })
      else if (t === 'define') {
        const name = toks[i++]
        defined.add(name)
        out.push({ k: 'define', name, body: block() })
      } else if (defined.has(t)) out.push({ k: 'call', name: t })
      else throw new Error(`unknown command '${t}'`)
    }
    if (end && toks[i] !== end) throw new Error(`missing ${end}`)
    return out
  }
  return program()
}

export interface Segment {
  x1: number
  y1: number
  x2: number
  y2: number
  color: string
}

export function runTurtle(cmds: Cmd[], limit = 4000) {
  const procs: Record<string, Cmd[]> = {}
  const segs: Segment[] = []
  let [x, y, h, down, color] = [0, 0, -90, true, 'ink']
  const exec = (list: Cmd[], depth: number) => {
    if (depth > 40) throw new Error('recursion too deep')
    for (const c of list) {
      if (segs.length >= limit) return
      if (c.k === 'move') {
        const nx = x + c.n * Math.cos((h * Math.PI) / 180)
        const ny = y + c.n * Math.sin((h * Math.PI) / 180)
        if (down) segs.push({ x1: x, y1: y, x2: nx, y2: ny, color })
        ;[x, y] = [nx, ny]
      } else if (c.k === 'turn') h += c.n
      else if (c.k === 'pen') down = c.down
      else if (c.k === 'color') color = c.c
      else if (c.k === 'repeat') for (let r = 0; r < c.n; r++) exec(c.body, depth + 1)
      else if (c.k === 'define') procs[c.name] = c.body
      else exec(procs[c.name] ?? [], depth + 1)
    }
  }
  exec(cmds, 0)
  return { segs, end: { x, y, h } }
}

export function turtleTree(cmds: Cmd[]): Tree {
  const node = (c: Cmd): Tree => {
    if (c.k === 'move') return { label: `move ${c.n}`, kind: 't' }
    if (c.k === 'turn') return { label: `turn ${c.n}`, kind: 't' }
    if (c.k === 'pen') return { label: c.down ? 'pen↓' : 'pen↑', kind: 't' }
    if (c.k === 'color') return { label: c.c, kind: 't' }
    if (c.k === 'call') return { label: `${c.name}()`, kind: 't' }
    return { label: c.k === 'repeat' ? `repeat ${c.n}` : `define ${c.name}`, kind: 'node', children: c.body.map(node) }
  }
  return { label: 'program', kind: 'node', children: cmds.map(node) }
}
