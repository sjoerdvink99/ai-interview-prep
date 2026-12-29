import { useState } from 'react'
import { fmt, range } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const SHOWN = 12
const W = 460
const LEFT = 64
const ROWS = [
  { name: 'eager', y: 18 },
  { name: 'CUDA graph', y: 104 },
]

function eager(n: number, launch: number, run: number) {
  return range(n).reduce<{ issue: number; start: number; end: number }[]>((acc, i) => {
    const issue = (i + 1) * launch
    const start = Math.max(issue, acc[i - 1]?.end ?? 0)
    return [...acc, { issue, start, end: start + run }]
  }, [])
}

export function LaunchViz() {
  const [launch, setLaunch] = useState(8)
  const [run, setRun] = useState(4)
  const [kernels, setKernels] = useState(400)

  const eagerShown = eager(SHOWN, launch, run)
  const graphShown = range(SHOWN).map((i) => ({ start: launch + i * run, end: launch + (i + 1) * run }))
  const eagerTotal = kernels * Math.max(launch, run) + Math.min(launch, run)
  const graphTotal = launch + kernels * run
  const span = eagerShown[SHOWN - 1].end
  const x = (t: number) => LEFT + (t / span) * (W - LEFT - 4)

  return (
    <Figure
      caption="The first 12 kernels of one step. Ticks on the thin CPU line are kernel launches; blue blocks are kernels running on the GPU. In eager mode the CPU launches one kernel at a time, and when kernels are shorter than a launch the GPU sits idle waiting for the next one. A CUDA graph launches the whole recorded sequence at once, so kernels run back to back."
      controls={
        <>
          <Formula>{'t_{\\text{eager}} \\approx N \\max(t_{\\text{launch}}, t_{\\text{kernel}})'}</Formula>
          <Slider
            label="t_{\text{launch}} \ (\mu\text{s})"
            value={launch}
            onChange={setLaunch}
            min={2}
            max={20}
            step={1}
            digits={0}
            color={C.amber}
          />
          <Slider
            label="t_{\text{kernel}} \ (\mu\text{s})"
            value={run}
            onChange={setRun}
            min={1}
            max={40}
            step={1}
            digits={0}
            color={C.blue}
          />
          <Slider label="N \text{ kernels per step}" value={kernels} onChange={setKernels} min={50} max={1000} step={50} digits={0} />
          <Divider />
          <Readout label="\text{eager step}" value={`${fmt(eagerTotal / 1000, 2)} ms`} color={C.amber} />
          <Readout label="\text{graph step}" value={`${fmt(graphTotal / 1000, 2)} ms`} color={C.blue} />
          <Readout label="\text{GPU busy, eager}" value={`${Math.round(((kernels * run) / eagerTotal) * 100)}%`} />
          <Readout label="\text{speedup}" value={`${fmt(eagerTotal / graphTotal, 1)}×`} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} 180`}>
        {ROWS.map((row, r) => {
          const shown = r ? graphShown : eagerShown
          const launches = r ? [launch] : eagerShown.map((k) => k.issue)
          return (
            <g key={row.name}>
              <text className="viz-text" x={0} y={row.y + 12}>
                CPU
              </text>
              <text className="viz-text" x={0} y={row.y + 46}>
                GPU
              </text>
              <text className="viz-word" x={LEFT} y={row.y - 4} fill={C.ink}>
                {row.name}
              </text>
              <line x1={LEFT} x2={W} y1={row.y + 8} y2={row.y + 8} stroke={C.faint} />
              {launches.map((t, i) => (
                <rect key={i} x={x(t) - 2} y={row.y + 2} width={3} height={12} rx={1} fill={C.amber} />
              ))}
              <rect x={LEFT} y={row.y + 30} width={W - LEFT - 4} height={24} rx={4} fill="var(--surface-2)" />
              {shown.map((k, i) => (
                <rect
                  key={i}
                  x={x(k.start)}
                  y={row.y + 30}
                  width={Math.max(x(k.end) - x(k.start) - 1, 1)}
                  height={24}
                  rx={3}
                  fill={C.blue}
                />
              ))}
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
