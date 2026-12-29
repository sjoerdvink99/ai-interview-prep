import { useState } from 'react'
import { fmt } from '@core/lib/math'
import { ControlLabel, Divider, Figure, Readout, Slider, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

interface Duty {
  text: string
  on: boolean
}

const W = 460
const COL = W / 3
const TOP = 58
const ROW = 40

const sci = (logC: number) => {
  const e = Math.floor(logC)
  return `${fmt(10 ** (logC - e), 1)}×10^${e}`
}

const money = (m: number) => (m >= 1000 ? `$${fmt(m / 1000, 1)}B` : `$${fmt(m, 0)}M`)

export function DeveloperCheckerViz() {
  const [logC, setLogC] = useState(25.5)
  const [logRev, setLogRev] = useState(2.5)
  const [general, setGeneral] = useState(true)
  const [open, setOpen] = useState(false)

  const revenue = 10 ** logRev
  const frontier = logC > 26
  const large = frontier && revenue > 500
  const gpai = general && logC > 23
  const systemic = gpai && logC > 25

  const ca: Duty[] = [
    { text: 'frontier developer (over 10^26)', on: frontier },
    { text: 'transparency report at release', on: frontier },
    { text: 'critical incidents: 15 days / 24 h', on: frontier },
    { text: 'whistleblower protections', on: frontier },
    { text: 'publish a frontier AI framework', on: large },
    { text: 'risk summaries to Cal OES', on: large },
  ]
  const ny: Duty[] = [
    { text: 'frontier developer (over 10^26)', on: frontier },
    { text: 'transparency report at release', on: frontier },
    { text: 'critical incidents: 72 h / 24 h', on: frontier },
    { text: 'large: revenue over $500M', on: large },
    { text: 'publish a frontier AI framework', on: large },
    { text: 'disclosure statement to DFS', on: large },
  ]
  const eu: Duty[] = [
    { text: 'general-purpose model', on: gpai },
    { text: 'technical documentation', on: gpai && (!open || systemic) },
    { text: 'copyright policy, data summary', on: gpai },
    { text: 'systemic risk (over 10^25)', on: systemic },
    { text: 'evaluate, mitigate, secure', on: systemic },
    { text: 'serious incidents to AI Office', on: systemic },
  ]
  const cols = [
    { name: 'California SB 53', duties: ca },
    { name: 'New York RAISE', duties: ny },
    { name: 'EU AI Act', duties: eu },
  ]
  const H = TOP + ROW * 6 + 10

  return (
    <Figure
      caption="A developer that trains a model and offers it in California, New York and the EU. Set its training compute and annual revenue and see which duties switch on in each place. California and New York count compute including fine-tuning and other later training; both use 10^26 operations to define a frontier model and $500 million in revenue to define a large developer. The EU counts compute for its systemic-risk presumption at 10^25 FLOP, and does not look at revenue. New York’s law applies from 1 January 2027. Simplified: the laws have further conditions and exceptions, and the EU's 10^23 figure is only an indicative test for what counts as a general-purpose model."
      controls={
        <>
          <Slider
            label="\log_{10}\ \text{training compute}"
            value={logC}
            onChange={setLogC}
            min={22}
            max={27.5}
            step={0.05}
            digits={2}
            color={C.violet}
          />
          <Slider
            label="\log_{10}\ \text{revenue (\$M)}"
            value={logRev}
            onChange={setLogRev}
            min={0}
            max={5}
            step={0.05}
            digits={2}
            color={C.amber}
          />
          <Toggle label="general-purpose model (not narrow)" checked={general} onChange={setGeneral} />
          <Toggle label="released under an open-source licence" checked={open} onChange={setOpen} />
          <Divider />
          <Readout label="compute" value={sci(logC)} color={C.violet} />
          <Readout label="revenue" value={money(revenue)} color={C.amber} />
          <Divider />
          <ControlLabel>Duties that apply</ControlLabel>
          {cols.map((c) => (
            <Readout key={c.name} label={c.name} value={`${c.duties.filter((d) => d.on).length} / ${c.duties.length}`} color={C.blue} />
          ))}
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        {cols.map((c, i) => (
          <g key={c.name} transform={`translate(${i * COL},0)`}>
            <rect x={4} y={4} width={COL - 8} height={H - 8} rx={10} fill="none" stroke={C.faint} />
            <text className="viz-label" x={COL / 2} y={30} textAnchor="middle" fill={C.blue}>
              {c.name}
            </text>
            {c.duties.map((d, j) => {
              const y = TOP + j * ROW
              const heading = j === 0 || (i === 1 && j === 3)
              return (
                <g key={d.text} opacity={d.on ? 1 : 0.35}>
                  <rect
                    x={12}
                    y={y}
                    width={14}
                    height={14}
                    rx={3}
                    fill={d.on ? (heading ? C.violet : C.blue) : 'none'}
                    stroke={d.on ? 'none' : C.muted}
                  />
                  <foreignObject x={32} y={y - 3} width={COL - 42} height={ROW}>
                    <div style={{ fontSize: 11.5, lineHeight: 1.25, color: d.on ? C.ink : C.muted, fontWeight: heading ? 600 : 400 }}>
                      {d.text}
                    </div>
                  </foreignObject>
                </g>
              )
            })}
          </g>
        ))}
      </svg>
    </Figure>
  )
}
