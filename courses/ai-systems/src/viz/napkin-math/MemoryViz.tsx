import { useState } from 'react'
import { fmtBytes, H100, kvBytesPerToken, MODELS } from '../../lib/hardware'
import { range } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Segmented, Slider, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const W = 460
const H = 146
const GB = 1e9
const WEIGHT_BYTES = { BF16: 2, FP8: 1, INT4: 0.5 }

type Mode = 'inference' | 'training'

export function MemoryViz() {
  const [mode, setMode] = useState<Mode>('inference')
  const [modelName, setModel] = useState('70B')
  const [precision, setPrecision] = useState<keyof typeof WEIGHT_BYTES>('BF16')
  const [logContext, setLogContext] = useState(13)
  const [batch, setBatch] = useState(16)
  const [logTokens, setLogTokens] = useState(15)
  const [checkpoint, setCheckpoint] = useState(false)

  const m = MODELS.find((x) => x.name === modelName)!
  const tokens = 2 ** (mode === 'inference' ? logContext : logTokens)
  const parts =
    mode === 'inference'
      ? [
          { name: 'weights', bytes: m.params * WEIGHT_BYTES[precision], color: C.orange },
          { name: 'KV cache', bytes: kvBytesPerToken(m) * tokens * batch, color: C.violet },
        ]
      : [
          { name: 'weights', bytes: 2 * m.params, color: C.orange },
          { name: 'gradients', bytes: 2 * m.params, color: C.amber },
          { name: 'optimizer', bytes: 12 * m.params, color: C.rose },
          { name: 'activations', bytes: tokens * m.layers * m.dModel * (checkpoint ? 2 : 34), color: C.blue },
        ]
  const total = parts.reduce((s, p) => s + p.bytes, 0)
  const gpus = Math.ceil(total / (H100.memoryGB * GB))
  const scale = Math.max(total, 4 * H100.memoryGB * GB)
  const x = (b: number) => (b / scale) * W
  const step = H100.memoryGB * GB * Math.ceil(scale / (H100.memoryGB * GB) / 6)
  const offsets = parts.map((_, i) => parts.slice(0, i).reduce((s, p) => s + p.bytes, 0))

  return (
    <Figure
      caption="The bar is total memory; the dashed lines count 80 GB H100s. In inference mode, memory is weights plus a KV cache that grows with context and batch. In training mode, the weights are a small part: gradients and Adam’s state add 14 more bytes per parameter, and activations grow with the tokens in flight."
      controls={
        <>
          <Formula>{mode === 'inference' ? 'M = N b_w + n\\,B\\,m_{kv}' : 'M = 16N + M_{act}'}</Formula>
          <Segmented options={['inference', 'training'] as const} value={mode} onChange={setMode} />
          <Segmented options={MODELS.map((x) => x.name)} value={modelName} onChange={setModel} />
          {mode === 'inference' ? (
            <>
              <Segmented options={['BF16', 'FP8', 'INT4'] as const} value={precision} onChange={setPrecision} />
              <Slider
                label="\log_2 n \text{ (context)}"
                value={logContext}
                onChange={setLogContext}
                min={10}
                max={17}
                step={1}
                digits={0}
                color={C.violet}
              />
              <Slider
                label="B \text{ (sequences)}"
                value={batch}
                onChange={setBatch}
                min={1}
                max={64}
                step={1}
                digits={0}
                color={C.violet}
              />
            </>
          ) : (
            <>
              <Slider
                label="\log_2 \text{tokens in flight}"
                value={logTokens}
                onChange={setLogTokens}
                min={10}
                max={18}
                step={1}
                digits={0}
                color={C.blue}
              />
              <Toggle label="Activation checkpointing" checked={checkpoint} onChange={setCheckpoint} />
            </>
          )}
          <Divider />
          {parts.map((p) => (
            <Readout key={p.name} label={`\\text{${p.name}}`} value={fmtBytes(p.bytes)} color={p.color} />
          ))}
          <Readout label="\text{total}" value={fmtBytes(total)} />
          <Readout label="\text{H100s needed}" value={gpus} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        {range(Math.floor(scale / step)).map((k) => (
          <g key={k}>
            <line x1={x((k + 1) * step)} x2={x((k + 1) * step)} y1={22} y2={120} stroke={C.faint} strokeDasharray="3 4" />
            <text className="viz-text" x={x((k + 1) * step)} y={136} textAnchor="middle">
              {fmtBytes((k + 1) * step)}
            </text>
          </g>
        ))}
        {parts.map((p, i) => (
          <rect key={p.name} x={x(offsets[i])} y={40} width={Math.max(0, x(p.bytes) - 1.5)} height={60} rx={4} fill={p.color} />
        ))}
        <text className="viz-text" x={0} y={14}>
          {`${fmtBytes(total)} · ${gpus} × H100 80 GB`}
        </text>
      </svg>
    </Figure>
  )
}
