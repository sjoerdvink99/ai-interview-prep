import { useState } from 'react'
import { fmt, sigmoid } from '@core/lib/math'
import { Figure, Formula, Readout, Slider, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type NodeId = 'x' | 'w' | 'b' | 'z' | 'a' | 'L' | 't'

const POS: Record<NodeId, [number, number]> = {
  x: [60, 45],
  w: [60, 150],
  b: [60, 255],
  z: [250, 150],
  a: [440, 150],
  t: [440, 255],
  L: [630, 150],
}

const EDGES: [NodeId, NodeId][] = [
  ['x', 'z'],
  ['w', 'z'],
  ['b', 'z'],
  ['z', 'a'],
  ['a', 'L'],
  ['t', 'L'],
]

const [W, H] = [70, 44]

const TEXT = {
  name: { fontFamily: "'KaTeX_Math', Georgia, serif", fontStyle: 'italic', fontSize: 18, fill: 'var(--ink)' },
  mono: { fontFamily: 'var(--mono)', fontSize: 13, fill: 'var(--muted)' },
  op: { fontSize: 14, fill: 'var(--muted)' },
}

function Edge({ from, to, label, active }: { from: NodeId; to: NodeId; label?: string; active: boolean }) {
  const [x1, y1] = POS[from]
  const [x2, y2] = POS[to]
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy)
  const [ux, uy] = [dx / len, dy / len]
  const startT = Math.min(W / 2 / Math.abs(ux || 1e-9), H / 2 / Math.abs(uy || 1e-9))
  const [sx, sy, ex, ey] = [x1 + ux * startT, y1 + uy * startT, x2 - ux * (startT + 4), y2 - uy * (startT + 4)]
  const color = active ? C.orange : C.faint
  return (
    <g>
      <line x1={sx} y1={sy} x2={ex} y2={ey} stroke={color} strokeWidth={active ? 2 : 1.5} />
      <path d={`M${ex + ux * 4},${ey + uy * 4} l${-ux * 8 - uy * 4},${-uy * 8 + ux * 4} l${uy * 8},${-ux * 8} Z`} fill={color} />
      {label && (
        <text
          style={{ ...TEXT.mono, fill: C.orange, paintOrder: 'stroke', stroke: 'var(--surface)', strokeWidth: 4 }}
          x={(sx + ex) / 2 + uy * 16}
          y={(sy + ey) / 2 - ux * 12 + 4}
          textAnchor="middle"
        >
          {label}
        </text>
      )}
    </g>
  )
}

function Node({ id, name, value, grad }: { id: NodeId; name: string; value: number; grad?: number }) {
  const [x, y] = POS[id]
  return (
    <g>
      <rect
        x={x - W / 2}
        y={y - H / 2}
        width={W}
        height={H}
        rx={9}
        fill="var(--surface)"
        stroke={id === 'L' ? C.blue : C.faint}
        strokeWidth={1.5}
      />
      <text style={TEXT.name} x={x} y={y - 4} textAnchor="middle">
        {name}
      </text>
      <text style={TEXT.mono} x={x} y={y + 14} textAnchor="middle">
        {fmt(value)}
      </text>
      {grad !== undefined && (
        <text style={{ ...TEXT.mono, fill: C.orange }} x={x} y={y + H / 2 + 16} textAnchor="middle">
          {fmt(grad)}
        </text>
      )}
    </g>
  )
}

export function ChainViz({ backward: initial = false }: { backward?: boolean }) {
  const [x, setX] = useState(1.5)
  const [w, setW] = useState(0.8)
  const [b, setB] = useState(-0.5)
  const [t, setT] = useState(1)
  const [backward, setBackward] = useState(initial)

  const z = w * x + b
  const a = sigmoid(z)
  const L = (a - t) ** 2
  const dLda = 2 * (a - t)
  const dadz = a * (1 - a)
  const dLdz = dLda * dadz
  const grads: Partial<Record<NodeId, number>> = { L: 1, a: dLda, z: dLdz, x: dLdz * w, w: dLdz * x, b: dLdz }
  const local: Partial<Record<string, string>> = {
    'x-z': `w = ${fmt(w)}`,
    'w-z': `x = ${fmt(x)}`,
    'b-z': '1',
    'z-a': `σ′(z) = ${fmt(dadz)}`,
    'a-L': `2(a−t) = ${fmt(dLda)}`,
  }

  return (
    <Figure
      caption={
        backward
          ? 'Orange on each edge: the local derivative of that one step. Orange under each box: ∂L/∂(that box), the gradient. Each gradient is the gradient of the next box times the local derivative of the edge between them.'
          : 'Each box shows a value computed in the forward pass, from left to right. Move the sliders and watch every box downstream update.'
      }
      controls={
        <>
          <Slider label="x\ \text{(input)}" value={x} onChange={setX} min={-2} max={2} />
          <Slider label="w\ \text{(weight)}" value={w} onChange={setW} min={-2} max={2} />
          <Slider label="b\ \text{(bias)}" value={b} onChange={setB} min={-2} max={2} />
          <Slider label="t\ \text{(target)}" value={t} onChange={setT} min={0} max={1} />
          <Toggle label="Show backward pass" checked={backward} onChange={setBackward} />
          <Readout label="L\ \text{(loss)}" value={fmt(L, 3)} color={C.blue} />
          {backward && (
            <>
              <Formula>
                {
                  '\\frac{\\partial L}{\\partial w} = \\frac{\\partial L}{\\partial a}\\frac{\\partial a}{\\partial z}\\frac{\\partial z}{\\partial w}'
                }
              </Formula>
              <Readout label="\partial L / \partial w" value={fmt(grads.w!, 3)} color={C.orange} />
              <Readout label="\partial L / \partial b" value={fmt(grads.b!, 3)} color={C.orange} />
            </>
          )}
        </>
      }
    >
      <svg viewBox="15 10 665 290">
        {EDGES.map(([from, to]) => (
          <Edge
            key={from + to}
            from={from}
            to={to}
            active={backward && from !== 't'}
            label={backward ? local[`${from}-${to}`] : undefined}
          />
        ))}
        <text style={TEXT.op} x={POS.z[0]} y={POS.z[1] - 32} textAnchor="middle">
          z = wx + b
        </text>
        <text style={TEXT.op} x={POS.a[0]} y={POS.a[1] - 32} textAnchor="middle">
          a = σ(z)
        </text>
        <text style={TEXT.op} x={POS.L[0]} y={POS.L[1] - 32} textAnchor="middle">
          L = (a − t)²
        </text>
        {(['x', 'w', 'b', 'z', 'a', 'L', 't'] as NodeId[]).map((id) => (
          <Node
            key={id}
            id={id}
            name={id}
            value={{ x, w, b, z, a, L, t }[id]}
            grad={backward && id !== 't' && id !== 'L' ? grads[id] : undefined}
          />
        ))}
      </svg>
    </Figure>
  )
}
