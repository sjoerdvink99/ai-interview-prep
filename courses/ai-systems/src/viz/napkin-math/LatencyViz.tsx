import { useState } from 'react'
import { fmtBytes } from '../../lib/hardware'
import { Divider, Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const LINKS = [
  { name: 'HBM (H100)', latency: 3.5e-7, bandwidth: 3.35e12 },
  { name: 'NVLink (one way)', latency: 3e-6, bandwidth: 4.5e11 },
  { name: 'PCIe 5 x16', latency: 2e-6, bandwidth: 6.4e10 },
  { name: 'InfiniBand NDR', latency: 5e-6, bandwidth: 5e10 },
  { name: 'NVMe SSD', latency: 1e-4, bandwidth: 7e9 },
  { name: '100 Gb Ethernet', latency: 1e-4, bandwidth: 1.25e10 },
  { name: 'Cross-country', latency: 3.5e-2, bandwidth: 1.25e8 },
]

const W = 460
const LEFT = 128
const ROW = 34
const T: [number, number] = [-7, 3]

const fmtTime = (s: number) =>
  s < 1e-3
    ? `${(s * 1e6).toPrecision(3)} µs`
    : s < 1
      ? `${(s * 1e3).toPrecision(3)} ms`
      : s < 120
        ? `${s.toPrecision(3)} s`
        : `${(s / 60).toPrecision(3)} min`

export function LatencyViz() {
  const [logBytes, setLogBytes] = useState(6)
  const bytes = 10 ** logBytes
  const x = (t: number) => LEFT + ((Math.log10(t) - T[0]) / (T[1] - T[0])) * (W - LEFT)
  const rows = LINKS.map((l) => ({ ...l, total: l.latency + bytes / l.bandwidth, half: l.latency * l.bandwidth }))
  const height = rows.length * ROW + 30

  return (
    <Figure
      caption="Each bar is the time to move one message over one link, on a log scale from 0.1 µs to 1000 s. Grey means latency dominates (the message is smaller than the link’s break-even size); violet means bandwidth dominates. Slide the message size and watch the links flip one by one."
      controls={
        <>
          <Formula>{'t = \\alpha + \\frac{n}{\\beta}'}</Formula>
          <Slider
            label="\log_{10} n \text{ (bytes)}"
            value={logBytes}
            onChange={setLogBytes}
            min={2}
            max={11}
            step={0.1}
            digits={1}
            color={C.violet}
          />
          <Readout label="n" value={fmtBytes(bytes)} />
          <Divider />
          {rows.slice(0, 4).map((r) => (
            <Readout key={r.name} label={`n_{1/2}\\ \\text{${r.name.split(' ')[0]}}`} value={fmtBytes(r.half)} color={C.muted} />
          ))}
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${height}`}>
        {[-6, -3, 0, 3].map((k) => (
          <g key={k}>
            <line x1={x(10 ** k)} x2={x(10 ** k)} y1={0} y2={height - 22} stroke="var(--grid)" />
            <text className="viz-text" x={x(10 ** k)} y={height - 6} textAnchor="middle">
              {k === -6 ? '1 µs' : k === -3 ? '1 ms' : k === 0 ? '1 s' : '1000 s'}
            </text>
          </g>
        ))}
        {rows.map((r, i) => {
          const latencyBound = r.latency > bytes / r.bandwidth
          const y = i * ROW + 6
          return (
            <g key={r.name}>
              <text className="viz-text" x={0} y={y + 16}>
                {r.name}
              </text>
              <rect x={LEFT} y={y + 4} width={Math.max(2, x(r.total) - LEFT)} height={16} rx={4} fill={latencyBound ? C.muted : C.violet} />
              <text className="viz-word" x={Math.min(x(r.total) + 6, W - 62)} y={y + 16} fill={C.ink}>
                {fmtTime(r.total)}
              </text>
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
