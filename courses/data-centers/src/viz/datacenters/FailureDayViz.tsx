import { useState } from 'react'
import { minutesBetweenFailures } from '../../lib/tour'
import { ControlLabel, Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const CLUSTERS = { '1': 1, '1,000': 1000, '16,384': 16_384, '100,000': 100_000 }
type Cluster = keyof typeof CLUSTERS

const ROWS = 4
const HOURS_PER_ROW = 6
const DAY = 24 * 60
const LEFT = 40
const WIDTH = 312

const describe = (minutes: number) => {
  if (minutes < 120) return `${Math.round(minutes)} minutes`
  if (minutes < 2 * DAY) return `${(minutes / 60).toFixed(1)} hours`
  if (minutes < 365 * DAY) return `${(minutes / DAY).toFixed(1)} days`
  return `${(minutes / DAY / 365).toFixed(1)} years`
}

export function FailureDayViz() {
  const [cluster, setCluster] = useState<Cluster>('16,384')
  const between = minutesBetweenFailures(CLUSTERS[cluster])
  const failures = Array.from({ length: Math.floor(DAY / between) }, (_, i) => (i + 1) * between)

  return (
    <Figure
      caption="One day in four rows of six hours. Each rose bolt is a failure that stops the job. They are evenly spaced here. Real ones come at random."
      controls={
        <>
          <ControlLabel>GPUs in the cluster</ControlLabel>
          <Segmented options={Object.keys(CLUSTERS) as Cluster[]} value={cluster} onChange={setCluster} />
          <Divider />
          <Readout label="one GPU fails every" value={describe(minutesBetweenFailures(1))} />
          <Readout label="the job stops every" value={describe(between)} color={C.rose} />
          <Readout label="stops today" value={failures.length} />
        </>
      }
    >
      <svg viewBox="0 0 360 196" role="img" aria-label={`${cluster} GPUs. The job stops every ${describe(between)}`}>
        {Array.from({ length: ROWS }, (_, row) => (
          <g key={row}>
            <text className="viz-text" x={0} y={row * 48 + 31}>
              {String(row * HOURS_PER_ROW).padStart(2, '0')}:00
            </text>
            <rect x={LEFT} y={row * 48 + 18} width={WIDTH} height={18} rx={3} fill={C.violet} opacity={0.35} />
          </g>
        ))}
        {failures.map((minute) => {
          const row = Math.min(ROWS - 1, Math.floor(minute / (HOURS_PER_ROW * 60)))
          const x = LEFT + (minute / (HOURS_PER_ROW * 60) - row) * WIDTH
          return (
            <path
              key={minute}
              d={`M${x + 3} ${row * 48 + 8}L${x - 4} ${row * 48 + 27}H${x + 2}L${x - 2} ${row * 48 + 44}L${x + 6} ${row * 48 + 23}H${x}Z`}
              fill={C.rose}
            />
          )
        })}
      </svg>
    </Figure>
  )
}
