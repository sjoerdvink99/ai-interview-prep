import { useState } from 'react'
import { WINDOWS, powerCurve, type Window, type Workload } from '../../lib/workloads'
import { ControlLabel, Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const LEFT = 10
const RIGHT = 350
const TOP = 34
const BOTTOM = 206
const LABELS: Record<Window, string[]> = {
  day: ['0:00', '6:00', '12:00', '18:00', '24:00'],
  minute: ['0 s', '15 s', '30 s', '45 s', '60 s'],
}
const percent = (share: number) => `${Math.round(share * 100)}%`
const y = (share: number) => BOTTOM - share * (BOTTOM - TOP)

export function DayPowerViz() {
  const [workload, setWorkload] = useState<Workload>('training')
  const [window, setWindow] = useState<Window>('day')
  const { points, highest, lowest, average } = powerCurve(workload, window)
  const x = (time: number) => LEFT + (time / WINDOWS[window]) * (RIGHT - LEFT)
  const line = points.map(({ time, share }, i) => `${i ? 'L' : 'M'}${x(time).toFixed(1)} ${y(share).toFixed(1)}`).join('')

  return (
    <Figure
      caption="Power of a whole AI cluster, as a share of the power reserved for it. The peaks and the swings of training follow measurements in production clusters. The exact shape of the lines is invented."
      controls={
        <>
          <ControlLabel>The cluster is doing</ControlLabel>
          <Segmented
            options={[
              { value: 'training', label: 'Training' },
              { value: 'inference', label: 'Inference' },
            ]}
            value={workload}
            onChange={setWorkload}
          />
          <ControlLabel>Look at</ControlLabel>
          <Segmented
            options={[
              { value: 'day', label: 'One day' },
              { value: 'minute', label: 'One minute' },
            ]}
            value={window}
            onChange={setWindow}
          />
          <Divider />
          <Readout label="highest" value={percent(highest)} color={C.amber} />
          <Readout label="lowest" value={percent(lowest)} />
          <Readout label="unused on average" value={percent(1 - average)} />
        </>
      }
    >
      <svg
        viewBox="0 0 360 236"
        role="img"
        aria-label={`${workload} over one ${window}, between ${percent(lowest)} and ${percent(highest)}`}
      >
        <rect x={LEFT} y={TOP} width={RIGHT - LEFT} height={BOTTOM - TOP} fill="var(--surface-2)" />
        <path d={`${line}L${RIGHT} ${BOTTOM}L${LEFT} ${BOTTOM}Z`} fill={C.amber} opacity={0.35} />
        <path d={line} fill="none" stroke={C.amber} strokeWidth={2.5} strokeLinejoin="round" />
        <line x1={LEFT} x2={RIGHT} y1={TOP} y2={TOP} stroke={C.rose} strokeWidth={2} strokeDasharray="6 4" />
        <text className="viz-text" x={LEFT} y={22}>
          power reserved for the cluster
        </text>
        {LABELS[window].map((label, i, all) => (
          <text
            key={label}
            className="viz-text"
            x={LEFT + (i / (all.length - 1)) * (RIGHT - LEFT)}
            y={226}
            textAnchor={i === 0 ? 'start' : i === all.length - 1 ? 'end' : 'middle'}
          >
            {label}
          </text>
        ))}
      </svg>
    </Figure>
  )
}
