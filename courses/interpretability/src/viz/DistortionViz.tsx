import { useMemo, useState } from 'react'
import { fmt, type Vec } from '@core/lib/math'
import { ControlLabel, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C, Dot, Plane } from '@core/viz/Plane'
import { distances, fit, isomap, neighbors, pca2, swissRoll } from '../lib/embedding'

function ranks(D: number[][]) {
  return D.map((row, i) => {
    const order = row
      .map((d, j) => [d, j])
      .filter(([, j]) => j !== i)
      .sort((a, b) => a[0] - b[0])
    const r = row.map(() => 0)
    order.forEach(([, j], idx) => (r[j] = idx + 1))
    return r
  })
}

function trust(Dhigh: number[][], Dlow: number[][], k: number) {
  const n = Dhigh.length
  const highRank = ranks(Dhigh)
  const high = neighbors(Dhigh, k).map((js) => new Set(js))
  const penalty = neighbors(Dlow, k).reduce(
    (s, js, i) => s + js.filter((j) => !high[i].has(j)).reduce((a, j) => a + highRank[i][j] - k, 0),
    0,
  )
  return 1 - (2 / (n * k * (2 * n - 3 * k - 1))) * penalty
}

const K = 8
const ISOMAP_K = 5
const N = 300
const KINDS = ['Unrolled', 'PCA', 'Isomap'] as const
type Kind = (typeof KINDS)[number]

const arcLength = (t: number) => 0.5 * (t * Math.sqrt(1 + t * t) + Math.asinh(t))

function Panel({
  coords,
  kind,
  onKind,
  selected,
  onSelect,
  status,
  shade,
}: {
  coords: Vec[]
  kind: Kind
  onKind: (k: Kind) => void
  selected: number
  onSelect: (i: number) => void
  status: (j: number) => string | undefined
  shade: (j: number) => string
}) {
  const nearest = (p: Vec) =>
    coords.reduce(
      (best, q, j) => (Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(coords[best][0] - p[0], coords[best][1] - p[1]) ? j : best),
      0,
    )
  return (
    <div className="panel">
      <Segmented options={KINDS} value={kind} onChange={onKind} />
      <Plane x={[-4.6, 4.6]} y={[-4.6, 4.6]} width={300} grid={false} axes={false} onPointerDown={(p) => onSelect(nearest(p))}>
        <rect width={300} height={300} rx={8} fill="var(--surface-2)" opacity={0.5} />
        {coords.map((p, j) => (status(j) ? null : <Dot key={j} at={p} r={3} color={shade(j)} />))}
        {coords.map((p, j) => (status(j) ? <Dot key={j} at={p} r={j === selected ? 6 : 4.5} color={status(j)} /> : null))}
      </Plane>
    </div>
  )
}

export function DistortionViz() {
  const data = useMemo(() => {
    const roll = swissRoll(N, 11)
    const high = distances(roll.map((p) => p.x))
    const tMin = Math.min(...roll.map((p) => p.t))
    const tMax = Math.max(...roll.map((p) => p.t))
    const embeddings: Record<Kind, Vec[]> = {
      Unrolled: fit(roll.map((p) => [arcLength(p.t), p.h])),
      PCA: fit(pca2(roll.map((p) => p.x))),
      Isomap: fit(isomap(high, ISOMAP_K)),
    }
    const stats = Object.fromEntries(
      KINDS.map((kind) => {
        const low = distances(embeddings[kind])
        return [kind, { low, nb: neighbors(low, K), trust: trust(high, low, K), cont: trust(low, high, K) }]
      }),
    ) as Record<Kind, { low: number[][]; nb: number[][]; trust: number; cont: number }>
    return { roll, embeddings, stats, highNb: neighbors(high, K), shade: roll.map((p) => (p.t - tMin) / (tMax - tMin)) }
  }, [])
  const [left, setLeft] = useState<Kind>('Unrolled')
  const [right, setRight] = useState<Kind>('PCA')
  const [selected, setSelected] = useState(40)

  const trueSet = new Set(data.highNb[selected])
  const statusIn = (kind: Kind) => {
    const lowSet = new Set(data.stats[kind].nb[selected])
    return (j: number) => {
      if (j === selected) return C.ink
      if (trueSet.has(j) && lowSet.has(j)) return C.aqua
      if (lowSet.has(j)) return C.orange
      if (trueSet.has(j)) return C.violet
      return undefined
    }
  }
  const shade = (j: number) => `color-mix(in srgb, var(--c1) ${20 + 55 * data.shade[j]}%, var(--surface))`
  const counts = (kind: Kind) => {
    const lowSet = new Set(data.stats[kind].nb[selected])
    const kept = data.highNb[selected].filter((j) => lowSet.has(j)).length
    return { kept, wrong: K - kept }
  }
  const overlap = (kind: Kind) =>
    data.highNb.reduce((s, js, i) => s + js.filter((j) => data.stats[kind].nb[i].includes(j)).length, 0) / (N * K)

  return (
    <Figure
      caption="A Swiss roll: 300 points on a rolled-up sheet in 3D, shaded light to dark along the roll. Each panel is a different 2D picture of it. Click any point: it turns black, and its 8 true nearest neighbours in 3D light up. Aqua = still a neighbour in this picture. Orange = a false neighbour the picture glued on. Violet = a true neighbour the picture tore away."
      controls={
        <>
          <ControlLabel>Left | right panel</ControlLabel>
          <Readout label="\text{kept}" value={`${counts(left).kept} | ${counts(right).kept}`} color={C.aqua} />
          <Readout label="\text{glued on (false)}" value={`${counts(left).wrong} | ${counts(right).wrong}`} color={C.orange} />
          <Readout label="\text{torn away (missing)}" value={`${counts(left).wrong} | ${counts(right).wrong}`} color={C.violet} />
          <hr className="controls-divider" />
          <ControlLabel>Whole picture, all points</ControlLabel>
          <Readout label="\text{neighbours kept}" value={`${fmt(overlap(left) * 100, 0)}% | ${fmt(overlap(right) * 100, 0)}%`} />
          <Readout label="\text{trustworthiness } T" value={`${fmt(data.stats[left].trust)} | ${fmt(data.stats[right].trust)}`} />
          <Readout label="\text{continuity } C" value={`${fmt(data.stats[left].cont)} | ${fmt(data.stats[right].cont)}`} />
        </>
      }
    >
      <div className="panels">
        <Panel
          coords={data.embeddings[left]}
          kind={left}
          onKind={setLeft}
          selected={selected}
          onSelect={setSelected}
          status={statusIn(left)}
          shade={shade}
        />
        <Panel
          coords={data.embeddings[right]}
          kind={right}
          onKind={setRight}
          selected={selected}
          onSelect={setSelected}
          status={statusIn(right)}
          shade={shade}
        />
      </div>
    </Figure>
  )
}
