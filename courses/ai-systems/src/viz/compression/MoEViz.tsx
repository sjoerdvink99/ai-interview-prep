import { useMemo, useState } from 'react'
import { fmt, gaussianSampler, range } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Slider, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const E = 8
const T = 32
const SHARED = 1.63
const EXPERT = 5.63
const POPULARITY = [1.1, 0.7, 0.35, 0, 0, -0.35, -0.7, -1.1]
const sample = gaussianSampler(9)
const LOGITS = range(T).map(() => POPULARITY.map((p) => p + 0.8 * sample()))
const W = 460
const COL = W / E
const BOX = 7
const BASE = 236

const topK = (scores: number[], k: number) =>
  scores
    .map((s, e) => [s, e])
    .sort((a, b) => b[0] - a[0])
    .slice(0, k)
    .map(([, e]) => e)

const loadsOf = (bias: number[], k: number) =>
  LOGITS.reduce(
    (load, row) => {
      topK(
        row.map((s, e) => s + bias[e]),
        k,
      ).forEach((e) => load[e]++)
      return load
    },
    range(E).map(() => 0),
  )

function balancingBias(k: number) {
  return range(200).reduce(
    (bias) => {
      const load = loadsOf(bias, k)
      const mean = (T * k) / E
      return bias.map((b, e) => b + 0.02 * Math.sign(mean - load[e]))
    },
    range(E).map(() => 0),
  )
}

export function MoEViz() {
  const [k, setK] = useState(2)
  const [capacityFactor, setCapacityFactor] = useState(1.25)
  const [balanced, setBalanced] = useState(false)
  const bias = useMemo(() => (balanced ? balancingBias(k) : range(E).map(() => 0)), [balanced, k])
  const load = loadsOf(bias, k)
  const capacity = Math.ceil((capacityFactor * T * k) / E)
  const dropped = load.reduce((s, l) => s + Math.max(0, l - capacity), 0)

  return (
    <Figure
      caption="32 tokens, each sent by the router to its top-k of 8 experts. Each square is one token assigned to that expert. The dashed line is the expert’s capacity; tokens above it (rose) are dropped or must wait. Popular experts overflow while others idle, unless the router is pushed toward balance."
      controls={
        <>
          <Formula>{'\\text{capacity} = \\left\\lceil c \\cdot \\frac{T k}{E} \\right\\rceil'}</Formula>
          <Slider label="k \text{ (experts per token)}" value={k} onChange={setK} min={1} max={4} step={1} digits={0} color={C.blue} />
          <Slider
            label="c \text{ (capacity factor)}"
            value={capacityFactor}
            onChange={setCapacityFactor}
            min={1}
            max={2}
            step={0.25}
            digits={2}
          />
          <Toggle label="Load-balancing bias" checked={balanced} onChange={setBalanced} />
          <Divider />
          <Readout label="\text{capacity per expert}" value={capacity} />
          <Readout label="\text{dropped assignments}" value={`${dropped} of ${T * k}`} color={C.rose} />
          <Readout label="\text{max / mean load}" value={fmt(Math.max(...load) / ((T * k) / E), 2)} />
          <Readout label="\text{total params}" value={`${fmt(SHARED + E * EXPERT, 1)}B`} color={C.orange} />
          <Readout label="\text{active params}" value={`${fmt(SHARED + k * EXPERT, 1)}B`} color={C.blue} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${BASE + 22}`}>
        {range(E).map((e) => (
          <g key={e}>
            {range(load[e]).map((i) => (
              <rect
                key={i}
                x={e * COL + COL / 2 - 16}
                y={BASE - (i + 1) * BOX}
                width={32}
                height={BOX - 1.5}
                rx={1.5}
                fill={i < capacity ? C.blue : C.rose}
              />
            ))}
            <text className="bar-label" x={e * COL + COL / 2} y={BASE + 16} textAnchor="middle">
              {`E${e + 1}`}
            </text>
          </g>
        ))}
        <line x1={0} x2={W} y1={BASE - capacity * BOX} y2={BASE - capacity * BOX} stroke={C.muted} strokeDasharray="5 4" />
        <line x1={0} x2={W} y1={BASE} y2={BASE} stroke={C.faint} />
      </svg>
    </Figure>
  )
}
