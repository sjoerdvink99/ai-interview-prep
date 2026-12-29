import { useState } from 'react'
import { fmt } from '@core/lib/math'
import { Figure, Formula, Readout, Slider, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type Kind = 'input' | 'feature' | 'error' | 'output'

interface Node {
  id: string
  label: string
  layer: number
  row: number
  kind: Kind
}

const NODES: Node[] = [
  { id: 'inDallas', label: '“Dallas”', layer: 0, row: 0, kind: 'input' },
  { id: 'inCapital', label: '“capital”', layer: 0, row: 1, kind: 'input' },
  { id: 'inState', label: '“state”', layer: 0, row: 2, kind: 'input' },
  { id: 'dallas', label: 'Dallas', layer: 1, row: 0, kind: 'feature' },
  { id: 'capital', label: 'say a capital', layer: 1, row: 1, kind: 'feature' },
  { id: 'state', label: 'US state', layer: 1, row: 2, kind: 'feature' },
  { id: 'texas', label: 'Texas', layer: 2, row: 0, kind: 'feature' },
  { id: 'california', label: 'California', layer: 2, row: 1, kind: 'feature' },
  { id: 'sports', label: 'sports team', layer: 2, row: 2, kind: 'feature' },
  { id: 'err2', label: 'error', layer: 2, row: 3, kind: 'error' },
  { id: 'austin', label: 'say Austin', layer: 3, row: 0, kind: 'feature' },
  { id: 'sacramento', label: 'say Sacramento', layer: 3, row: 1, kind: 'feature' },
  { id: 'capcity', label: 'say a capital city', layer: 3, row: 2, kind: 'feature' },
  { id: 'err3', label: 'error', layer: 3, row: 3, kind: 'error' },
  { id: 'outAustin', label: 'Austin', layer: 4, row: 0.5, kind: 'output' },
  { id: 'outSacramento', label: 'Sacramento', layer: 4, row: 1.5, kind: 'output' },
]

const EDGES: [string, string, number][] = [
  ['inDallas', 'dallas', 1],
  ['inCapital', 'capital', 0.9],
  ['inState', 'state', 0.8],
  ['inCapital', 'state', 0.2],
  ['dallas', 'texas', 0.9],
  ['state', 'texas', 0.3],
  ['dallas', 'sports', 0.5],
  ['texas', 'austin', 1],
  ['texas', 'sacramento', -0.3],
  ['california', 'sacramento', 1],
  ['capital', 'austin', 0.4],
  ['capital', 'sacramento', 0.4],
  ['capital', 'capcity', 0.8],
  ['err2', 'austin', 0.15],
  ['austin', 'outAustin', 1.2],
  ['sacramento', 'outSacramento', 1.2],
  ['capcity', 'outAustin', 0.5],
  ['capcity', 'outSacramento', 0.5],
  ['sports', 'outAustin', -0.2],
  ['err3', 'outAustin', 0.1],
  ['dallas', 'outAustin', 0.1],
]

const ORDER = [...NODES].sort((a, b) => a.layer - b.layer)

function run(keep: (e: [string, string, number]) => boolean, overrides: Record<string, number>) {
  const a: Record<string, number> = {}
  for (const n of ORDER) {
    if (n.id in overrides) a[n.id] = overrides[n.id]
    else if (n.kind === 'input' || n.kind === 'error') a[n.id] = 1
    else a[n.id] = EDGES.filter((e) => e[1] === n.id && keep(e)).reduce((s, [src, , w]) => s + a[src] * w, 0)
  }
  return a
}

const [W, H] = [660, 330]
const X = (layer: number) => 62 + layer * 134
const Y = (row: number) => 34 + row * 78
const [NW, NH] = [112, 32]

export function AttributionGraphViz() {
  const [threshold, setThreshold] = useState(0)
  const [suppressed, setSuppressed] = useState<string[]>([])
  const [swap, setSwap] = useState(false)
  const base = run(() => true, {})
  const overrides: Record<string, number> = Object.fromEntries(suppressed.map((id) => [id, 0]))
  if (swap) Object.assign(overrides, { texas: 0, california: base.texas })
  const full = run(() => true, overrides)
  const attribution = (e: [string, string, number]) => full[e[0]] * e[2]
  const kept = (e: [string, string, number]) => Math.abs(attribution(e)) >= threshold && Math.abs(attribution(e)) > 1e-9
  const pruned = run(kept, overrides)
  const live = EDGES.filter((e) => Math.abs(attribution(e)) > 1e-9)
  const top = full.outAustin >= full.outSacramento ? 'outAustin' : 'outSacramento'
  const node = (id: string) => NODES.find((n) => n.id === id)!
  const toggle = (id: string) => setSuppressed(suppressed.includes(id) ? suppressed.filter((s) => s !== id) : [...suppressed, id])

  return (
    <Figure
      caption="A toy attribution graph for “the capital of the state containing Dallas is …”, read left to right. Each box is a feature; the small number above it is how strongly it is active, and a stronger blue means more active. Edge width is the attribution, activation × weight: blue edges push the next feature up, orange push it down. Dashed boxes are error nodes. Click a feature to switch it off, or swap Texas for California, and watch the two output scores."
      controls={
        <>
          <Formula>{'\\text{attr}(i \\to j) = a_i\\, w_{ij}'}</Formula>
          <Slider
            label="\text{prune } |a_i w_{ij}| <"
            value={threshold}
            onChange={setThreshold}
            min={0}
            max={1}
            step={0.02}
            digits={2}
            color={C.violet}
          />
          <Readout label="\text{edges kept}" value={`${live.filter(kept).length} / ${live.length}`} />
          <Readout label="\text{retained}" value={`${fmt((100 * pruned[top]) / (full[top] || 1), 0)}%`} />
          <Toggle label="Swap Texas → California" checked={swap} onChange={setSwap} />
          <Readout label="\text{logit(Austin)}" value={fmt(full.outAustin)} color={C.blue} />
          <Readout label="\text{logit(Sacramento)}" value={fmt(full.outSacramento)} color={C.aqua} />
          {(suppressed.length > 0 || swap) && (
            <button
              className="chip"
              onClick={() => {
                setSuppressed([])
                setSwap(false)
              }}
            >
              Reset interventions
            </button>
          )}
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        {EDGES.filter(kept).map((e) => {
          const [s, t] = [node(e[0]), node(e[1])]
          const [x1, y1, x2, y2] = [X(s.layer) + NW / 2, Y(s.row), X(t.layer) - NW / 2, Y(t.row)]
          const mid = (x1 + x2) / 2
          const value = attribution(e)
          return (
            <path
              key={e[0] + e[1]}
              d={`M${x1},${y1} C${mid},${y1} ${mid},${y2} ${x2},${y2}`}
              fill="none"
              stroke={value > 0 ? C.blue : C.orange}
              strokeWidth={Math.max(1, Math.abs(value) * 4)}
              strokeOpacity={0.55}
            />
          )
        })}
        {NODES.map((n) => {
          const off = suppressed.includes(n.id) || (swap && n.id === 'texas')
          const strength = Math.min(1, Math.abs(full[n.id]) / 1.6)
          const clickable = n.kind === 'feature'
          const fill =
            n.kind === 'error'
              ? 'var(--surface-2)'
              : n.kind === 'output'
                ? `color-mix(in srgb, ${n.id === top ? C.blue : C.faint} ${n.id === top ? 22 : 30}%, var(--surface))`
                : `color-mix(in srgb, var(--c1) ${Math.round(strength * 28)}%, var(--surface))`
          return (
            <g
              key={n.id}
              onClick={clickable ? () => toggle(n.id) : undefined}
              style={{ cursor: clickable ? 'pointer' : undefined }}
              opacity={off ? 0.45 : 1}
            >
              <rect
                x={X(n.layer) - NW / 2}
                y={Y(n.row) - NH / 2}
                width={NW}
                height={NH}
                rx={n.kind === 'input' ? 16 : 8}
                fill={fill}
                stroke={off ? C.orange : n.kind === 'error' ? C.muted : 'var(--line)'}
                strokeDasharray={off || n.kind === 'error' ? '4 3' : undefined}
                strokeWidth={off ? 1.5 : 1}
              />
              <text
                x={X(n.layer)}
                y={Y(n.row) + 4}
                textAnchor="middle"
                fontSize={12}
                fill="var(--ink)"
                fontStyle={n.kind === 'error' ? 'italic' : undefined}
              >
                {n.label}
              </text>
              {n.kind !== 'input' && (
                <text
                  x={X(n.layer) + NW / 2 - 4}
                  y={Y(n.row) - NH / 2 - 4}
                  textAnchor="end"
                  fontSize={10}
                  fill="var(--muted)"
                  fontFamily="var(--mono)"
                >
                  {fmt(full[n.id], 2)}
                </text>
              )}
            </g>
          )
        })}
        {['tokens', 'layer 1', 'layer 2', 'layer 3', 'output'].map((t, i) => (
          <text key={t} className="viz-text" x={X(i)} y={H - 6} textAnchor="middle">
            {t}
          </text>
        ))}
      </svg>
    </Figure>
  )
}
