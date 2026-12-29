import { useState } from 'react'
import { GPUS, MODELS, fmtBytes, kvBytesPerToken } from '../../lib/hardware'
import { fmt, range } from '@core/lib/math'
import { Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const MODEL = MODELS[1]
const PRECISION = { BF16: 2, FP8: 1, INT4: 0.5 }
const RESERVE = 0.1
const BW_EFF = 0.7
const MFU = 0.5
const SLO_MS = 50
const W = 460
const ROW = 30

type Precision = keyof typeof PRECISION

export function ServePlannerViz() {
  const [gpuName, setGpu] = useState('H100')
  const [precision, setPrecision] = useState<Precision>('BF16')
  const [tp, setTp] = useState('4')
  const [contextK, setContextK] = useState(4)
  const [batch, setBatch] = useState(64)
  const [price, setPrice] = useState(2.5)

  const gpu = GPUS.find((g) => g.name === gpuName)!
  const n = Number(tp)
  const capacity = gpu.memoryGB * 1e9
  const weights = (MODEL.params * PRECISION[precision]) / n
  const perSeq = kvBytesPerToken(MODEL) * contextK * 1024
  const kv = (perSeq * batch) / n
  const free = capacity * (1 - RESERVE) - weights
  const maxBatch = Math.max(0, Math.floor((free * n) / perSeq))
  const fits = batch <= maxBatch

  const memoryTime = (weights + kv) / (gpu.bandwidthTBs * 1e12 * BW_EFF)
  const computeTime = (2 * MODEL.params * batch) / n / (gpu.bf16TFLOPs * 1e12 * (precision === 'FP8' ? 2 : 1) * MFU)
  const step = Math.max(memoryTime, computeTime)
  const throughput = batch / step
  const costPerM = ((n * price) / 3600 / throughput) * 1e6
  const x = (b: number) => (b / capacity) * W

  return (
    <Figure
      caption={`One replica of a 70B model. Each row is one GPU's memory: gray weights, orange KV cache for the batch, a pale band for the ${RESERVE * 100}% reserved for activations and the runtime. Times assume ${BW_EFF * 100}% of peak bandwidth and ${MFU * 100}% of peak FLOP/s, which is optimistic for a model split over several GPUs. Prefill is not included. The KV cache is BF16.`}
      controls={
        <>
          <Segmented options={GPUS.map((g) => g.name)} value={gpuName} onChange={setGpu} />
          <Segmented options={['BF16', 'FP8', 'INT4'] as const} value={precision} onChange={setPrecision} />
          <Segmented options={['1', '2', '4', '8']} value={tp} onChange={setTp} />
          <Slider
            label="\text{context per user (k tokens)}"
            value={contextK}
            onChange={setContextK}
            min={1}
            max={32}
            step={1}
            digits={0}
            color={C.orange}
          />
          <Slider
            label="\text{concurrent sequences}"
            value={batch}
            onChange={setBatch}
            min={1}
            max={256}
            step={1}
            digits={0}
            color={C.blue}
          />
          <Slider label="\$\text{ per GPU-hour}" value={price} onChange={setPrice} min={1} max={6} step={0.25} digits={2} color={C.amber} />
          <Divider />
          <Readout label="\text{max sequences}" value={maxBatch} color={fits ? C.orange : C.rose} />
          <Readout label="\text{TPOT}" value={`${fmt(step * 1e3, 1)} ms`} color={step * 1e3 <= SLO_MS ? C.blue : C.rose} />
          <Readout label="\text{bound by}" value={memoryTime >= computeTime ? 'memory' : 'compute'} />
          <Readout label="\text{tokens/s (replica)}" value={Math.round(throughput).toLocaleString()} />
          <Readout label="\$ / \text{M output tokens}" value={fits ? `$${fmt(costPerM, 2)}` : '—'} color={C.amber} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${n * ROW + 34}`}>
        {range(n).map((i) => {
          const y = i * ROW
          return (
            <g key={i}>
              <rect x={0} y={y} width={W} height={ROW - 8} rx={4} fill={C.faint} opacity={0.3} />
              <rect x={x(capacity * (1 - RESERVE))} y={y} width={x(capacity * RESERVE)} height={ROW - 8} fill={C.muted} opacity={0.2} />
              <rect x={0} y={y} width={Math.min(W, x(weights))} height={ROW - 8} rx={4} fill={C.muted} opacity={0.6} />
              <rect
                x={Math.min(W, x(weights))}
                y={y}
                width={Math.max(0, Math.min(W, x(weights + kv)) - x(weights))}
                height={ROW - 8}
                fill={fits ? C.orange : C.rose}
              />
            </g>
          )
        })}
        <text className="viz-text" x={0} y={n * ROW + 14}>
          {`per GPU: ${fmtBytes(weights)} weights + ${fmtBytes(kv)} KV of ${gpu.memoryGB} GB`}
        </text>
        {!fits && (
          <text className="viz-text" x={0} y={n * ROW + 30} style={{ fill: 'var(--c5)' }}>
            {weights > capacity * (1 - RESERVE)
              ? 'weights alone do not fit: add GPUs or quantize'
              : 'KV cache overflows: fewer or shorter sequences'}
          </text>
        )}
      </svg>
    </Figure>
  )
}
