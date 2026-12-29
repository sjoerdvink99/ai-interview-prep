import { useState } from 'react'
import { fmt, linspace } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'

const X: [number, number] = [-2.6, 6]
const Y: [number, number] = [-14, 150]
const T0 = -2
const T1 = 6
const BASE = 50
const GRID = linspace(T0, T1, 161)

const fmtWhen = (t: number) => (t <= 0 ? 'already' : t > T1 ? `beyond +${T1} yr` : `+${fmt(t, 1)} yr`)

export function OpenLagViz() {
  const [growth, setGrowth] = useState(12)
  const [lag, setLag] = useState(12)
  const [catchUp, setCatchUp] = useState(0)
  const [threshold, setThreshold] = useState(80)

  const lagAt = (t: number) => Math.max(0, lag - catchUp * t) / 12
  const closed = (t: number) => BASE + growth * t
  const open = (t: number) => BASE + growth * (t - lagAt(t))

  const tClosed = (threshold - BASE) / growth
  let [lo, hi] = [-60, 120]
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2
    if (open(mid) < threshold) lo = mid
    else hi = mid
  }
  const tOpen = hi
  const gap = tOpen - Math.max(tClosed, 0)
  const show = (t: number) => t >= T0 && t <= T1

  return (
    <Figure
      caption="Capability of the best closed model (violet) and the best open-weights model (aqua) over time, on an arbitrary index. The open frontier follows the closed one with a lag, which can shrink if open developers catch up. The rose line is a dangerous capability threshold. The shaded window is the time between closed models crossing it, when safeguards and access controls still apply, and open models crossing it, after which anyone can run the capability without them. All values are illustrative."
      controls={
        <>
          <Formula>{'\\text{open}(t) = \\text{closed}\\big(t - \\text{lag}(t)\\big)'}</Formula>
          <Slider label="lag today (months)" value={lag} onChange={setLag} min={0} max={36} step={1} digits={0} color={C.aqua} />
          <Slider label="catch-up (months/yr)" value={catchUp} onChange={setCatchUp} min={0} max={6} step={0.5} digits={1} color={C.aqua} />
          <Slider
            label="frontier growth (pts/yr)"
            value={growth}
            onChange={setGrowth}
            min={4}
            max={30}
            step={1}
            digits={0}
            color={C.violet}
          />
          <Slider label="threshold" value={threshold} onChange={setThreshold} min={20} max={140} step={1} digits={0} color={C.rose} />
          <Divider />
          <Readout label="closed crosses" value={fmtWhen(tClosed)} color={C.violet} />
          <Readout label="open crosses" value={fmtWhen(tOpen)} color={C.aqua} />
          <Readout label="window left" value={gap <= 0 ? 'none' : `${fmt(gap * 12, 0)} months`} color={C.rose} />
        </>
      }
    >
      <Plane x={X} y={Y} width={460} height={320} grid={false}>
        <Segment from={[T0, 0]} to={[T1, 0]} color={C.faint} width={1} dashed={false} />
        <Segment from={[0, 0]} to={[0, 145]} color={C.faint} width={1} />
        {[-2, 0, 2, 4, 6].map((t) => (
          <Label key={t} at={[t, 0]} dy={16} anchor={t === T1 ? 'end' : 'middle'} color={C.muted} plain>
            {t === 0 ? 'today' : t > 0 ? `+${t} yr` : `${t} yr`}
          </Label>
        ))}
        {gap > 0 && show(Math.max(tClosed, 0)) && (
          <Path
            points={[
              [Math.max(tClosed, 0), 0],
              [Math.min(tOpen, T1), 0],
              [Math.min(tOpen, T1), 145],
              [Math.max(tClosed, 0), 145],
            ]}
            closed
            color="none"
            width={0}
            fill={C.rose}
            opacity={0.1}
          />
        )}
        <Segment from={[T0, threshold]} to={[T1, threshold]} color={C.rose} width={2} dashed={false} />
        <Label at={[T0, threshold]} dy={-6} anchor="start" color={C.rose} plain>
          dangerous capability
        </Label>
        <Path points={GRID.map((t) => [t, closed(t)])} color={C.violet} width={3} />
        <Path points={GRID.map((t) => [t, open(t)])} color={C.aqua} width={3} />
        <Label at={[T1, closed(T1)]} dy={-8} anchor="end" color={C.violet} plain>
          closed
        </Label>
        <Label at={[T1, open(T1)]} dy={16} anchor="end" color={C.aqua} plain>
          open
        </Label>
        {show(tClosed) && <Dot at={[tClosed, threshold]} color={C.violet} r={6} />}
        {show(tOpen) && <Dot at={[tOpen, threshold]} color={C.aqua} r={6} />}
      </Plane>
    </Figure>
  )
}
