import { useState } from 'react'
import { GPUS } from '../../lib/hardware'
import { fmt, range } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'

const D = 8192
const X: [number, number] = [-1, 4]
const Y: [number, number] = [-1, 4]

const MARKERS = [
  { name: 'ReLU', intensity: 0.25 },
  { name: 'LayerNorm', intensity: 1 },
]

const log = Math.log10

export function RooflineViz() {
  const [gpuName, setGpu] = useState('H100')
  const [precision, setPrecision] = useState<'BF16' | 'FP8'>('BF16')
  const [logBatch, setLogBatch] = useState(0)

  const gpu = GPUS.find((g) => g.name === gpuName)!
  const peak = precision === 'BF16' ? gpu.bf16TFLOPs : gpu.fp8TFLOPs
  const bytes = precision === 'BF16' ? 2 : 1
  const bandwidth = gpu.bandwidthTBs
  const ridge = peak / bandwidth
  const roof = (i: number) => Math.min(peak, bandwidth * i)

  const batch = Math.round(2 ** logBatch)
  const intensity = (2 * batch * D * D) / (bytes * (D * D + 2 * batch * D))
  const attained = roof(intensity)
  const memoryBound = intensity < ridge

  const knee: [number, number] = [log(ridge), log(peak)]

  return (
    <Figure
      caption="Both axes are logarithmic. The slanted roof is memory bandwidth: below the ridge, every extra FLOP per byte buys more speed. The flat roof is the tensor-core peak. The blue dot is one linear layer (d = 8192) applied to a batch of tokens: drag the batch size and watch it climb the slope until it hits the ceiling. The A100 has no FP8 tensor cores, so its roof stays at the BF16 peak."
      controls={
        <>
          <Formula>{'P = \\min\\left(\\pi,\\ \\beta \\cdot I\\right)'}</Formula>
          <Segmented options={GPUS.map((g) => g.name)} value={gpuName} onChange={setGpu} />
          <Segmented options={['BF16', 'FP8'] as const} value={precision} onChange={setPrecision} />
          <Slider
            label="\log_2 \text{ batch size } b"
            value={logBatch}
            onChange={setLogBatch}
            min={0}
            max={11}
            step={1}
            digits={0}
            color={C.blue}
          />
          <Divider />
          <Readout label="b" value={batch} />
          <Readout label="I \text{ (FLOP/byte)}" value={fmt(intensity, 1)} color={C.blue} />
          <Readout label="I^{*} = \pi / \beta" value={fmt(ridge, 0)} color={C.muted} />
          <Readout label="P \text{ (TFLOP/s)}" value={fmt(attained, 0)} />
          <Readout label="\text{share of peak}" value={`${Math.round((attained / peak) * 100)}%`} />
          <Readout label="\text{bound by}" value={memoryBound ? 'memory' : 'compute'} color={memoryBound ? C.orange : C.blue} />
        </>
      }
    >
      <Plane x={X} y={Y} width={460} height={340} axes={false}>
        {range(6).map((k) => (
          <Label key={`x${k}`} at={[X[0] + k, Y[0]]} dy={-6} color={C.muted} plain>
            {10 ** (X[0] + k) < 1 ? '0.1' : String(10 ** (X[0] + k))}
          </Label>
        ))}
        {range(4).map((k) => (
          <Label key={`y${k}`} at={[X[1], Y[0] + k + 1]} dy={14} anchor="end" color={C.muted} plain>
            {`${10 ** k} TF/s`}
          </Label>
        ))}
        <Path points={[[X[0], log(roof(10 ** X[0]))], knee]} color={C.orange} width={3} />
        <Path points={[knee, [X[1], log(peak)]]} color={C.blue} width={3} />
        <Segment from={[log(ridge), Y[0]]} to={[log(ridge), log(peak)]} />
        <Label at={[log(ridge), log(peak)]} dy={-10} color={C.muted} plain>
          {`ridge ${fmt(ridge, 0)}`}
        </Label>
        <Label at={[1.3, log(roof(10 ** 1.3))]} dy={-12} anchor="end" color={C.orange} plain>
          memory-bound
        </Label>
        <Label at={[3.4, log(peak)]} dy={-10} color={C.blue} plain>
          compute-bound
        </Label>
        {MARKERS.map((m) => (
          <g key={m.name}>
            <Dot at={[log(m.intensity), log(roof(m.intensity))]} color={C.muted} r={4} />
            <Label at={[log(m.intensity) + 0.08, log(roof(m.intensity))]} dy={16} anchor="start" color={C.muted} plain>
              {m.name}
            </Label>
          </g>
        ))}
        <Dot at={[log(intensity), log(attained)]} color={C.blue} r={7} />
      </Plane>
    </Figure>
  )
}
