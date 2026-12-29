import { useState } from 'react'
import { H100, MODELS } from '../../lib/hardware'
import { fmt } from '@core/lib/math'
import { ControlLabel, Divider, Figure, Readout, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const GPUS = 64
const TOKENS = 256 * 4096
const MODEL_FLOPS = 6 * MODELS[0].params * TOKENS
const PEAK = GPUS * H100.bf16TFLOPs * 1e12
const IDEAL = MODEL_FLOPS / PEAK
const KERNEL_EFF = 0.7

const PARTS = [
  { key: 'compute', label: 'model compute', color: C.blue, before: IDEAL / KERNEL_EFF, after: IDEAL / KERNEL_EFF, fix: '' },
  {
    key: 'recompute',
    label: 'recomputation',
    color: C.blue,
    before: IDEAL / KERNEL_EFF / 3,
    after: 0.05,
    fix: 'Selective instead of full activation checkpointing',
  },
  {
    key: 'comm',
    label: 'exposed communication',
    color: C.violet,
    before: 0.45,
    after: 0.08,
    fix: 'Overlap gradient sync with the backward pass',
  },
  { key: 'data', label: 'data loader stall', color: C.orange, before: 0.3, after: 0, fix: 'More loader workers, pinned memory, prefetch' },
  { key: 'straggler', label: 'waiting on a straggler', color: C.rose, before: 0.25, after: 0, fix: 'Find and replace the slow node' },
  { key: 'host', label: 'launch overhead', color: C.muted, before: 0.15, after: 0.04, fix: 'torch.compile and CUDA graphs' },
]

const W = 460
const BAR = 34

export function TrainingDebugViz() {
  const [fixed, setFixed] = useState<Record<string, boolean>>({})

  const parts = PARTS.map((p) => ({ ...p, time: fixed[p.key] ? p.after : p.before }))
  const step = parts.reduce((s, p) => s + p.time, 0)
  const mfu = IDEAL / step
  const worst = parts.filter((p) => p.fix).reduce((a, b) => (b.time > a.time ? b : a))
  const scale = W / PARTS.reduce((s, p) => s + p.before, 0)
  const offsets = parts.reduce<number[]>((acc, p) => [...acc, acc[acc.length - 1] + p.time], [0])

  return (
    <Figure
      caption={`One training step of an 8B model on ${GPUS} H100s, ${(TOKENS / 2 ** 20).toFixed(0)}M tokens per step. The top bar is the step time at 100% of peak; the bar below is the measured step, split into where the time goes, as a profiler trace would show it. Apply fixes and watch model FLOP utilization rise. Compute itself runs at ${KERNEL_EFF * 100}% of peak.`}
      controls={
        <>
          <ControlLabel>Fixes</ControlLabel>
          {PARTS.filter((p) => p.fix).map((p) => (
            <Toggle key={p.key} label={p.fix} checked={!!fixed[p.key]} onChange={(v) => setFixed({ ...fixed, [p.key]: v })} />
          ))}
          <Divider />
          <Readout label="\text{step time}" value={`${fmt(step, 2)} s`} />
          <Readout label="\text{MFU}" value={`${Math.round(mfu * 100)}%`} color={C.blue} />
          <Readout label="\text{tokens/s per GPU}" value={Math.round(TOKENS / step / GPUS).toLocaleString()} />
          <Readout label="\text{biggest waste}" value={worst.time > 0.06 ? worst.label : 'none left'} color={worst.color} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${BAR * 2 + 30 + parts.length * 18}`}>
        <rect x={0} y={0} width={IDEAL * scale} height={BAR - 10} rx={4} fill={C.blue} opacity={0.3} />
        <text className="viz-text" x={IDEAL * scale + 8} y={17}>
          {`ideal ${fmt(IDEAL, 2)} s`}
        </text>
        {parts.map((p, i) =>
          p.time > 0 ? (
            <rect
              key={p.key}
              x={offsets[i] * scale}
              y={BAR}
              width={Math.max(1, p.time * scale - 1.5)}
              height={BAR}
              rx={3}
              fill={p.color}
              opacity={p.key === 'recompute' ? 0.5 : 0.9}
            />
          ) : null,
        )}
        {parts.map((p, i) => (
          <g key={p.key} transform={`translate(0 ${BAR * 2 + 24 + i * 18})`}>
            <rect width={10} height={10} y={-9} rx={2} fill={p.color} opacity={p.key === 'recompute' ? 0.5 : 0.9} />
            <text className="viz-text" x={16}>
              {p.label}
            </text>
            <text className="viz-text" x={W} textAnchor="end">
              {`${fmt(p.time, 2)} s`}
            </text>
          </g>
        ))}
      </svg>
    </Figure>
  )
}
