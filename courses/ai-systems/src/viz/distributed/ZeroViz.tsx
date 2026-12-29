import { useState } from 'react'
import { H100, MODELS } from '../../lib/hardware'
import { fmt } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const STAGES = [
  { name: 'DDP', shard: [false, false, false] },
  { name: 'ZeRO-1', shard: [false, false, true] },
  { name: 'ZeRO-2', shard: [false, true, true] },
  { name: 'ZeRO-3 / FSDP', shard: [true, true, true] },
]

const PARTS = [
  { name: 'weights', bytes: 2, opacity: 1 },
  { name: 'gradients', bytes: 2, opacity: 0.6 },
  { name: 'optimizer', bytes: 12, opacity: 0.3 },
]

const W = 460
const LEFT = 104
const ROW = 40
const TOP = 30

export function ZeroViz() {
  const [modelName, setModel] = useState('70B')
  const [logN, setLogN] = useState(6)
  const model = MODELS.find((m) => m.name === modelName)!
  const n = 2 ** logN

  const rows = STAGES.map((s) => PARTS.map((part, i) => (part.bytes * model.params) / (s.shard[i] ? n : 1) / 1e9))
  const max = Math.max((16 * model.params) / 1e9, H100.memoryGB * 1.2)
  const scale = (W - LEFT - 60) / max
  const limit = LEFT + H100.memoryGB * scale
  const totals = rows.map((r) => r.reduce((s, v) => s + v, 0))
  const fits = STAGES.find((_, i) => totals[i] <= H100.memoryGB)

  return (
    <Figure
      caption="Memory per GPU for model state under mixed-precision Adam: 2 bytes of BF16 weights, 2 of gradients and 12 of optimizer state (FP32 master weights, momentum and variance) per parameter. Each ZeRO stage shards one more piece across the N data-parallel GPUs. The rose line is one H100. Activations come on top."
      controls={
        <>
          <Formula>{'M_{\\text{ZeRO-3}} = \\frac{16\\Psi}{N}'}</Formula>
          <Segmented options={MODELS.map((m) => m.name)} value={modelName} onChange={setModel} />
          <Slider label="\log_2 N \text{ (GPUs)}" value={logN} onChange={setLogN} min={0} max={10} step={1} digits={0} color={C.orange} />
          <Divider />
          <Readout label="N" value={n} />
          <Readout label="\Psi" value={`${fmt(model.params / 1e9, 1)}B`} />
          <Readout label="16\Psi" value={`${fmt((16 * model.params) / 1e9, 0)} GB`} />
          <Readout label="\text{least sharding that fits}" value={fits?.name ?? 'none'} color={fits ? C.orange : C.rose} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${TOP + ROW * STAGES.length + 30}`}>
        {PARTS.map((part, i) => (
          <g key={part.name} transform={`translate(${LEFT + i * 100}, 0)`}>
            <rect width={12} height={12} rx={3} fill={C.orange} opacity={part.opacity} />
            <text className="bar-label" x={18} y={11}>
              {part.name}
            </text>
          </g>
        ))}
        {STAGES.map((s, i) => {
          const y = TOP + ROW * i
          const starts = rows[i].map((_, j) => LEFT + rows[i].slice(0, j).reduce((a, v) => a + v, 0) * scale)
          const x = LEFT + totals[i] * scale
          return (
            <g key={s.name}>
              <text className="bar-label" x={0} y={y + ROW / 2 + 2}>
                {s.name}
              </text>
              {rows[i].map((gb, j) => (
                <rect
                  key={j}
                  x={starts[j]}
                  y={y + 6}
                  width={Math.max(gb * scale, 0.5)}
                  height={ROW - 14}
                  fill={C.orange}
                  opacity={PARTS[j].opacity}
                />
              ))}
              <text className="bar-value" x={x + 6} y={y + ROW / 2 + 2}>
                {`${fmt(totals[i], totals[i] < 10 ? 1 : 0)} GB`}
              </text>
            </g>
          )
        })}
        <line x1={limit} x2={limit} y1={TOP - 4} y2={TOP + ROW * STAGES.length} stroke={C.rose} strokeWidth={2} strokeDasharray="5 4" />
        <text className="bar-label" x={limit} y={TOP + ROW * STAGES.length + 16} textAnchor="middle" fill={C.rose}>
          {`H100 ${H100.memoryGB} GB`}
        </text>
      </svg>
    </Figure>
  )
}
