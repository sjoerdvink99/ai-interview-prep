import type { Tree } from '../lib/grammar'

interface Placed {
  t: Tree
  x: number
  y: number
  w: number
  kids: Placed[]
}

const CHAR = 7.4
const width = (t: Tree) => Math.max(26, t.label.length * CHAR + 14)

const GAP = 10

function measure(t: Tree): number {
  const kids = t.children ?? []
  const span = kids.reduce((sum, c) => sum + measure(c), 0) + GAP * Math.max(0, kids.length - 1)
  return Math.max(width(t), span)
}

function place(t: Tree, depth: number, left: number): Placed {
  const w = width(t)
  const span = measure(t)
  if (!t.children?.length) return { t, x: left + span / 2, y: depth, w, kids: [] }
  const sizes = t.children.map(measure)
  const total = sizes.reduce((a, b) => a + b, 0) + GAP * (sizes.length - 1)
  let cursor = left + (span - total) / 2
  const kids = t.children.map((c, i) => {
    const p = place(c, depth + 1, cursor)
    cursor += sizes[i] + GAP
    return p
  })
  return { t, x: (kids[0].x + kids[kids.length - 1].x) / 2, y: depth, w, kids }
}

const flat = (p: Placed): Placed[] => [p, ...p.kids.flatMap(flat)]

export function TreeView({
  tree,
  levelGap = 52,
  showYield = false,
  maxWidth = 640,
}: {
  tree: Tree
  levelGap?: number
  showYield?: boolean
  maxWidth?: number
}) {
  const root = place(tree, 0, 0)
  const nodes = flat(root)
  const minX = Math.min(...nodes.map((n) => n.x - n.w / 2)) - 4
  const maxX = Math.max(...nodes.map((n) => n.x + n.w / 2)) + 4
  const depth = Math.max(...nodes.map((n) => n.y))
  const leaves = nodes.filter((n) => !n.kids.length && n.t.kind !== 'nt')
  const H = depth * levelGap + 34 + (showYield ? 40 : 0)
  const W = maxX - minX
  return (
    <svg className="tree" viewBox={`${minX} -2 ${W} ${H}`} style={{ maxWidth: Math.min(maxWidth, W * 1.25) }}>
      {nodes.flatMap((n) =>
        n.kids.map((k, i) => (
          <line key={`${n.x}-${n.y}-${i}`} x1={n.x} y1={n.y * levelGap + 26} x2={k.x} y2={k.y * levelGap + 4} className="tree-edge" />
        )),
      )}
      {showYield &&
        leaves.map((n, i) => (
          <line key={`y${i}`} x1={n.x} y1={n.y * levelGap + 28} x2={n.x} y2={depth * levelGap + 50} className="tree-yield-line" />
        ))}
      {nodes.map((n, i) => (
        <g key={i} className={`tree-node kind-${n.t.kind ?? 'node'} ${n.t.tone ? `tone-${n.t.tone}` : ''}`}>
          <rect x={n.x - n.w / 2} y={n.y * levelGap + 2} width={n.w} height={24} rx={n.t.kind === 'nt' ? 12 : 6} />
          <text x={n.x} y={n.y * levelGap + 18.5} textAnchor="middle">
            {n.t.label}
          </text>
        </g>
      ))}
      {showYield && (
        <text x={(minX + maxX) / 2} y={depth * levelGap + 66} textAnchor="middle" className="tree-yield">
          yield:{' '}
          {leaves
            .map((n) => n.t.label)
            .filter((l) => l !== 'ε')
            .join(' ') || 'ε'}
        </text>
      )}
    </svg>
  )
}
