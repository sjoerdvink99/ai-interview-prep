import { useState } from 'react'
import { fmtCount, type Vec } from '@core/lib/math'
import { H100 } from '../../lib/hardware'
import { Divider, Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Handle, Label, Path, Plane } from '@core/viz/Plane'

const X: [number, number] = [8, 12]
const Y: [number, number] = [9, 14]
const BUDGETS = [21, 23, 25]
const PRICE = 2

export function ComputeViz() {
  const [p, setP] = useState<Vec>([9.9, 13.2])
  const [mfu, setMfu] = useState(0.4)
  const [N, D] = [10 ** p[0], 10 ** p[1]]
  const flops = 6 * N * D
  const gpuHours = flops / (H100.bf16TFLOPs * 1e12 * mfu) / 3600
  const iso = (logC: number): Vec[] => [X[0], X[1]].map((lx) => [lx, logC - Math.log10(6) - lx] as Vec)
  const isoLabel = (logC: number): Vec => {
    const x = Math.min(X[1], logC - Math.log10(6) - Y[0]) - 0.3
    return [x, logC - Math.log10(6) - x]
  }

  return (
    <Figure
      caption="Model size N runs right, training tokens D runs up, both on log scales. Each grey diagonal is a fixed compute budget C = 6ND. The violet line is the Chinchilla rule of about 20 tokens per parameter. Drag the dot to plan a training run and read off its cost on H100s."
      controls={
        <>
          <Formula>{'C \\approx 6ND'}</Formula>
          <Slider label="\text{MFU}" value={mfu} onChange={setMfu} min={0.2} max={0.6} step={0.05} digits={2} color={C.blue} />
          <Divider />
          <Readout label="N" value={fmtCount(N)} />
          <Readout label="D" value={fmtCount(D)} />
          <Readout label="D / N" value={Math.round(D / N)} color={C.violet} />
          <Readout label="C \text{ (FLOPs)}" value={flops.toExponential(1)} color={C.blue} />
          <Readout label="\text{H100-hours}" value={fmtCount(gpuHours)} />
          <Readout label="\text{at }\$2/\text{h}" value={`$${fmtCount(gpuHours * PRICE)}`} color={C.amber} />
        </>
      }
    >
      <Plane x={X} y={Y} width={460} height={380} axes={false}>
        {BUDGETS.map((b) => (
          <g key={b}>
            <Path points={iso(b)} color={C.faint} width={1.5} />
            <Label at={isoLabel(b)} dy={-6} color={C.muted} plain>
              {`1e${b}`}
            </Label>
          </g>
        ))}
        <Path
          points={[
            [X[0], X[0] + Math.log10(20)],
            [X[1], X[1] + Math.log10(20)],
          ]}
          color={C.violet}
          width={2}
          dashed
        />
        {[8, 9, 10, 11].map((k) => (
          <Label key={`n${k}`} at={[k + 0.02, Y[0]]} dy={-6} anchor="start" color={C.muted} plain>
            {fmtCount(10 ** k)}
          </Label>
        ))}
        {[10, 11, 12, 13].map((k) => (
          <Label key={`d${k}`} at={[X[0], k]} dy={-4} anchor="start" color={C.muted} plain>
            {`${fmtCount(10 ** k)} tok`}
          </Label>
        ))}
        <Dot at={[10.85, 12.15]} color={C.muted} r={4} label="70B · 1.4T" />
        <Handle at={p} onChange={setP} color={C.blue} snap={0.05} />
      </Plane>
    </Figure>
  )
}
