import { useState } from 'react'
import { fmt, linspace, type Vec } from '@core/lib/math'
import { GPU_YEARS, bestInterval, minutesBetweenFailures, wastedShare } from '../../lib/tour'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'

const CLUSTERS = { '4,000': 4000, '16,384': 16_384, '100,000': 100_000 }
type Cluster = keyof typeof CLUSTERS

const LONGEST = 120
const WORST = 0.6
const percent = (share: number) => `${Math.round(share * 100)}%`

export function FailureViz() {
  const [cluster, setCluster] = useState<Cluster>('16,384')
  const [gpuYears, setGpuYears] = useState(GPU_YEARS)
  const [save, setSave] = useState(0.5)
  const [restart, setRestart] = useState(5)
  const [betweenSaves, setBetweenSaves] = useState(60)

  const between = minutesBetweenFailures(CLUSTERS[cluster], gpuYears)
  const best = bestInterval(save, between)
  const wasted = wastedShare(betweenSaves, save, restart, between)
  const least = wastedShare(best, save, restart, between)
  const curve = linspace(0.5, LONGEST, 240)
    .map((t): Vec => [t, wastedShare(t, save, restart, between)])
    .filter(([, share]) => share <= WORST)

  return (
    <Figure
      caption="How much of the cluster's time is wasted, for each choice of time between saves. The round dot is your choice. The dashed line marks the best one."
      controls={
        <>
          <ControlLabel>GPUs in the cluster</ControlLabel>
          <Segmented options={Object.keys(CLUSTERS) as Cluster[]} value={cluster} onChange={setCluster} />
          <Slider label="minutes between saves" value={betweenSaves} onChange={setBetweenSaves} min={1} max={LONGEST} step={1} digits={0} />
          <Slider label="minutes to save" value={save} onChange={setSave} min={0.1} max={15} step={0.1} digits={1} color={C.orange} />
          <Slider label="minutes to restart" value={restart} onChange={setRestart} min={1} max={60} step={1} digits={0} color={C.rose} />
          <Slider
            label="years between failures of one GPU"
            value={gpuYears}
            onChange={setGpuYears}
            min={1}
            max={20}
            step={0.1}
            digits={1}
          />
          <Divider />
          <Readout
            label="a failure every"
            value={between < 120 ? `${fmt(between, 0)} min` : `${fmt(between / 60, 1)} hours`}
            color={C.rose}
          />
          <Readout label="useful time now" value={percent(1 - wasted)} />
          <Readout label="best time between saves" value={`${fmt(best, best < 10 ? 1 : 0)} min`} />
          <Readout label="useful time at best" value={percent(1 - least)} color={C.aqua} />
        </>
      }
    >
      <Plane x={[0, LONGEST]} y={[-0.09, WORST + 0.06]} width={360} height={270} grid={false} axes={false}>
        {[0, 0.2, 0.4, 0.6].map((share) => (
          <g key={share}>
            <Segment from={[0, share]} to={[LONGEST, share]} color={C.faint} width={1} dashed={false} />
            {share > 0 && (
              <Label at={[LONGEST, share]} dy={-4} anchor="end" color={C.muted} plain>
                {`${percent(share)} wasted`}
              </Label>
            )}
          </g>
        ))}
        {[0, 30, 60, 90, 120].map((minutes) => (
          <Label
            key={minutes}
            at={[minutes, 0]}
            dy={16}
            anchor={minutes === 0 ? 'start' : minutes === LONGEST ? 'end' : 'middle'}
            color={C.muted}
            plain
          >
            {minutes === LONGEST ? '120 min' : minutes}
          </Label>
        ))}
        {best <= LONGEST && <Segment from={[best, 0]} to={[best, Math.min(least, WORST)]} color={C.aqua} width={2.5} />}
        <Path points={curve} color={C.rose} width={3} />
        <Dot at={[betweenSaves, Math.min(wasted, WORST)]} color={C.ink} r={7} />
      </Plane>
    </Figure>
  )
}
