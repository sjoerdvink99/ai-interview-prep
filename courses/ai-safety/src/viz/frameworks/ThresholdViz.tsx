import { useState } from 'react'
import { fmt } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'

const WEEKS = 156
const START = 40
const CRITICAL = 80
const WEEKS_PER_MONTH = 4.33

const gauss = (i: number) => {
  const r = (k: number) => {
    let t = (i * 7919 + k * 104729 + 0x6d2b79f5) | 0
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return Math.sqrt(-2 * Math.log(Math.max(r(1), 1e-9))) * Math.cos(2 * Math.PI * r(2))
}

export function ThresholdViz() {
  const [growth, setGrowth] = useState(1.5)
  const [every, setEvery] = useState(8)
  const [noise, setNoise] = useState(3)
  const [gap, setGap] = useState(5)
  const [alert, setAlert] = useState(70)
  const [needed, setNeeded] = useState(8)

  const truth = (t: number) => START + (growth / WEEKS_PER_MONTH) * t
  const tCrit = ((CRITICAL - START) / growth) * WEEKS_PER_MONTH
  const evals = Array.from({ length: Math.floor(WEEKS / every) + 1 }, (_, i) => {
    const t = i * every
    return { t, v: truth(t) - gap + noise * gauss(i) }
  })
  const hit = evals.find((e) => e.v >= alert)
  const lead = hit ? tCrit - hit.t : null
  const safe = lead !== null && lead >= needed

  return (
    <Figure
      caption="The blue line is a model's true capability on some dangerous skill, rising as new versions are trained. Dots are evaluations every k weeks: noisy, and biased low because evaluators never fully elicit what the model can do. The rose line is the critical level; the amber line is an early-warning alert threshold set below it. The question every framework faces: does an evaluation cross the alert line early enough to have safeguards ready before the true capability crosses the critical one? Scores are illustrative."
      controls={
        <>
          <Formula>{'\\text{lead} = t_{\\text{critical}} - t_{\\text{alert}}'}</Formula>
          <Slider
            label="growth (points/month)"
            value={growth}
            onChange={setGrowth}
            min={0.5}
            max={5}
            step={0.1}
            digits={1}
            color={C.blue}
          />
          <Slider label="k\ \text{(weeks between evals)}" value={every} onChange={setEvery} min={1} max={26} step={1} digits={0} />
          <Slider label="\sigma\ \text{(eval noise)}" value={noise} onChange={setNoise} min={0} max={10} step={0.5} digits={1} />
          <Slider label="elicitation gap" value={gap} onChange={setGap} min={0} max={20} step={0.5} digits={1} />
          <Slider label="alert threshold" value={alert} onChange={setAlert} min={50} max={80} step={1} digits={0} color={C.amber} />
          <Slider
            label="weeks to ready safeguards"
            value={needed}
            onChange={setNeeded}
            min={0}
            max={30}
            step={1}
            digits={0}
            color={C.aqua}
          />
          <Divider />
          <Readout label="t_{\text{critical}}" value={tCrit <= WEEKS ? `week ${fmt(tCrit, 0)}` : 'beyond chart'} color={C.rose} />
          <Readout label="t_{\text{alert}}" value={hit ? `week ${hit.t}` : 'never'} color={C.amber} />
          <Readout label="lead" value={lead === null ? (tCrit > WEEKS ? 'no crossing yet' : 'missed') : `${fmt(lead, 0)} weeks`} />
          <Readout
            label="verdict"
            value={safe ? 'safeguards in time' : !hit && tCrit > WEEKS ? 'keep watching' : 'too late'}
            color={safe ? C.aqua : !hit && tCrit > WEEKS ? C.muted : C.rose}
          />
        </>
      }
    >
      <Plane x={[0, WEEKS]} y={[30, 100]} width={460} height={300} grid={false}>
        {[0, 52, 104, 156].map((t) => (
          <Label key={t} at={[t, 30]} dy={14} anchor={t === 0 ? 'start' : t === WEEKS ? 'end' : 'middle'} color={C.muted} plain>
            {t === 0 ? 'now' : `year ${t / 52}`}
          </Label>
        ))}
        <Segment from={[0, CRITICAL]} to={[WEEKS, CRITICAL]} color={C.rose} width={2} />
        <Label at={[2, CRITICAL]} dy={-6} anchor="start" color={C.rose} plain>
          critical level
        </Label>
        <Segment from={[0, alert]} to={[WEEKS, alert]} color={C.amber} width={2} />
        <Label at={[2, alert]} dy={-6} anchor="start" color={C.amber} plain>
          alert threshold
        </Label>
        <Path
          points={[
            [0, truth(0)],
            [WEEKS, truth(WEEKS)],
          ]}
          color={C.blue}
          width={3}
        />
        {evals.map((e) => (
          <Dot
            key={e.t}
            at={[e.t, Math.min(99, Math.max(31, e.v))]}
            color={hit && e.t === hit.t ? C.amber : C.blue}
            r={hit && e.t === hit.t ? 6 : 3.5}
            opacity={0.8}
          />
        ))}
        {tCrit <= WEEKS && <Segment from={[tCrit, 30]} to={[tCrit, CRITICAL]} color={C.rose} width={1.5} />}
        {hit && <Segment from={[hit.t, 30]} to={[hit.t, alert]} color={C.amber} width={1.5} />}
      </Plane>
    </Figure>
  )
}
