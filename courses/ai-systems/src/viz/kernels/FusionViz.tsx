import { useState } from 'react'
import { fmtBytes, H100 } from '../../lib/hardware'
import { fmt } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Slider, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const D = 8192
const OPS = [
  { name: 'bias', reads: 1 },
  { name: 'GELU', reads: 1 },
  { name: 'scale', reads: 1 },
  { name: 'residual', reads: 2 },
]
const W = 460
const ROW = 34

export function FusionViz() {
  const [on, setOn] = useState(OPS.map(() => true))
  const [logTokens, setLogTokens] = useState(13)
  const tokens = 2 ** logTokens
  const tensor = tokens * D * 2
  const active = OPS.filter((_, i) => on[i])
  const unfused = active.map((o) => (o.reads + 1) * tensor)
  const fused = active.length ? (1 + (on[3] ? 1 : 0) + 1) * tensor : 0
  const total = unfused.reduce((s, b) => s + b, 0)
  const scale = (W - 90) / Math.max(5 * tensor, total)
  const micros = (bytes: number) => (bytes / (H100.bandwidthTBs * 1e12)) * 1e6
  const starts = unfused.map((_, i) => 90 + unfused.slice(0, i).reduce((s, b) => s + b, 0) * scale)

  return (
    <Figure
      caption="Each bar is bytes moved between HBM and the chip. Unfused, every operation reads its input from HBM and writes its output back. Fused, the data is read once, all operations run in registers, and the result is written once. Since these operations are memory-bound, time is proportional to bar length."
      controls={
        <>
          <Formula>{'t \\approx \\frac{\\text{bytes}}{\\beta}'}</Formula>
          {OPS.map((o, i) => (
            <Toggle key={o.name} label={o.name} checked={on[i]} onChange={(v) => setOn(on.map((b, j) => (j === i ? v : b)))} />
          ))}
          <Slider label="\log_2 \text{ tokens}" value={logTokens} onChange={setLogTokens} min={10} max={16} step={1} digits={0} />
          <Divider />
          <Readout label="\text{tensor } (\text{tokens} \times 8192)" value={fmtBytes(tensor)} />
          <Readout label="\text{unfused}" value={`${fmt(micros(total), 0)} µs`} color={C.orange} />
          <Readout label="\text{fused}" value={`${fmt(micros(fused), 0)} µs`} color={C.blue} />
          <Readout label="\text{speedup}" value={fused ? `${fmt(total / fused, 1)}×` : '–'} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${ROW * 2 + 40}`}>
        <text className="viz-text" x={0} y={ROW / 2 + 16}>
          unfused
        </text>
        {active.map((o, i) => {
          const w = unfused[i] * scale
          return (
            <g key={o.name}>
              <rect x={starts[i]} y={12} width={Math.max(w - 2, 0)} height={ROW - 6} rx={4} fill={C.orange} fillOpacity={0.35 + 0.15 * i} />
              <text className="viz-text" x={starts[i] + w / 2} y={12 + ROW / 2} textAnchor="middle" fill={C.ink}>
                {o.name}
              </text>
            </g>
          )
        })}
        <text className="viz-text" x={0} y={ROW * 1.5 + 32}>
          fused
        </text>
        {fused > 0 && <rect x={90} y={ROW + 28} width={fused * scale - 2} height={ROW - 6} rx={4} fill={C.blue} />}
        <text className="viz-text" x={90} y={ROW * 2 + 36}>
          {`unfused ${fmtBytes(total)} · fused ${fmtBytes(fused)}`}
        </text>
      </svg>
    </Figure>
  )
}
