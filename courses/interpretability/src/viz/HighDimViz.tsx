import { useMemo, useState } from 'react'
import { fmt, gaussianSampler, range } from '@core/lib/math'
import { ControlLabel, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const DIMS = ['2', '3', '10', '100', '1000'] as const
const N = 60
const BINS = 40

function sample(d: number) {
  const g = gaussianSampler(11 + d)
  const xs = range(N).map(() => range(d).map(() => g()))
  const norms = xs.map((x) => Math.hypot(...x))
  const cos: number[] = []
  const dist: number[] = []
  for (let i = 0; i < N; i++)
    for (let j = i + 1; j < N; j++) {
      let [dp, sq] = [0, 0]
      for (let k = 0; k < d; k++) {
        dp += xs[i][k] * xs[j][k]
        sq += (xs[i][k] - xs[j][k]) ** 2
      }
      cos.push(dp / (norms[i] * norms[j]))
      dist.push(Math.sqrt(sq))
    }
  return { norms, cos, dist }
}

const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length
const std = (xs: number[]) => Math.sqrt(mean(xs.map((x) => (x - mean(xs)) ** 2)))

function Histogram({
  values,
  domain,
  color,
  title,
  ticks,
  marker,
}: {
  values: number[]
  domain: [number, number]
  color: string
  title: string
  ticks: number[]
  marker: number
}) {
  const [W, H, top, bottom] = [440, 150, 24, 20]
  const counts = range(BINS).map(() => 0)
  values.forEach((v) => {
    const b = Math.floor(((v - domain[0]) / (domain[1] - domain[0])) * BINS)
    if (b >= 0 && b < BINS) counts[b]++
  })
  const peak = Math.max(...counts, 1)
  const x = (v: number) => ((v - domain[0]) / (domain[1] - domain[0])) * W
  const slot = W / BINS
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="bars">
      <text className="viz-text" x={0} y={12}>
        {title}
      </text>
      <line x1={x(marker)} x2={x(marker)} y1={top - 4} y2={H - bottom} stroke={C.muted} strokeDasharray="3 3" />
      {counts.map((c, i) => {
        const h = (c / peak) * (H - top - bottom)
        return <rect key={i} x={i * slot + 1} y={H - bottom - h} width={slot - 2} height={h} rx={2} fill={color} />
      })}
      <line x1={0} x2={W} y1={H - bottom} y2={H - bottom} stroke={C.faint} />
      {ticks.map((t) => (
        <text key={t} className="bar-label" x={x(t)} y={H - 4} textAnchor="middle">
          {t}
        </text>
      ))}
    </svg>
  )
}

export function HighDimViz() {
  const [dim, setDim] = useState<(typeof DIMS)[number]>('2')
  const d = Number(dim)
  const { norms, cos, dist } = useMemo(() => sample(d), [d])
  const meanDist = mean(dist)
  return (
    <Figure
      caption={`${N} random vectors, every coordinate drawn from a standard normal. Top: the cosine similarity of every pair (0 = perpendicular). Bottom: every pairwise distance divided by the average distance (1 = exactly average). Switch the number of dimensions and watch both histograms collapse into a spike.`}
      controls={
        <>
          <ControlLabel>Number of dimensions d</ControlLabel>
          <Segmented options={DIMS} value={dim} onChange={setDim} />
          <Readout label="\text{spread of }\cos\theta" value={fmt(std(cos), 3)} color={C.blue} />
          <Readout label="\text{predicted } 1/\sqrt{d}" value={fmt(1 / Math.sqrt(d), 3)} />
          <Readout
            label="\text{farthest} \div \text{nearest}"
            value={`${fmt(Math.max(...dist) / Math.min(...dist), 1)}×`}
            color={C.orange}
          />
          <Readout label="\text{average length} \div \sqrt{d}" value={fmt(mean(norms) / Math.sqrt(d), 2)} />
        </>
      }
    >
      <div className="figure-stack">
        <Histogram
          values={cos}
          domain={[-1, 1]}
          color={C.blue}
          title="cosine similarity between two random vectors"
          ticks={[-1, -0.5, 0, 0.5, 1]}
          marker={0}
        />
        <Histogram
          values={dist.map((x) => x / meanDist)}
          domain={[0, 2]}
          color={C.orange}
          title="distance between two random vectors ÷ average distance"
          ticks={[0, 0.5, 1, 1.5, 2]}
          marker={1}
        />
      </div>
    </Figure>
  )
}
