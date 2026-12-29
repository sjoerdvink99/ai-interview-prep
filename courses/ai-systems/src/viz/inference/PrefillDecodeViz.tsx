import { useState } from 'react'
import { GPUS, MODELS, kvBytesPerToken } from '../../lib/hardware'
import { fmt, range } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const W = 460
const LEFT = 92
const PLOT = W - LEFT

export function PrefillDecodeViz() {
  const [gpuName, setGpu] = useState('H100')
  const [logPrompt, setLogPrompt] = useState(11)
  const [output, setOutput] = useState(40)

  const gpu = GPUS.find((g) => g.name === gpuName)!
  const model = MODELS[0]
  const prompt = Math.round(2 ** logPrompt)
  const weights = model.params * 2
  const peak = gpu.bf16TFLOPs * 1e12
  const bw = gpu.bandwidthTBs * 1e12

  const prefillCompute = (2 * model.params * prompt) / peak
  const prefillMemory = (weights + kvBytesPerToken(model) * prompt) / bw
  const ttft = Math.max(prefillCompute, prefillMemory)
  const tpot = (weights + kvBytesPerToken(model) * (prompt + output / 2)) / bw
  const total = ttft + output * tpot
  const prefillUtil = prefillCompute / ttft
  const decodeUtil = (2 * model.params) / peak / tpot

  const x = (t: number) => LEFT + (t / total) * PLOT
  const rows = [
    { y: 34, label: 'what runs' },
    { y: 104, label: 'tensor cores' },
  ]

  return (
    <Figure
      caption="One request for an 8B model in BF16 on one GPU, at batch 1. Blue is prefill: the whole prompt in one parallel pass. Orange is decode: one forward pass per output token, each re-reading all 16 GB of weights. The lower row shows how busy the tensor cores are. Times are ideal roofline bounds."
      controls={
        <>
          <Formula>{'t_{\\text{decode}} \\approx \\frac{\\text{bytes of weights + KV}}{\\beta}'}</Formula>
          <Segmented options={GPUS.map((g) => g.name)} value={gpuName} onChange={setGpu} />
          <Slider
            label="\log_2 \text{ prompt tokens}"
            value={logPrompt}
            onChange={setLogPrompt}
            min={4}
            max={15}
            step={1}
            digits={0}
            color={C.blue}
          />
          <Slider label="\text{output tokens}" value={output} onChange={setOutput} min={1} max={200} step={1} digits={0} color={C.orange} />
          <Divider />
          <Readout label="\text{prompt}" value={prompt} />
          <Readout label="\text{TTFT}" value={`${fmt(ttft * 1e3, 1)} ms`} color={C.blue} />
          <Readout label="\text{TPOT}" value={`${fmt(tpot * 1e3, 1)} ms`} color={C.orange} />
          <Readout label="\text{total}" value={`${fmt(total * 1e3, 0)} ms`} />
          <Readout label="\text{prefill busy}" value={`${Math.round(prefillUtil * 100)}%`} />
          <Readout label="\text{decode busy}" value={`${fmt(decodeUtil * 100, 1)}%`} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} 170`}>
        {rows.map((r) => (
          <text key={r.label} className="viz-text" x={0} y={r.y + 22}>
            {r.label}
          </text>
        ))}
        <rect x={x(0)} y={rows[0].y} width={Math.max(1, x(ttft) - x(0))} height={36} rx={4} fill={C.blue} />
        {range(output).map((i) => {
          const [a, b] = [x(ttft + i * tpot), x(ttft + (i + 1) * tpot)]
          return (
            <rect
              key={i}
              x={a}
              y={rows[0].y}
              width={Math.max(0.6, b - a - (b - a > 3 ? 1 : 0))}
              height={36}
              rx={b - a > 6 ? 3 : 0}
              fill={C.orange}
            />
          )
        })}
        <line x1={LEFT} x2={W} y1={rows[1].y + 40} y2={rows[1].y + 40} stroke={C.faint} />
        <rect
          x={x(0)}
          y={rows[1].y + 40 - 40 * prefillUtil}
          width={Math.max(1, x(ttft) - x(0))}
          height={40 * prefillUtil}
          fill={C.blue}
          opacity={0.8}
        />
        <rect
          x={x(ttft)}
          y={rows[1].y + 40 - Math.max(1, 40 * decodeUtil)}
          width={x(total) - x(ttft)}
          height={Math.max(1, 40 * decodeUtil)}
          fill={C.orange}
          opacity={0.8}
        />
        <text className="viz-text" x={LEFT} y={164}>
          0 ms
        </text>
        <text className="viz-text" x={W} y={164} textAnchor="end">
          {`${fmt(total * 1e3, 0)} ms`}
        </text>
        <text className="viz-text" x={Math.min(x(ttft), W - 60)} y={rows[0].y - 8}>
          first token
        </text>
      </svg>
    </Figure>
  )
}
