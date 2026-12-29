import { useMemo, useState } from 'react'
import { range, type Vec } from '@core/lib/math'
import { Chart } from '../Chart'
import { ControlLabel, Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Segment } from '@core/viz/Plane'
import { accuracyAt, audit, MONTHS, shareAt, USES } from './simulate'

const percent = (value: number) => `${Math.round(value * 100)}%`

export function DriftViz() {
  const [month, setMonth] = useState(0)
  const [sample, setSample] = useState(100)
  const { checks, firstAlarm } = useMemo(() => audit(sample, 7), [sample])
  return (
    <Figure
      caption="An invented assistant whose skills never change. Only the mix of requests changes. The dashed line is the score from before release. The curve is the true quality for that month's requests. Dots are monthly checks on a random sample, with 95% intervals. A check turns orange when its whole interval is below the release score."
      controls={
        <>
          <Slider label="Month" value={month} onChange={setMonth} min={0} max={MONTHS} step={1} digits={0} />
          <Slider label="Answers checked per month" value={sample} onChange={setSample} min={50} max={1000} step={50} digits={0} />
          <Divider />
          <ControlLabel>Share of requests this month</ControlLabel>
          {USES.map((use) => (
            <Readout key={use.name} label={`${use.name} (${percent(use.accuracy)} right)`} value={percent(shareAt(use, month))} />
          ))}
          <Divider />
          <Readout label="Score before release" value={percent(accuracyAt(0))} color={C.muted} />
          <Readout label="True quality now" value={percent(accuracyAt(month))} color={C.blue} />
          <Readout label="First alarm" value={firstAlarm === undefined ? 'none' : `month ${firstAlarm}`} color={C.orange} />
        </>
      }
    >
      <Chart
        x={{ range: [0, MONTHS], ticks: [0, 3, 6, 9, 12], label: 'Months after release' }}
        y={{ range: [0.5, 1], ticks: [0.5, 0.6, 0.7, 0.8, 0.9, 1], label: 'Answers that are right', format: percent }}
        height={360}
      >
        <Segment from={[0, accuracyAt(0)]} to={[MONTHS, accuracyAt(0)]} color={C.muted} />
        <Segment from={[month, 0.5]} to={[month, 1]} color={C.faint} />
        <Path points={range(MONTHS + 1).map((m): Vec => [m, accuracyAt(m)])} color={C.blue} />
        {checks.map((check) => {
          const color = check.alarm ? C.orange : C.muted
          return (
            <g key={check.month}>
              <Segment
                from={[check.month, check.share - check.margin]}
                to={[check.month, check.share + check.margin]}
                color={color}
                dashed={false}
              />
              <Dot at={[check.month, check.share]} color={color} />
            </g>
          )
        })}
        <Label at={[MONTHS, accuracyAt(0)]} dy={-9} anchor="end" color={C.muted} plain>
          score before release
        </Label>
      </Chart>
    </Figure>
  )
}
