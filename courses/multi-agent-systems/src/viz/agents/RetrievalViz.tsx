import { useState } from 'react'
import { fmt, gaussianSampler, norm, range, sub, type Vec } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Slider, Toggle } from '@core/viz/Figure'
import { C, Dot, Handle, Label, Plane, Segment } from '@core/viz/Plane'

const TOPICS: { name: string; center: Vec; count: number; at: Vec }[] = [
  { name: 'refunds', center: [2, 1.8], count: 8, at: [3.6, 3.4] },
  { name: 'shipping', center: [-2.6, 2], count: 7, at: [-3.4, 3.6] },
  { name: 'accounts', center: [-2.4, -2.2], count: 7, at: [-3.6, -3.7] },
  { name: 'billing', center: [2.3, -2], count: 7, at: [3.6, -3.7] },
]

const g = gaussianSampler(11)
const CHUNKS: Vec[] = [
  ...TOPICS.flatMap((t) => range(t.count).map((): Vec => [t.center[0] + 0.75 * g(), t.center[1] + 0.75 * g()])),
  [1.2, -1.2],
]
const OUTLIER = CHUNKS.length - 1

const RELEVANT = new Set([1, 2, 3, OUTLIER])
const KEYWORD = [OUTLIER, 25]
const RRF_K = 60

function rank(query: Vec, hybrid: boolean) {
  const dense = CHUNKS.map((c, i) => ({ i, d: norm(sub(c, query)) })).sort((a, b) => a.d - b.d)
  if (!hybrid) return dense.map((x) => x.i)
  const score = new Map(dense.map((x, r) => [x.i, 1 / (RRF_K + r + 1)]))
  KEYWORD.forEach((i, r) => score.set(i, score.get(i)! + 1 / (RRF_K + r + 1)))
  return [...score.entries()].sort((a, b) => b[1] - a[1]).map(([i]) => i)
}

export function RetrievalViz() {
  const [query, setQuery] = useState<Vec>([1.4, 1.2])
  const [k, setK] = useState(4)
  const [hybrid, setHybrid] = useState(false)

  const top = rank(query, hybrid).slice(0, k)
  const hits = top.filter((i) => RELEVANT.has(i)).length
  const recall = hits / RELEVANT.size
  const precision = hits / k

  return (
    <Figure
      caption="A 2D stand-in for an embedding space. Each dot is a chunk of a help-center corpus; the four aqua chunks answer the question “Can I get a refund for order SKU-4410?”. The query (black) retrieves its k nearest chunks. One relevant chunk is a billing note that mentions the order code but uses none of the refund vocabulary, so it sits far from the query. Turn on hybrid search: a keyword match on SKU-4410 pulls it into the top k."
      controls={
        <>
          <Formula>{'\\text{recall@}k = \\frac{|\\text{relevant} \\cap \\text{top-}k|}{|\\text{relevant}|}'}</Formula>
          <Slider label="k" value={k} onChange={setK} min={1} max={10} step={1} digits={0} color={C.aqua} />
          <Toggle label="Hybrid: fuse with keyword match (RRF)" checked={hybrid} onChange={setHybrid} />
          <Divider />
          <Readout label="\text{relevant retrieved}" value={`${hits} / ${RELEVANT.size}`} color={C.aqua} />
          <Readout label="\text{recall@}k" value={fmt(recall)} />
          <Readout label="\text{precision@}k" value={fmt(precision)} />
        </>
      }
    >
      <Plane x={[-5, 5]} y={[-4.4, 4.4]} grid={false} axes={false}>
        {TOPICS.map((t) => (
          <Label key={t.name} at={t.at} color={C.muted} plain>
            {t.name}
          </Label>
        ))}
        {top.map((i) => (
          <Segment key={i} from={query} to={CHUNKS[i]} color={C.muted} width={1.2} />
        ))}
        {CHUNKS.map((c, i) => (
          <Dot key={i} at={c} r={top.includes(i) ? 7 : 4.5} color={RELEVANT.has(i) ? C.aqua : C.faint} />
        ))}
        {hybrid &&
          KEYWORD.map((i) => (
            <Label key={i} at={CHUNKS[i]} dy={20} color={C.ink} plain>
              SKU-4410
            </Label>
          ))}
        <Handle at={query} onChange={setQuery} />
        <Label at={query} dy={-14} plain>
          query
        </Label>
      </Plane>
    </Figure>
  )
}
