import { useState } from 'react'
import { GPUS, MODELS, fmtBytes, kvBytesPerToken } from '../../lib/hardware'
import { range } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Segmented, Slider, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const W = 460
const BAR = { y: 40, h: 44 }

export function KVCacheViz() {
  const [modelName, setModel] = useState('70B')
  const [gpuName, setGpu] = useState('H100')
  const [logContext, setLogContext] = useState(13)
  const [logBatch, setLogBatch] = useState(4)
  const [fp8, setFp8] = useState(false)
  const [gqa, setGqa] = useState(true)

  const model = MODELS.find((m) => m.name === modelName)!
  const gpu = GPUS.find((g) => g.name === gpuName)!
  const context = 2 ** logContext
  const batch = 2 ** logBatch
  const perToken = kvBytesPerToken({ ...model, kvHeads: gqa ? model.kvHeads : model.heads }, fp8 ? 1 : 2)
  const weights = model.params * 2
  const kv = perToken * context * batch
  const total = weights + kv
  const capacity = gpu.memoryGB * 1e9
  const gpus = Math.ceil(total / capacity)
  const scale = W / Math.max(total, capacity * gpus)
  const kvShare = kv / total
  const marks = gpus <= 48 ? range(gpus + 1) : []

  return (
    <Figure
      caption="Memory for one model replica. Gray is the weights, fixed. Orange is the KV cache, which grows with context length times batch size. Dashed lines mark the edge of each GPU. Turn grouped-query attention off to see what the cache would cost if every attention head kept its own keys and values."
      controls={
        <>
          <Formula>{'2 \\cdot L \\cdot h_{kv} \\cdot d_h \\cdot \\text{bytes} \\cdot s \\cdot b'}</Formula>
          <Segmented options={MODELS.map((m) => m.name)} value={modelName} onChange={setModel} />
          <Segmented options={GPUS.map((g) => g.name)} value={gpuName} onChange={setGpu} />
          <Slider
            label="\log_2 \text{ context } s"
            value={logContext}
            onChange={setLogContext}
            min={10}
            max={17}
            step={1}
            digits={0}
            color={C.orange}
          />
          <Slider
            label="\log_2 \text{ batch } b"
            value={logBatch}
            onChange={setLogBatch}
            min={0}
            max={8}
            step={1}
            digits={0}
            color={C.orange}
          />
          <Toggle label="Grouped-query attention (8 KV heads)" checked={gqa} onChange={setGqa} />
          <Toggle label="FP8 KV cache" checked={fp8} onChange={setFp8} />
          <Divider />
          <Readout label="\text{per token}" value={fmtBytes(perToken)} color={C.orange} />
          <Readout label="\text{per sequence}" value={fmtBytes(perToken * context)} />
          <Readout label="\text{KV total}" value={fmtBytes(kv)} />
          <Readout label="\text{weights}" value={fmtBytes(weights)} color={C.muted} />
          <Readout label="\text{KV share}" value={`${Math.round(kvShare * 100)}%`} />
          <Readout label={`\\text{${gpu.name}s needed}`} value={gpus} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} 130`}>
        <text className="viz-text" x={0} y={24}>
          {`${context.toLocaleString()} tokens × ${batch} sequences`}
        </text>
        <rect x={0} y={BAR.y} width={weights * scale} height={BAR.h} rx={4} fill={C.muted} opacity={0.55} />
        <rect x={weights * scale} y={BAR.y} width={Math.max(1, kv * scale)} height={BAR.h} rx={4} fill={C.orange} />
        {marks.map((i) => (
          <line
            key={i}
            x1={i * capacity * scale}
            x2={i * capacity * scale}
            y1={BAR.y - 8}
            y2={BAR.y + BAR.h + 8}
            stroke={C.ink}
            strokeDasharray="4 4"
          />
        ))}
        {marks.slice(1).map((i) => (
          <text key={i} className="viz-text" x={(i - 0.5) * capacity * scale} y={BAR.y + BAR.h + 24} textAnchor="middle">
            {capacity * scale > 40 ? `GPU ${i}` : ''}
          </text>
        ))}
      </svg>
    </Figure>
  )
}
