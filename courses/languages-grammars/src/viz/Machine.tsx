import { useId } from 'react'
import { C } from './colors'

export interface MachineEdge {
  from: string
  to: string
  label: string
}

interface MachineProps {
  states: string[]
  start: string
  accept: string[]
  edges: MachineEdge[]
  pos: Record<string, [number, number]>
  active?: string[]
  hot?: MachineEdge[]
  tint?: Record<string, string>
  edgeTint?: string
  width: number
  height: number
  r?: number
  labelOf?: (q: string) => string
}

type P = [number, number]
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]]
const len = (a: P) => Math.hypot(a[0], a[1]) || 1
const toward = (from: P, to: P, d: number): P => {
  const v = sub(to, from)
  const l = len(v)
  return [from[0] + (v[0] / l) * d, from[1] + (v[1] / l) * d]
}

export function Machine({
  states,
  start,
  accept,
  edges,
  pos,
  active = [],
  hot = [],
  tint = {},
  edgeTint,
  width,
  height,
  r = 20,
  labelOf = (q) => q,
}: MachineProps) {
  const id = useId().replace(/:/g, '')
  const groups = new Map<string, MachineEdge & { labels: string[] }>()
  for (const e of edges) {
    const k = `${e.from}\u0000${e.to}`
    const g = groups.get(k)
    if (!g) groups.set(k, { ...e, labels: [e.label] })
    else if (!g.labels.includes(e.label)) g.labels.push(e.label)
  }
  const isHot = (e: MachineEdge) => hot.some((h) => h.from === e.from && h.to === e.to)
  const fontSize = r < 16 ? 10 : 12
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="machine" style={{ maxWidth: width }}>
      <defs>
        {[
          ['n', C.muted],
          ['h', C.active],
          ['t', edgeTint ?? C.muted],
        ].map(([k, c]) => (
          <marker
            key={k}
            id={`${id}${k}`}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0 1L10 5L0 9z" fill={c} />
          </marker>
        ))}
      </defs>
      {[...groups.values()].map((e) => {
        const a = pos[e.from]
        const b = pos[e.to]
        if (!a || !b) return null
        const on = isHot(e)
        const stroke = on ? C.active : (edgeTint ?? C.muted)
        const marker = `url(#${id}${on ? 'h' : edgeTint ? 't' : 'n'})`
        const short = e.labels.every((l) => l.length <= 2)
        const lines = short ? [e.labels.join(', ')] : e.labels
        let d: string
        let lp: P
        if (e.from === e.to) {
          const [x, y] = a
          const s: P = [x - r * 0.6, y - r * 0.8]
          const t: P = [x + r * 0.6, y - r * 0.8]
          d = `M${s[0]},${s[1]} C${x - r * 1.4},${y - r * 2.6} ${x + r * 1.4},${y - r * 2.6} ${t[0]},${t[1]}`
          lp = [x, y - r * 2.1 - (e.labels.every((l) => l.length <= 2) ? 0 : 8)]
        } else {
          const back = groups.has(`${e.to}\u0000${e.from}`)
          const v = sub(b, a)
          const l = len(v)
          const n: P = [-v[1] / l, v[0] / l]
          const bend = back ? 22 : Math.abs(v[1]) < 4 && l > r * 6 ? 18 : 0
          const mid: P = [(a[0] + b[0]) / 2 + n[0] * bend, (a[1] + b[1]) / 2 + n[1] * bend]
          const s = toward(a, mid, r)
          const t = toward(b, mid, r + 1)
          d = `M${s[0]},${s[1]} Q${mid[0]},${mid[1]} ${t[0]},${t[1]}`
          const c: P = [0.25 * s[0] + 0.5 * mid[0] + 0.25 * t[0], 0.25 * s[1] + 0.5 * mid[1] + 0.25 * t[1]]
          lp = [c[0] + n[0] * 10, c[1] + n[1] * 10]
        }
        return (
          <g key={`${e.from}-${e.to}`}>
            <path d={d} fill="none" stroke={stroke} strokeWidth={on ? 2.2 : 1.3} markerEnd={marker} />
            <text
              x={lp[0]}
              y={lp[1] + 4 - (e.from === e.to ? (lines.length - 1) * 14 : ((lines.length - 1) * 14) / 2)}
              textAnchor="middle"
              className="edge-label"
              fill={on ? C.active : undefined}
              fontSize={fontSize}
            >
              {lines.map((l, i) => (
                <tspan key={i} x={lp[0]} dy={i ? 14 : 0}>
                  {l}
                </tspan>
              ))}
            </text>
          </g>
        )
      })}
      {pos[start] && (
        <path
          d={`M${pos[start][0] - r - 24},${pos[start][1]} L${pos[start][0] - r - 1},${pos[start][1]}`}
          stroke={C.muted}
          strokeWidth={1.5}
          markerEnd={`url(#${id}n)`}
        />
      )}
      {states.map((q) => {
        const p = pos[q]
        if (!p) return null
        const on = active.includes(q)
        const color = tint[q] ?? (on ? C.active : C.faint)
        return (
          <g key={q} className={`state ${on ? 'is-on' : ''}`}>
            <circle
              cx={p[0]}
              cy={p[1]}
              r={r}
              fill={on ? 'color-mix(in srgb, var(--active) 16%, var(--surface))' : C.surface}
              stroke={color}
              strokeWidth={on || tint[q] ? 2.2 : 1.5}
            />
            {accept.includes(q) && <circle cx={p[0]} cy={p[1]} r={r - 4} fill="none" stroke={color} strokeWidth={1.3} />}
            <text x={p[0]} y={p[1] + 4} textAnchor="middle" className="state-label" fontSize={fontSize}>
              {labelOf(q)}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
