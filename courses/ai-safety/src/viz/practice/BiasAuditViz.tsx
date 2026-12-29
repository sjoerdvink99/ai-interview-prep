import { useState } from 'react'
import { fmt } from '@core/lib/math'
import { Bars } from '@core/viz/Bars'
import { Divider, Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const GROUPS = ['group A', 'group B', 'group C', 'group D']
const FIXED_N = [400, 300, 200]

const erf = (x: number) => {
  const s = Math.sign(x)
  const a = Math.abs(x)
  const t = 1 / (1 + 0.3275911 * a)
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a)
  return s * y
}

const pValue = (p1: number, n1: number, p2: number, n2: number) => {
  const pooled = (p1 * n1 + p2 * n2) / (n1 + n2)
  const se = Math.sqrt(pooled * (1 - pooled) * (1 / n1 + 1 / n2))
  if (se === 0) return 1
  const z = Math.abs(p1 - p2) / se
  return 1 - erf(z / Math.SQRT2)
}

const W = 440
const H = 210
const TOP = 30
const PLOT = 130
const MAX = 1.2

export function BiasAuditViz() {
  const [rates, setRates] = useState([0.3, 0.27, 0.21, 0.2])
  const [nD, setND] = useState(30)

  const n = [...FIXED_N, nD]
  const best = rates.indexOf(Math.max(...rates))
  const ratios = rates.map((r) => (rates[best] > 0 ? r / rates[best] : 1))
  const ps = rates.map((r, i) => (i === best ? 1 : pValue(rates[best], n[best], r, n[i])))
  const failing = ratios.filter((r) => r < 0.8).length
  const minRatio = Math.min(...ratios)
  const worst = ratios.indexOf(minRatio)
  const slot = W / GROUPS.length
  const y = (v: number) => TOP + PLOT - (Math.min(v, MAX) / MAX) * PLOT

  return (
    <Figure
      caption="A bias audit of Tidewell’s CV screener for its New York office, in the style of NYC Local Law 144. Top: the share of applicants in each group the tool advances (drag the bars). Bottom: each group’s impact ratio, its selection rate divided by the highest group’s. Below the dashed line at 0.8 the four-fifths rule of thumb flags possible adverse impact. Under each bar, the p-value of a two-proportion test against the top group asks whether the gap could be chance at that sample size. Groups and numbers are illustrative."
      controls={
        <>
          <Formula>{'\\text{IR}_g = \\dfrac{\\text{selection rate}_g}{\\max_h \\text{selection rate}_h}'}</Formula>
          <Slider label="applicants in group D" value={nD} onChange={setND} min={5} max={400} step={5} digits={0} color={C.violet} />
          <Divider />
          {GROUPS.map((g, i) => (
            <Readout key={g} label={`\\text{${g}: ${n[i]} applicants}`} value={`${Math.round(rates[i] * n[i])} advanced`} />
          ))}
          <Divider />
          <Readout label="lowest impact ratio" value={`${fmt(minRatio, 2)} (${GROUPS[worst]})`} color={minRatio < 0.8 ? C.rose : C.aqua} />
          <Readout label="groups below 0.8" value={failing} color={failing ? C.rose : C.aqua} />
          <Readout
            label="significant at 5%"
            value={
              ps.filter((p, i) => i !== best && p < 0.05).length
                ? ps
                    .map((p, i) => (i !== best && p < 0.05 ? GROUPS[i] : null))
                    .filter(Boolean)
                    .join(', ')
                : 'none'
            }
          />
        </>
      }
    >
      <div className="figure-stack">
        <Bars
          values={rates}
          labels={GROUPS}
          domain={[0, 0.6]}
          color={C.blue}
          onChange={(i, v) => setRates(rates.map((r, j) => (j === i ? Math.round(v * 100) / 100 : r)))}
          title="selection rate (drag)"
          height={190}
          width={W}
        />
        <svg viewBox={`0 0 ${W} ${H}`}>
          <text className="viz-text" x={0} y={12}>
            impact ratio
          </text>
          <line x1={0} x2={W} y1={y(0)} y2={y(0)} stroke={C.faint} />
          {rates.map((_, i) => {
            const cx = slot * (i + 0.5)
            const bw = Math.min(56, slot * 0.62)
            const r = ratios[i]
            const low = r < 0.8
            return (
              <g key={i}>
                <rect x={cx - bw / 2} y={y(r)} width={bw} height={Math.max(1, y(0) - y(r))} rx={4} fill={low ? C.rose : C.aqua} />
                <text className="viz-text" x={cx} y={y(r) - 6} textAnchor="middle">
                  {fmt(r, 2)}
                </text>
                <text className="viz-text" x={cx} y={y(0) + 16} textAnchor="middle" fill={C.muted}>
                  {i === best ? 'reference' : `p = ${fmt(ps[i], 3)}`}
                </text>
                <text className="viz-text" x={cx} y={y(0) + 32} textAnchor="middle" fill={C.muted}>
                  {GROUPS[i]}
                </text>
              </g>
            )
          })}
          <line x1={0} x2={W} y1={y(0.8)} y2={y(0.8)} stroke={C.amber} strokeWidth={2} strokeDasharray="5 5" />
          <text className="viz-text" x={W} y={y(0.8) - 4} textAnchor="end" fill={C.amber}>
            four-fifths line
          </text>
        </svg>
      </div>
    </Figure>
  )
}
