import { useState } from 'react'
import { GPUS, MODELS, kvBytesPerToken } from '../../lib/hardware'
import { fmt, range } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'

const MODEL = MODELS[0]
const WEIGHTS = MODEL.params * 2
const KV = kvBytesPerToken(MODEL)

const nice = (max: number) => {
  const raw = max / 4
  const base = 10 ** Math.floor(Math.log10(raw))
  return base * ([1, 2, 5].find((m) => base * m >= raw) ?? 10)
}

export function BatchCurveViz() {
  const [gpuName, setGpu] = useState('H100')
  const [logCtx, setLogCtx] = useState(11)
  const [batch, setBatch] = useState(32)
  const [slo, setSlo] = useState(60)

  const gpu = GPUS.find((g) => g.name === gpuName)!
  const ctx = 2 ** logCtx
  const maxBatch = Math.max(1, Math.floor((gpu.memoryGB * 0.9e9 - WEIGHTS) / (ctx * KV)))
  const b = Math.min(batch, maxBatch)
  const step = (n: number) =>
    Math.max((WEIGHTS + n * ctx * KV) / (gpu.bandwidthTBs * 1e12), (2 * MODEL.params * n) / (gpu.bf16TFLOPs * 1e12))
  const point = (n: number): [number, number] => [1 / step(n), n / step(n)]
  const curve = range(maxBatch).map((i) => point(i + 1))
  const [perUser, total] = point(b)
  const meeting = curve.filter(([u]) => u >= slo)
  const best = meeting.length ? meeting.reduce((a, p) => (p[1] > a[1] ? p : a)) : undefined

  const xMax = curve[0][0] * 1.08
  const yMax = Math.max(...curve.map((p) => p[1])) * 1.15
  const [xs, ys] = [nice(xMax), nice(yMax)]

  return (
    <Figure
      caption={`An 8B model in BF16 decoding on one GPU. Each point on the curve is one batch size: right means fast for each user, up means many tokens per second in total. Batching moves you up and to the left. The dashed line is the per-user speed SLO; the black dot is goodput, the most total throughput you can get while still meeting it. The curve stops where the KV cache fills the GPU's memory.`}
      controls={
        <>
          <Formula>{'t_{\\text{step}}(b) = \\max\\!\\left(\\tfrac{W + b\\,s\\,k}{\\beta},\\ \\tfrac{2Nb}{\\pi}\\right)'}</Formula>
          <Segmented options={GPUS.map((g) => g.name)} value={gpuName} onChange={setGpu} />
          <Slider
            label="\log_2 \text{ context } s"
            value={logCtx}
            onChange={setLogCtx}
            min={9}
            max={15}
            step={1}
            digits={0}
            color={C.orange}
          />
          <Slider label="\text{batch } b" value={b} onChange={setBatch} min={1} max={maxBatch} step={1} digits={0} color={C.blue} />
          <Slider label="\text{SLO (tok/s per user)}" value={slo} onChange={setSlo} min={10} max={120} step={1} digits={0} color={C.rose} />
          <Divider />
          <Readout label="s" value={`${ctx} tokens`} />
          <Readout label="t_{\text{step}}" value={`${fmt(step(b) * 1000, 1)} ms`} />
          <Readout label="\text{per user}" value={`${fmt(perUser, 0)} tok/s`} />
          <Readout label="\text{total}" value={`${fmt(total, 0)} tok/s`} color={C.blue} />
          <Readout label="b_{\max} \text{ (memory)}" value={maxBatch} color={C.orange} />
          <Readout label="\text{goodput}" value={best ? `${fmt(best[1], 0)} tok/s` : 'SLO unreachable'} color={C.ink} />
        </>
      }
    >
      <Plane x={[0, xMax]} y={[0, yMax]} width={460} height={320} grid={false} axes>
        {range(Math.floor(xMax / xs)).map((k) => (
          <Label key={`x${k}`} at={[(k + 1) * xs, 0]} dy={14} color={C.muted} plain>
            {String((k + 1) * xs)}
          </Label>
        ))}
        {range(Math.floor(yMax / ys)).map((k) => (
          <Label key={`y${k}`} at={[0, (k + 1) * ys]} dy={4} anchor="start" color={C.muted} plain>
            {` ${(k + 1) * ys}`}
          </Label>
        ))}
        <Label at={[xMax, 0]} dy={-8} anchor="end" color={C.muted} plain>
          tokens/s per user →
        </Label>
        <Label at={[xMax * 0.03, yMax]} dy={16} anchor="start" color={C.muted} plain>
          ↑ total tokens/s
        </Label>
        <Segment from={[slo, 0]} to={[slo, yMax]} color={C.rose} />
        <Path points={curve} color={C.blue} width={3} />
        {best && <Dot at={best} color={C.ink} r={7} />}
        <Dot at={[perUser, total]} color={C.blue} r={6} label={`b = ${b}`} />
      </Plane>
    </Figure>
  )
}
