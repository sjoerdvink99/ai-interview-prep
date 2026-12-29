import { useState } from 'react'
import { H100, LINKS, MODELS } from '../../lib/hardware'
import { fmt, range } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Segmented, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const MODEL = MODELS[1]
const GPUS = 64
const PER_NODE = 8
const SEQ = 4096
const GLOBAL_BATCH = 256
const DEGREES = ['1', '2', '4', '8', '16'] as const
const NVLINK = (H100.nvlinkGBs / 2) * 1e9
const IB = LINKS.infiniband * 1e9

const W = 460
const CELL = 26
const GRID_LEFT = 52

function plan(tp: number, pp: number, zero: boolean, checkpoint: boolean) {
  const dp = GPUS / (tp * pp)
  const shard = tp * pp
  const psi = MODEL.params
  const layerBytes = SEQ * MODEL.dModel
  const weights = (2 * psi) / shard
  const grads = (2 * psi) / shard
  const optimizer = (12 * psi) / shard / (zero ? dp : 1)
  const activations = checkpoint ? (MODEL.layers * 2 * layerBytes + 34 * layerBytes) / tp : (MODEL.layers * 34 * layerBytes) / tp
  const m = GLOBAL_BATCH / dp
  const bubble = (pp - 1) / (m + pp - 1)
  const ideal = (6 * psi * GLOBAL_BATCH * SEQ) / (GPUS * H100.bf16TFLOPs * 1e12)
  const tpBytes = tp === 1 ? 0 : 4 * (MODEL.layers / pp) * m * ((2 * (tp - 1)) / tp) * layerBytes * 2
  const dpBytes = dp === 1 ? 0 : ((2 * (dp - 1)) / dp) * grads
  return {
    dp,
    parts: [
      { name: 'weights', gb: weights / 1e9, opacity: 1 },
      { name: 'gradients', gb: grads / 1e9, opacity: 0.65 },
      { name: 'optimizer', gb: optimizer / 1e9, opacity: 0.35 },
      { name: 'activations', gb: activations / 1e9, opacity: 0.15 },
    ],
    bubble,
    ideal,
    tpTime: tpBytes / (tp <= PER_NODE ? NVLINK : IB),
    dpTime: dpBytes / IB,
  }
}

export function PlannerViz() {
  const [tpChoice, setTp] = useState<(typeof DEGREES)[number]>('8')
  const [ppChoice, setPp] = useState<(typeof DEGREES)[number]>('4')
  const [zero, setZero] = useState(true)
  const [checkpoint, setCheckpoint] = useState(true)
  const tp = Number(tpChoice)
  const pp = Number(ppChoice)
  const valid = tp * pp <= GPUS
  const result = valid ? plan(tp, pp, zero, checkpoint) : undefined
  const memory = result ? result.parts.reduce((s, x) => s + x.gb, 0) : 0
  const fits = memory <= H100.memoryGB

  const nodes = GPUS / PER_NODE
  const gridTop = 8
  const barTop = gridTop + nodes * CELL + 24
  const barScale = (W - 120) / 200
  const starts = result ? result.parts.map((_, i) => result.parts.slice(0, i).reduce((s, x) => s + x.gb, 0)) : []

  return (
    <Figure
      caption="Training the 70B model on 64 H100s in 8 nodes, 4096-token sequences, 256 sequences (about 1M tokens) per step. Each square is a GPU; its shade is its pipeline stage and the outlines group GPUs that share tensor-parallel work. A violet outline stays inside a node on NVLink; a rose one crosses nodes. The bar is memory per GPU against the 80 GB line."
      controls={
        <>
          <Formula>{'N_{\\text{GPU}} = t \\times p \\times d'}</Formula>
          <Segmented options={DEGREES.map((d) => ({ value: d, label: `TP ${d}` }))} value={tpChoice} onChange={setTp} />
          <Segmented options={DEGREES.map((d) => ({ value: d, label: `PP ${d}` }))} value={ppChoice} onChange={setPp} />
          <Toggle label="Shard optimizer over DP (ZeRO-1)" checked={zero} onChange={setZero} />
          <Toggle label="Activation checkpointing" checked={checkpoint} onChange={setCheckpoint} />
          <Divider />
          {result ? (
            <>
              <Readout label="d \text{ (data parallel)}" value={result.dp} />
              <Readout label="\text{memory per GPU}" value={`${fmt(memory, 1)} GB`} color={fits ? C.orange : C.rose} />
              <Readout label="\text{pipeline bubble}" value={`${fmt(result.bubble * 100, 1)}%`} />
              <Readout label="t_{\text{TP comm}}" value={`${fmt(result.tpTime, 2)} s`} color={tp > PER_NODE ? C.rose : C.violet} />
              <Readout label="t_{\text{DP comm}}" value={`${fmt(result.dpTime, 2)} s`} color={C.violet} />
              <Readout label="t_{\text{compute}} \text{ at peak}" value={`${fmt(result.ideal, 1)} s`} color={C.blue} />
            </>
          ) : (
            <Readout label="\text{TP} \times \text{PP} > 64" value="invalid" color={C.rose} />
          )}
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${barTop + 50}`}>
        {range(nodes).map((n) => (
          <text key={n} className="bar-label" x={0} y={gridTop + n * CELL + CELL / 2 + 4}>
            {`node ${n}`}
          </text>
        ))}
        {valid &&
          range(GPUS).map((g) => {
            const stage = Math.floor(g / tp) % pp
            return (
              <rect
                key={g}
                x={GRID_LEFT + (g % PER_NODE) * CELL + 2}
                y={gridTop + Math.floor(g / PER_NODE) * CELL + 2}
                width={CELL - 4}
                height={CELL - 4}
                rx={4}
                fill={C.blue}
                opacity={0.25 + (0.75 * stage) / Math.max(pp - 1, 1)}
              />
            )
          })}
        {valid &&
          range(GPUS / tp).map((group) => {
            const first = group * tp
            const row = Math.floor(first / PER_NODE)
            const col = first % PER_NODE
            const rows = Math.max(1, tp / PER_NODE)
            const cols = Math.min(tp, PER_NODE)
            return (
              <rect
                key={group}
                x={GRID_LEFT + col * CELL}
                y={gridTop + row * CELL}
                width={cols * CELL}
                height={rows * CELL}
                rx={6}
                fill="none"
                stroke={tp > PER_NODE ? C.rose : C.violet}
                strokeWidth={tp === 1 ? 0.75 : 2}
              />
            )
          })}
        {result && (
          <g>
            <text className="bar-label" x={0} y={barTop + 14}>
              memory
            </text>
            {result.parts.map((part, i) => (
              <rect
                key={part.name}
                x={GRID_LEFT + starts[i] * barScale}
                y={barTop}
                width={Math.min(part.gb * barScale, Math.max(W - GRID_LEFT - starts[i] * barScale, 0))}
                height={20}
                fill={C.orange}
                opacity={part.opacity}
              />
            ))}
            <line
              x1={GRID_LEFT + H100.memoryGB * barScale}
              x2={GRID_LEFT + H100.memoryGB * barScale}
              y1={barTop - 6}
              y2={barTop + 26}
              stroke={C.rose}
              strokeWidth={2}
              strokeDasharray="5 4"
            />
            <text className="bar-label" x={GRID_LEFT} y={barTop + 42}>
              {result.parts.map((p) => `${p.name} ${fmt(p.gb, 1)}`).join(' · ')}
            </text>
          </g>
        )}
      </svg>
    </Figure>
  )
}
