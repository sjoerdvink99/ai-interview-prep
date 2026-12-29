import { useState } from 'react'
import { H100, MODELS, kvBytesPerToken } from '../../lib/hardware'
import { fmt, range, seeded } from '@core/lib/math'
import { Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const MODEL = MODELS[0]
const MS_PER_PROMPT_TOKEN = ((2 * MODEL.params) / (H100.bf16TFLOPs * 1e12 * 0.6)) * 1000
const STEP = 8
const T = 1000
const W = 460
const LANE = 34
const FABRICS = { NVLink: 450, RDMA: 50, TCP: 3 }
type Fabric = keyof typeof FABRICS
type Kind = 'prefill' | 'decode' | 'transfer'
interface Block {
  start: number
  end: number
  kind: Kind
}

const rand = seeded(5)
const jitter = range(64).map(() => rand() - 0.5)
const COLORS: Record<Kind, string> = { prefill: C.blue, decode: C.orange, transfer: C.violet }

function mixed(arrivals: number[], P: number) {
  const blocks: Block[] = []
  const ttft: number[] = []
  let [t, i, last, worst] = [0, 0, 0, STEP]
  while (t < T || i < arrivals.length) {
    if (i < arrivals.length && arrivals[i] <= t) {
      blocks.push({ start: t, end: t + P, kind: 'prefill' })
      ttft.push(t + P - arrivals[i++])
      t += P
    } else {
      blocks.push({ start: t, end: t + STEP, kind: 'decode' })
      t += STEP
      if (t <= T) worst = Math.max(worst, t - last)
      last = t
    }
  }
  return { blocks, ttft, worst }
}

function split(arrivals: number[], P: number, X: number) {
  const prefill: Block[] = []
  const transfer: Block[] = []
  const ttft: number[] = []
  let t = 0
  for (const a of arrivals) {
    const start = Math.max(t, a)
    t = start + P
    prefill.push({ start, end: t, kind: 'prefill' })
    transfer.push({ start: t, end: t + X, kind: 'transfer' })
    ttft.push(t + X - a)
  }
  const decode = range(Math.ceil(T / STEP)).map((k) => ({ start: k * STEP, end: (k + 1) * STEP, kind: 'decode' as Kind }))
  return {
    lanes: [prefill, transfer, decode],
    names: ['GPU 1: prefill', 'KV transfer', 'GPU 2: decode'],
    ttft,
    worst: STEP,
    busy: (arrivals.length * P) / T,
  }
}

function colocated(arrivals: number[], P: number) {
  const gpus = [0, 1].map((g) =>
    mixed(
      arrivals.filter((_, k) => k % 2 === g),
      P,
    ),
  )
  return {
    lanes: gpus.map((g) => g.blocks),
    names: ['GPU 1: both', 'GPU 2: both'],
    ttft: gpus.flatMap((g) => g.ttft),
    worst: Math.max(...gpus.map((g) => g.worst)),
    busy: (arrivals.length * P) / (2 * T),
  }
}

const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / (xs.length || 1)

export function DisaggViz() {
  const [mode, setMode] = useState<'colocated' | 'disaggregated'>('colocated')
  const [rate, setRate] = useState(6)
  const [prompt, setPrompt] = useState(4000)
  const [fabric, setFabric] = useState<Fabric>('RDMA')

  const P = prompt * MS_PER_PROMPT_TOKEN
  const X = ((prompt * kvBytesPerToken(MODEL)) / (FABRICS[fabric] * 1e9)) * 1000
  const arrivals = range(rate).map((k) => ((k + 0.5 + 0.8 * jitter[k]) * T) / rate)

  const sim = mode === 'colocated' ? colocated(arrivals, P) : split(arrivals, P, X)

  const sx = (ms: number) => (Math.min(ms, T) / T) * W
  const height = sim.lanes.length * (LANE + 18) + 30

  return (
    <Figure
      caption="One second of a two-GPU deployment of an 8B model. Ticks on top are request arrivals. Blue blocks are prefills, orange blocks are decode steps (each one emits a token for every running user), violet blocks are KV-cache transfers. Colocated, every prefill freezes all running users on that GPU, so the gap between their tokens spikes. Disaggregated, decode never stalls, but every request pays for the transfer and the prefill GPU can become a queue."
      controls={
        <>
          <Segmented options={['colocated', 'disaggregated'] as const} value={mode} onChange={setMode} />
          <Slider label="\text{arrivals per second}" value={rate} onChange={setRate} min={1} max={14} step={1} digits={0} color={C.blue} />
          <Slider
            label="\text{prompt tokens}"
            value={prompt}
            onChange={setPrompt}
            min={500}
            max={8000}
            step={250}
            digits={0}
            color={C.blue}
          />
          <Segmented options={Object.keys(FABRICS) as Fabric[]} value={fabric} onChange={setFabric} />
          <Divider />
          <Readout label="\text{prefill time}" value={`${fmt(P, 0)} ms`} color={C.blue} />
          <Readout label="\text{KV transfer}" value={mode === 'colocated' ? 'none' : `${fmt(X, 1)} ms`} color={C.violet} />
          <Readout label="\text{mean TTFT}" value={`${fmt(mean(sim.ttft), 0)} ms`} />
          <Readout label="\text{worst token gap}" value={`${fmt(sim.worst, 0)} ms`} color={C.orange} />
          <Readout label="\text{prefill busy}" value={`${Math.round(sim.busy * 100)}%`} color={sim.busy >= 1 ? C.rose : undefined} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${height}`}>
        {arrivals.map((a, k) => (
          <path key={k} d={`M${sx(a)},6 l-4,-6 h8 z`} fill={C.ink} transform="translate(0 6)" />
        ))}
        {sim.lanes.map((blocks, l) => {
          const y = 22 + l * (LANE + 18)
          const thin = sim.names[l] === 'KV transfer'
          return (
            <g key={l}>
              <text className="viz-text" x={0} y={y + 10}>
                {sim.names[l]}
              </text>
              <rect x={0} y={y + 16} width={W} height={thin ? 10 : LANE - 14} rx={3} fill={C.faint} opacity={0.35} />
              {blocks
                .filter((b) => b.start < T)
                .map((b, k) => (
                  <rect
                    key={k}
                    x={sx(b.start)}
                    y={y + 16}
                    width={Math.max(1, sx(b.end) - sx(b.start) - (b.kind === 'decode' ? 0.8 : 0))}
                    height={thin ? 10 : LANE - 14}
                    rx={b.kind === 'decode' ? 1 : 3}
                    fill={COLORS[b.kind]}
                    opacity={b.kind === 'decode' ? 0.8 : 1}
                  />
                ))}
            </g>
          )
        })}
        {[0, 250, 500, 750, 1000].map((ms) => (
          <text key={ms} className="bar-label" x={sx(ms)} y={height - 4} textAnchor={ms ? (ms === T ? 'end' : 'middle') : 'start'}>
            {`${ms} ms`}
          </text>
        ))}
      </svg>
    </Figure>
  )
}
