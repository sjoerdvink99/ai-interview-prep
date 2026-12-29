import type { ReactNode } from 'react'
import type { Rr } from '../lib/ebnf'

interface Box {
  w: number
  up: number
  down: number
  draw: (x: number, y: number) => ReactNode
}

const GAP = 12
const SIDE = 20

const label = (text: string, kind: 't' | 'nt'): Box => {
  const w = text.length * 7.8 + 22
  return {
    w,
    up: 12,
    down: 12,
    draw: (x, y) => (
      <g className={`rr-${kind}`}>
        <rect x={x} y={y - 12} width={w} height={24} rx={kind === 't' ? 12 : 3} />
        <text x={x + w / 2} y={y + 4.5} textAnchor="middle">
          {text}
        </text>
      </g>
    ),
  }
}

const empty: Box = { w: 0, up: 0, down: 0, draw: () => null }

const seq = (items: Box[]): Box => {
  if (!items.length) return empty
  const w = items.reduce((s, b) => s + b.w, 0) + GAP * (items.length - 1)
  return {
    w,
    up: Math.max(...items.map((b) => b.up)),
    down: Math.max(...items.map((b) => b.down)),
    draw: (x, y) => {
      let cx = x
      return items.map((b, i) => {
        const at = cx
        cx += b.w + GAP
        return (
          <g key={i}>
            {b.draw(at, y)}
            {i < items.length - 1 && <path d={`M${at + b.w} ${y}h${GAP}`} />}
          </g>
        )
      })
    },
  }
}

const alt = (items: Box[]): Box => {
  const inner = Math.max(...items.map((b) => b.w))
  const w = inner + SIDE * 2
  const offs = [0]
  for (let i = 1; i < items.length; i++) offs.push(Math.max(offs[i - 1] + items[i - 1].down + 10 + items[i].up, offs[i - 1] + 22))
  return {
    w,
    up: items[0].up,
    down: offs[offs.length - 1] + items[items.length - 1].down,
    draw: (x, y) =>
      items.map((b, i) => {
        const o = offs[i]
        const bx = x + SIDE
        const into = i === 0 ? `M${x} ${y}h${SIDE}` : `M${x} ${y}q10 0 10 10v${o - 20}q0 10 10 10`
        const out = i === 0 ? `M${bx + b.w} ${y}H${x + w}` : `M${bx + b.w} ${y + o}H${x + w - SIDE}q10 0 10 -10v${-(o - 20)}q0 -10 10 -10`
        return (
          <g key={i}>
            <path d={into} />
            {b.draw(bx, y + o)}
            <path d={out} />
          </g>
        )
      }),
  }
}

const plus = (b: Box): Box => {
  const d = Math.max(b.down + 10, 20)
  const w = b.w + SIDE * 2
  return {
    w,
    up: b.up,
    down: d,
    draw: (x, y) => (
      <g>
        <path d={`M${x} ${y}h${SIDE}`} />
        {b.draw(x + SIDE, y)}
        <path d={`M${x + SIDE + b.w} ${y}H${x + w}`} />
        <path d={`M${x + w - SIDE} ${y}q10 0 10 10v${d - 20}q0 10 -10 10H${x + SIDE}q-10 0 -10 -10v${-(d - 20)}q0 -10 10 -10`} />
      </g>
    ),
  }
}

const build = (r: Rr): Box => {
  switch (r.k) {
    case 't':
      return label(r.text, 't')
    case 'nt':
      return label(r.name, 'nt')
    case 'seq':
      return seq(r.items.map(build))
    case 'alt':
      return alt(r.items.map(build))
    case 'opt':
      return alt([empty, build(r.e)])
    case 'plus':
      return plus(build(r.e))
    case 'rep':
      return alt([empty, plus(build(r.e))])
  }
}

export function Railroad({ name, body }: { name: string; body: Rr }) {
  const b = build(body)
  const W = b.w + 48
  const top = b.up + 30
  const H = top + b.down + 10
  return (
    <svg className="railroad" viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: W }}>
      <text x={0} y={14} className="rr-name">
        {name}
      </text>
      <path d={`M4 ${top - 8}v16M10 ${top - 8}v16M4 ${top}h20`} />
      {b.draw(24, top)}
      <path d={`M${24 + b.w} ${top}h20M${W - 10} ${top - 8}v16M${W - 4} ${top - 8}v16`} />
    </svg>
  )
}
