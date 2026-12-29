import { useMemo, useState } from 'react'
import { fmt, range, seeded } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const W = 460
const SERVICE = 0.2
const SAMPLES = 2000
const BINS = 40
const MAX_T = 3
const OUT_TOKENS = 200
const STRIP = 64
const TOP = STRIP + 46
const H = 300
const PLOT = H - TOP - 24

const rand = seeded(11)
const draws = range(SAMPLES).map(() => [rand(), rand(), rand()])

const quantile = (sorted: number[], q: number) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))]

export function LatencyViz() {
  const [load, setLoad] = useState(0.5)
  const [slo, setSlo] = useState(1)
  const [tpot, setTpot] = useState(30)

  const ttft = useMemo(
    () => draws.map(([a, b, c]) => SERVICE * (0.5 + a) + (b < load ? (-Math.log(1 - c) * SERVICE) / (1 - load) : 0)).sort((x, y) => x - y),
    [load],
  )
  const p50 = quantile(ttft, 0.5)
  const p99 = quantile(ttft, 0.99)
  const within = ttft.filter((t) => t <= slo).length / SAMPLES
  const counts = range(BINS).map(() => 0)
  ttft.forEach((t) => counts[Math.min(BINS - 1, Math.floor((t / MAX_T) * BINS))]++)
  const peak = Math.max(...counts)
  const sx = (t: number) => (Math.min(t, MAX_T) / MAX_T) * W
  const binW = W / BINS

  const e2e = p50 + ((OUT_TOKENS - 1) * tpot) / 1000
  const tx = (t: number) => (t / e2e) * W
  const wait = Math.max(0, p50 - SERVICE)

  return (
    <Figure
      caption="Top: one median request. It waits in the queue, the prompt is processed (prefill), and the first token appears at TTFT; then a new token arrives every TPOT. Bottom: TTFT for 2,000 requests at the chosen load. Bars past the SLO line (rose) are requests that missed it. Raise the load and watch the median creep up while the p99 runs away."
      controls={
        <>
          <Formula>{'T_{\\text{e2e}} = \\text{TTFT} + (n - 1)\\,\\text{TPOT}'}</Formula>
          <Slider label="\text{load } \rho" value={load} onChange={setLoad} min={0.1} max={0.95} step={0.01} digits={2} color={C.blue} />
          <Slider label="\text{TTFT SLO (s)}" value={slo} onChange={setSlo} min={0.2} max={3} step={0.1} color={C.rose} />
          <Slider label="\text{TPOT (ms)}" value={tpot} onChange={setTpot} min={10} max={60} step={1} digits={0} />
          <Divider />
          <Readout label="\text{TTFT p50}" value={`${fmt(p50)} s`} color={C.blue} />
          <Readout label="\text{TTFT p99}" value={`${fmt(p99)} s`} color={C.rose} />
          <Readout label="\text{within SLO}" value={`${(within * 100).toFixed(1)}%`} />
          <Readout label={`T_{\\text{e2e}},\\ n = ${OUT_TOKENS}`} value={`${fmt(e2e, 1)} s`} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        <rect x={0} y={18} width={tx(wait)} height={20} rx={3} fill={C.faint} />
        <rect x={tx(wait)} y={18} width={Math.max(1, tx(p50) - tx(wait))} height={20} rx={3} fill={C.blue} />
        {range(OUT_TOKENS).map((k) => (
          <line
            key={k}
            x1={tx(p50 + (k * tpot) / 1000)}
            x2={tx(p50 + (k * tpot) / 1000)}
            y1={20}
            y2={36}
            stroke={C.ink}
            strokeWidth={1}
            opacity={0.6}
          />
        ))}
        <text className="viz-text" x={0} y={12}>
          queue
        </text>
        <text className="viz-text" x={Math.max(tx(wait) + 2, 52)} y={12} fill={C.blue}>
          prefill
        </text>
        <text className="viz-text" x={W} y={12} textAnchor="end">
          {`${OUT_TOKENS} tokens, one every TPOT`}
        </text>
        <line x1={0} x2={tx(p50)} y1={48} y2={48} stroke={C.blue} strokeWidth={1.5} />
        <line x1={tx(p50)} x2={tx(p50)} y1={42} y2={54} stroke={C.blue} strokeWidth={1.5} />
        <text className="viz-text" x={tx(p50) + 4} y={58} fill={C.blue}>
          TTFT
        </text>
        <line x1={0} x2={W} y1={STRIP + 14} y2={STRIP + 14} stroke={C.faint} />
        {counts.map((n, i) => (
          <rect
            key={i}
            x={i * binW + 1}
            y={TOP + PLOT - (n / peak) * PLOT}
            width={binW - 2}
            height={(n / peak) * PLOT}
            rx={2}
            fill={(i + 0.5) * (MAX_T / BINS) > slo ? C.rose : C.blue}
            opacity={0.75}
          />
        ))}
        {[
          { t: p50, label: 'p50', color: C.blue, dy: 0 },
          { t: p99, label: 'p99', color: C.rose, dy: 14 },
        ].map((m) => (
          <g key={m.label}>
            <line x1={sx(m.t)} x2={sx(m.t)} y1={TOP - 4} y2={TOP + PLOT} stroke={m.color} strokeWidth={2} />
            <text className="viz-word" x={sx(m.t) + 4} y={TOP + 6 + m.dy} fill={m.color}>
              {m.t > MAX_T ? `${m.label} ${fmt(m.t, 1)}s →` : m.label}
            </text>
          </g>
        ))}
        <line x1={sx(slo)} x2={sx(slo)} y1={TOP - 10} y2={TOP + PLOT} stroke={C.ink} strokeWidth={1.5} strokeDasharray="4 4" />
        <text className="viz-text" x={sx(slo)} y={TOP - 14} textAnchor="middle">
          SLO
        </text>
        <line x1={0} x2={W} y1={TOP + PLOT} y2={TOP + PLOT} stroke={C.faint} />
        {range(4).map((k) => (
          <text key={k} className="bar-label" x={sx(k)} y={H - 6} textAnchor={k ? (k === 3 ? 'end' : 'middle') : 'start'}>
            {k === 3 ? '≥3 s' : `${k} s`}
          </text>
        ))}
      </svg>
    </Figure>
  )
}
