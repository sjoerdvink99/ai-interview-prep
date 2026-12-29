import { useId, useState } from 'react'
import { fmt, range } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Segmented, Slider, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const Y0 = 2025
const YEARS = 7
const LOG_MIN = 21
const LOG_MAX = 28
const BAND = [2 ** (12 / 14), 2 ** (12 / 5)]

const W = 460
const H = 320
const L = 40
const R = 10
const T = 12
const B = 28

const sx = (t: number) => L + (t / YEARS) * (W - L - R)
const sy = (lc: number) => T + ((LOG_MAX - lc) / (LOG_MAX - LOG_MIN)) * (H - T - B)

const yearsToFall = (factor: number, g: number) => (factor <= 1 ? 0 : Math.log10(factor) / Math.log10(g))
const sup = (n: number) =>
  `10${String(n)
    .split('')
    .map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)])
    .join('')}`
const sci = (lc: number) => {
  const e = Math.floor(lc)
  return `${fmt(10 ** (lc - e), 1)}×${sup(e)}`
}
const fmtYears = (y: number) => (y <= 0 ? 'already' : y > 50 ? 'never' : `${y.toFixed(1)} yr`)

export function EffectiveComputeViz() {
  const clip = useId()
  const [logRef, setLogRef] = useState(25.5)
  const [g, setG] = useState(2.8)
  const [threshold, setThreshold] = useState<'25' | '26'>('25')
  const [frontier, setFrontier] = useState(true)
  const [growth, setGrowth] = useState(4)

  const logThr = Number(threshold)
  const needed = (t: number, gain: number) => logRef - t * Math.log10(gain)
  const line = (f: (t: number) => number) =>
    range(57)
      .map((k) => (k / 56) * YEARS)
      .map((t, i) => `${i ? 'L' : 'M'}${sx(t).toFixed(1)},${sy(f(t)).toFixed(1)}`)
      .join(' ')
  const ts = range(57).map((k) => (k / 56) * YEARS)
  const band = `${line((t) => needed(t, BAND[1]))} ${ts
    .slice()
    .reverse()
    .map((t) => `L${sx(t).toFixed(1)},${sy(needed(t, BAND[0])).toFixed(1)}`)
    .join(' ')} Z`

  const cross = yearsToFall(10 ** (logRef - logThr), g)
  const crossRange = [yearsToFall(10 ** (logRef - logThr), BAND[1]), yearsToFall(10 ** (logRef - logThr), BAND[0])]
  const halving = (12 * Math.log(2)) / Math.log(g)
  const perTen = 1 / Math.log10(g)

  return (
    <Figure
      caption="A model trained in 2025 with the compute you choose (blue dot). The falling blue line is the training compute a later model needs to match it, if algorithms keep getting more efficient at your rate; the shaded band uses halving times of 5 to 14 months, roughly the 95% interval Epoch AI estimated for language models from 2012 to 2023. The amber line is a fixed legal threshold. Where the blue line crosses it, a model with the same capability no longer triggers the rule. The optional violet line shows frontier training runs growing at your rate from about 10^26 FLOP in 2025. All rates are rough estimates and differ by task; vary them."
      controls={
        <>
          <Formula>
            {
              'C_{\\text{match}}(t) = \\frac{C_{\\text{ref}}}{g^{\\,t - 2025}}, \\qquad t^* = \\frac{\\log(C_{\\text{ref}}/C_{\\text{thr}})}{\\log g}'
            }
          </Formula>
          <Slider
            label="\log_{10} C_{\text{ref}}\ \text{(2025 model, FLOP)}"
            value={logRef}
            onChange={setLogRef}
            min={24}
            max={27}
            step={0.1}
            digits={1}
            color={C.blue}
          />
          <Slider
            label="g\ \text{(efficiency gain per year, ×)}"
            value={g}
            onChange={setG}
            min={1.2}
            max={10}
            step={0.1}
            digits={1}
            color={C.blue}
          />
          <Segmented
            options={[
              { value: '25', label: `${sup(25)} (EU)` },
              { value: '26', label: `${sup(26)} (SB 53, Korea)` },
            ]}
            value={threshold}
            onChange={setThreshold}
          />
          <Toggle label="show frontier training compute" checked={frontier} onChange={setFrontier} />
          {frontier && (
            <Slider
              label="frontier growth per year (×)"
              value={growth}
              onChange={setGrowth}
              min={1}
              max={8}
              step={0.1}
              digits={1}
              color={C.violet}
            />
          )}
          <Divider />
          <Readout label="halving time" value={`${fmt(halving, 1)} months`} />
          <Readout label="years per 10× saving" value={`${fmt(perTen, 1)} yr`} />
          <Readout label="needed in 2028" value={sci(needed(3, g))} color={C.blue} />
          <Readout
            label="falls below threshold in"
            value={`${fmtYears(cross)} (${fmtYears(crossRange[0])}–${fmtYears(crossRange[1])})`}
            color={C.amber}
          />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        <clipPath id={clip}>
          <rect x={L} y={T} width={W - L - R} height={H - T - B} />
        </clipPath>
        {range(LOG_MAX - LOG_MIN + 1).map((k) => {
          const lc = LOG_MIN + k
          return (
            <g key={lc}>
              <line x1={L} x2={W - R} y1={sy(lc)} y2={sy(lc)} stroke={C.faint} strokeDasharray="2 4" />
              <text className="viz-text" x={L - 6} y={sy(lc) + 4} textAnchor="end" fill={C.muted}>
                {sup(lc)}
              </text>
            </g>
          )
        })}
        {range(YEARS + 1).map((t) => (
          <text
            key={t}
            className="viz-text"
            x={sx(t)}
            y={H - 8}
            textAnchor={t === 0 ? 'start' : t === YEARS ? 'end' : 'middle'}
            fill={C.muted}
          >
            {Y0 + t}
          </text>
        ))}
        <path d={band} clipPath={`url(#${clip})`} fill={C.blue} opacity={0.12} />
        <line x1={L} x2={W - R} y1={sy(logThr)} y2={sy(logThr)} stroke={C.amber} strokeWidth={2.5} />
        <text className="viz-word" x={W - R - 4} y={sy(logThr) - 6} textAnchor="end" fill={C.amber}>
          {`threshold ${sup(logThr)} FLOP`}
        </text>
        {frontier && (
          <path
            d={line((t) => 26 + t * Math.log10(growth))}
            clipPath={`url(#${clip})`}
            fill="none"
            stroke={C.violet}
            strokeWidth={2}
            strokeDasharray="6 4"
          />
        )}
        {frontier && (
          <text className="viz-word" x={sx(0.3)} y={sy(26 + 0.3 * Math.log10(growth)) - 8} fill={C.violet}>
            frontier runs
          </text>
        )}
        <path d={line((t) => needed(t, g))} clipPath={`url(#${clip})`} fill="none" stroke={C.blue} strokeWidth={3} />
        <circle cx={sx(0)} cy={sy(logRef)} r={6} fill={C.blue} />
        {cross > 0 && cross <= YEARS && (
          <g>
            <line x1={sx(cross)} x2={sx(cross)} y1={sy(logThr)} y2={H - B} stroke={C.amber} strokeDasharray="3 3" />
            <circle cx={sx(cross)} cy={sy(logThr)} r={5} fill={C.amber} />
            <text
              className="viz-word"
              x={sx(cross) + (cross > 3.5 ? -6 : 6)}
              y={sy(logThr) + 18}
              textAnchor={cross > 3.5 ? 'end' : 'start'}
              fill={C.amber}
            >
              {`same capability below the line, ${(Y0 + cross).toFixed(1)}`}
            </text>
          </g>
        )}
      </svg>
    </Figure>
  )
}
