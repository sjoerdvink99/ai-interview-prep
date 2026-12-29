import { useState } from 'react'
import { range } from '@core/lib/math'
import { GPU_SERVER } from '../../lib/workloads'
import { ControlLabel, Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type Job = 'idle' | 'images' | 'language' | 'stress'

const JOBS: Record<Job, { label: string; kw: number }> = {
  idle: { label: 'Nothing', kw: GPU_SERVER.idleKw },
  images: { label: 'Small job', kw: GPU_SERVER.imageKw },
  language: { label: 'Llama', kw: GPU_SERVER.trainingKw },
  stress: { label: 'Stress test', kw: GPU_SERVER.stressKw },
}
const MAX_KW = 12
const CX = 180
const CY = 176
const R = 128

const point = (kw: number, radius: number) => {
  const angle = Math.PI * (1 - kw / MAX_KW)
  return [CX + radius * Math.cos(angle), CY - radius * Math.sin(angle)] as const
}
const arc = (from: number, to: number) => {
  const [x1, y1] = point(from, R)
  const [x2, y2] = point(to, R)
  return `M${x1} ${y1}A${R} ${R} 0 0 1 ${x2} ${y2}`
}

export function PowerGaugeViz() {
  const [job, setJob] = useState<Job>('idle')
  const { kw } = JOBS[job]
  const [tipX, tipY] = point(kw, R - 26)
  const [labelX, labelY] = point(GPU_SERVER.ratedKw, R + 12)

  return (
    <Figure
      caption="Measured power of one server with eight H100 GPUs. The rose mark is the 10.2 kW on its label. The needle shows the median draw for each job."
      controls={
        <>
          <ControlLabel>What the server is doing</ControlLabel>
          <Segmented
            options={(Object.keys(JOBS) as Job[]).map((id) => ({ value: id, label: JOBS[id].label }))}
            value={job}
            onChange={setJob}
          />
          <Divider />
          <Readout label="measured power" value={`${kw.toFixed(1)} kW`} color={C.amber} />
          <Readout label="share of the label" value={`${Math.round((kw / GPU_SERVER.ratedKw) * 100)}%`} />
        </>
      }
    >
      <svg viewBox="0 0 360 232" role="img" aria-label={`The needle points at ${kw} kilowatts`}>
        <path d={arc(0, MAX_KW)} stroke="var(--surface-2)" strokeWidth={22} fill="none" />
        <path d={arc(0, kw)} stroke={C.amber} strokeWidth={22} fill="none" />
        {range(MAX_KW / 2 + 1).map((i) => {
          const [x, y] = point(i * 2, R - 24)
          return (
            <text key={i} className="viz-text" x={x} y={y + 4} textAnchor="middle">
              {i * 2}
            </text>
          )
        })}
        <path
          d={`M${point(GPU_SERVER.ratedKw, R - 14).join(' ')}L${point(GPU_SERVER.ratedKw, R + 14).join(' ')}`}
          stroke={C.rose}
          strokeWidth={4}
        />
        <text className="viz-text" x={labelX + 6} y={labelY} fill={C.rose}>
          label
        </text>
        <line
          x1={CX}
          y1={CY}
          x2={CX + (tipX - CX) * 0.82}
          y2={CY + (tipY - CY) * 0.82}
          stroke={C.ink}
          strokeWidth={4}
          strokeLinecap="round"
        />
        <circle cx={CX} cy={CY} r={8} fill={C.ink} />
        <text x={CX} y={216} fontSize={18} fontWeight={700} textAnchor="middle" fill={C.ink}>
          {kw.toFixed(1)} kW
        </text>
      </svg>
    </Figure>
  )
}
