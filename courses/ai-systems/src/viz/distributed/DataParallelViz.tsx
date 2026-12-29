import { useState } from 'react'
import { H100, LINKS, MODELS } from '../../lib/hardware'
import { fmt, range } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Slider, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const MODEL = MODELS[0]
const MFU = 0.5
const BUCKETS = 8
const W = 460
const LEFT = 70
const ROW = 34

interface Block {
  start: number
  end: number
}

function schedule(forward: number, comm: number, overlap: boolean) {
  const chunk = (2 * forward) / BUCKETS
  const backward = range(BUCKETS).map((k) => ({ start: forward + k * chunk, end: forward + (k + 1) * chunk }))
  const buckets = backward.reduce<Block[]>((acc, b) => {
    const ready = overlap ? b.end : 3 * forward
    const start = Math.max(ready, acc.length ? acc[acc.length - 1].end : 0)
    return [...acc, { start, end: start + comm / BUCKETS }]
  }, [])
  return { backward, buckets, end: Math.max(3 * forward, buckets[BUCKETS - 1].end) }
}

export function DataParallelViz() {
  const [logGpus, setLogGpus] = useState(3)
  const [logTokens, setLogTokens] = useState(14)
  const [overlap, setOverlap] = useState(true)

  const p = 2 ** logGpus
  const tokens = 2 ** logTokens
  const inNode = p <= 8
  const bandwidth = (inNode ? H100.nvlinkGBs / 2 : LINKS.infiniband) * 1e9
  const gradBytes = 2 * MODEL.params
  const forward = (2 * MODEL.params * tokens) / (MFU * H100.bf16TFLOPs * 1e12)
  const comm = ((2 * (p - 1)) / p) * (gradBytes / bandwidth)
  const { backward, buckets, end } = schedule(forward, comm, overlap)
  const scale = (W - LEFT - 4) / schedule(forward, comm, false).end
  const x = (t: number) => LEFT + t * scale
  const exposed = end - 3 * forward

  return (
    <Figure
      caption="One training step on one of the p identical GPUs, for an 8B model at 50% of H100 peak. Light blue is the forward pass, dark blue the backward pass layer by layer, violet the gradient all-reduce in eight buckets. With overlap on, each bucket is sent as soon as its layers finish their backward pass. Push past 8 GPUs and the ring leaves NVLink for InfiniBand."
      controls={
        <>
          <Formula>{'t_{\\text{step}} \\approx t_{\\text{compute}} + t_{\\text{exposed comm}}'}</Formula>
          <Slider
            label="\log_2 p \text{ (GPUs)}"
            value={logGpus}
            onChange={setLogGpus}
            min={1}
            max={9}
            step={1}
            digits={0}
            color={C.violet}
          />
          <Slider
            label="\log_2 \text{ tokens per GPU}"
            value={logTokens}
            onChange={setLogTokens}
            min={11}
            max={17}
            step={1}
            digits={0}
            color={C.blue}
          />
          <Toggle label="Overlap all-reduce with backward" checked={overlap} onChange={setOverlap} />
          <Divider />
          <Readout label="p" value={p} />
          <Readout label="\text{link}" value={inNode ? 'NVLink' : 'InfiniBand'} color={C.violet} />
          <Readout label="t_{\text{compute}}" value={`${fmt(3 * forward, 2)} s`} color={C.blue} />
          <Readout label="t_{\text{all-reduce}}" value={`${fmt(comm, 2)} s`} color={C.violet} />
          <Readout label="\text{exposed comm}" value={`${fmt(exposed, 2)} s`} color={C.rose} />
          <Readout label="\text{scaling efficiency}" value={`${Math.round(((3 * forward) / end) * 100)}%`} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${ROW * 2 + 40}`}>
        <text className="bar-label" x={0} y={ROW / 2 + 4}>
          compute
        </text>
        <text className="bar-label" x={0} y={ROW * 1.5 + 12}>
          network
        </text>
        <rect x={x(0)} y={4} width={forward * scale} height={ROW - 8} rx={4} fill={C.blue} opacity={0.4} />
        {backward.map((b, k) => (
          <rect key={k} x={x(b.start) + 0.5} y={4} width={(b.end - b.start) * scale - 1} height={ROW - 8} rx={3} fill={C.blue} />
        ))}
        {buckets.map((b, k) => (
          <rect
            key={k}
            x={x(b.start) + 0.5}
            y={ROW + 8}
            width={Math.max(1, (b.end - b.start) * scale - 1)}
            height={ROW - 8}
            rx={3}
            fill={C.violet}
          />
        ))}
        <line x1={x(end)} x2={x(end)} y1={0} y2={ROW * 2 + 10} stroke={C.ink} strokeDasharray="4 4" />
        <text className="bar-value" x={x(end)} y={ROW * 2 + 28} textAnchor="end">
          {`step ends ${fmt(end, 2)} s`}
        </text>
      </svg>
    </Figure>
  )
}
