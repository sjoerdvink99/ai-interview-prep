import { useState } from 'react'
import { fmt } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Slider, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const STAGES = ['happen', 'noticed', 'reported', 'acted on']
const W = 460
const H = 300
const TOP = 44
const ROW = 58
const COL = [{ x: 20 }, { x: 250 }]
const BAR = 190

export function IncidentFunnelViz() {
  const [serious, setSerious] = useState(10)
  const [ratio, setRatio] = useState(30)
  const [coverage, setCoverage] = useState(0.6)
  const [duty, setDuty] = useState(false)
  const [blameless, setBlameless] = useState(false)
  const [protect, setProtect] = useState(false)
  const [followUp, setFollowUp] = useState(false)

  const act = followUp ? 0.9 : 0.4
  const seriousReport = Math.min(0.95, (duty ? 0.85 : 0.3) + (blameless ? 0.05 : 0) + (protect ? 0.1 : 0))
  const nearReport = blameless ? 0.45 : 0.05
  const near = serious * ratio

  const columns = [
    { title: 'near misses', color: C.amber, rates: [1, coverage * 0.5, nearReport, act], start: near },
    { title: 'serious incidents', color: C.rose, rates: [1, Math.min(1, coverage * 1.4), seriousReport, act], start: serious },
  ].map((c) => ({ ...c, counts: c.rates.reduce<number[]>((acc, r, i) => [...acc, (i === 0 ? c.start : acc[i - 1]) * r], []) }))

  const learnNear = columns[0].counts[3]
  const learnSerious = columns[1].counts[3]
  const unreported = columns[1].counts[0] - columns[1].counts[2]
  const n = (v: number) => (v >= 10 ? Math.round(v).toString() : fmt(v, 1))

  return (
    <Figure
      caption="Two reporting funnels for one organisation’s AI systems over a year. Left: near misses, the failures that were caught or happened to cause no harm. Right: serious incidents. Each bar is the expected number still in the funnel after that stage, scaled within its column. Legal duties mostly widen the right funnel at the reporting stage; the left one, where most of the learning signal is, depends on culture. All rates are illustrative."
      controls={
        <>
          <Formula>{'\\text{learned} = N \\cdot p_{\\text{notice}} \\cdot p_{\\text{report}} \\cdot p_{\\text{act}}'}</Formula>
          <Slider
            label="serious incidents per year"
            value={serious}
            onChange={setSerious}
            min={1}
            max={50}
            step={1}
            digits={0}
            color={C.rose}
          />
          <Slider
            label="near misses per serious incident"
            value={ratio}
            onChange={setRatio}
            min={1}
            max={300}
            step={1}
            digits={0}
            color={C.amber}
          />
          <Slider
            label="monitoring coverage"
            value={coverage}
            onChange={setCoverage}
            min={0.05}
            max={1}
            step={0.05}
            digits={2}
            color={C.violet}
          />
          <Toggle label="legal duty to report serious incidents" checked={duty} onChange={setDuty} />
          <Toggle label="blameless, confidential reporting" checked={blameless} onChange={setBlameless} />
          <Toggle label="whistleblower protection" checked={protect} onChange={setProtect} />
          <Toggle label="someone owns the follow-up" checked={followUp} onChange={setFollowUp} />
          <Divider />
          <Readout label="serious, never reported" value={n(unreported)} color={C.rose} />
          <Readout label="lessons from serious" value={n(learnSerious)} />
          <Readout label="lessons from near misses" value={n(learnNear)} color={C.amber} />
          <Readout label="lessons learned per year" value={n(learnNear + learnSerious)} color={C.aqua} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        {columns.map((c, ci) => (
          <g key={c.title}>
            <text className="viz-text" x={COL[ci].x} y={16} fill={c.color}>
              {c.title}
            </text>
            {c.counts.map((v, i) => {
              const y = TOP + i * ROW
              const w = Math.max(2, (v / c.start) * BAR)
              return (
                <g key={i}>
                  <text className="viz-text" x={COL[ci].x} y={y - 6} fill={C.muted}>
                    {STAGES[i]}
                  </text>
                  <rect x={COL[ci].x} y={y} width={BAR} height={20} rx={4} fill={C.faint} opacity={0.35} />
                  <rect x={COL[ci].x} y={y} width={w} height={20} rx={4} fill={i === 3 ? C.aqua : c.color} opacity={i === 0 ? 0.9 : 0.75} />
                  <text
                    className="viz-text"
                    x={COL[ci].x + Math.min(w + 6, BAR - 4)}
                    y={y + 15}
                    textAnchor={w + 6 > BAR - 30 ? 'end' : 'start'}
                  >
                    {n(v)}
                  </text>
                </g>
              )
            })}
          </g>
        ))}
        <text className="viz-text" x={0} y={H - 6} fill={C.muted}>
          a regulator sees at most the right column’s “reported” bar
        </text>
      </svg>
    </Figure>
  )
}
