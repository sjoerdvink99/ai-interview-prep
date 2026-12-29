import { useState } from 'react'
import { fmtBytes, kvBytesPerToken, MODELS } from '../../lib/hardware'
import { range } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Segmented, Slider, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const MODEL = MODELS[1]
const VARIANTS = ['MHA', 'GQA', 'MQA', 'MLA'] as const
type Variant = (typeof VARIANTS)[number]
const KV_HEADS: Record<Variant, number> = { MHA: 64, GQA: 8, MQA: 1, MLA: 1 }
const LATENT = 512 + 64
const WINDOW = 4096
const FREE = 8 * 80e9 - MODEL.params * 2
const W = 460
const Q = MODEL.heads
const CELL = W / Q

const perToken = (v: Variant) => (v === 'MLA' ? LATENT * MODEL.layers * 2 : kvBytesPerToken({ ...MODEL, kvHeads: KV_HEADS[v] }))

export function KVVariantsViz() {
  const [variant, setVariant] = useState<Variant>('GQA')
  const [logContext, setLogContext] = useState(15)
  const [windowed, setWindowed] = useState(false)
  const context = 2 ** logContext
  const cached = windowed ? Math.min(context, WINDOW) : context
  const token = perToken(variant)
  const sequence = token * cached
  const kv = KV_HEADS[variant]
  const span = W / kv

  return (
    <Figure
      caption="Top: the 64 query heads of one layer of the 70B model. Bottom: what is cached for them. Multi-head attention caches a key and value for every query head. Grouped-query attention lets groups of 8 query heads share one KV head, multi-query attention shares one for all, and multi-head latent attention caches a single compressed vector from which keys and values are rebuilt."
      controls={
        <>
          <Formula>{'2 \\cdot L \\cdot h_{kv} \\cdot d_h \\cdot \\text{bytes}'}</Formula>
          <Segmented options={VARIANTS} value={variant} onChange={setVariant} />
          <Slider
            label="\log_2 \text{ context}"
            value={logContext}
            onChange={setLogContext}
            min={10}
            max={17}
            step={1}
            digits={0}
            color={C.orange}
          />
          <Toggle label={`Sliding window of ${WINDOW} tokens`} checked={windowed} onChange={setWindowed} />
          <Divider />
          <Readout label="\text{context}" value={context.toLocaleString()} />
          <Readout label="\text{KV per token}" value={fmtBytes(token)} color={C.orange} />
          <Readout label="\text{KV per sequence}" value={fmtBytes(sequence)} color={C.orange} />
          <Readout label="\text{sequences on } 8{\times}\text{H100}" value={Math.floor(FREE / sequence)} color={C.blue} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} 150`}>
        <text className="viz-text" x={0} y={12}>
          query heads (64)
        </text>
        {range(Q).map((h) => (
          <rect key={h} x={h * CELL + 0.75} y={20} width={CELL - 1.5} height={18} rx={2} fill={C.blue} />
        ))}
        {range(Q).map((h) => (
          <line
            key={h}
            x1={h * CELL + CELL / 2}
            y1={38}
            x2={variant === 'MLA' ? W / 2 : (Math.floor(h / (Q / kv)) + 0.5) * span}
            y2={96}
            stroke={C.muted}
            strokeOpacity={0.45}
          />
        ))}
        {variant === 'MLA' ? (
          <rect x={W / 2 - 60} y={96} width={120} height={22} rx={4} fill={C.orange} />
        ) : (
          range(kv).map((k) => (
            <rect key={k} x={k * span + 0.75} y={96} width={Math.max(span - 1.5, 2)} height={22} rx={3} fill={C.orange} />
          ))
        )}
        <text className="viz-text" x={0} y={140}>
          {variant === 'MLA'
            ? `cached: one latent vector of ${LATENT} numbers per layer`
            : `cached: ${kv} key + value head${kv > 1 ? 's' : ''} per layer`}
        </text>
      </svg>
    </Figure>
  )
}
