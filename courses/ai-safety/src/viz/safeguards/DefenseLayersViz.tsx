import { useState } from 'react'
import { fmt, range } from '@core/lib/math'
import { ControlLabel, Divider, Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const LAYERS = ['safety training', 'input classifier', 'output classifier', 'monitoring']

const erf = (x: number) => {
  const s = Math.sign(x)
  const a = Math.abs(x)
  const t = 1 / (1 + 0.3275911 * a)
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a)
  return s * y
}
const cdf = (x: number) => 0.5 * (1 + erf(x / Math.SQRT2))
const quantile = (p: number) => {
  let [lo, hi] = [-8, 8]
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2
    if (cdf(mid) < p) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}
const catchRate = (budget: number, sep: number) => 1 - cdf(quantile(1 - budget) - sep)

const W = 460
const H = 360
const SLAB_TOP = 30
const SLAB_H = 130
const PLOT = { x: 40, y: 220, w: 400, h: 110 }
const B_MAX = 0.1
const OFFSETS = [0.1, 0.85, 0.35, 0.65]

export function DefenseLayersViz() {
  const [catches, setCatches] = useState([0.9, 0.7, 0.7, 0.5])
  const [rho, setRho] = useState(0.3)
  const [budget, setBudget] = useState(0.02)
  const [sep, setSep] = useState(2)

  const misses = catches.map((c) => 1 - c)
  const independent = misses.reduce((a, m) => a * m, 1)
  const correlated = Math.min(...misses)
  const pass = (1 - rho) * independent + rho * correlated
  const caught = catchRate(budget, sep)
  const slot = W / LAYERS.length
  const curve = range(100)
    .map((k) => {
      const b = 0.001 + (k / 99) * (B_MAX - 0.001)
      return `${PLOT.x + (b / B_MAX) * PLOT.w},${PLOT.y + PLOT.h - catchRate(b, sep) * PLOT.h}`
    })
    .join(' ')

  return (
    <Figure
      caption="Top: four safeguard layers, each with a hole sized by the share of harmful attempts it misses. If the layers fail independently, an attempt must find a hole in every one, and the chance multiplies down. If they fail together (the same trick fools them all), the stack is only as good as its best layer. Bottom: AI control with a trusted monitor that scores every action of a stronger, untrusted model; humans audit only the most suspicious fraction. The curve shows the chance an attack lands in the audited fraction. All numbers are illustrative."
      controls={
        <>
          <Formula>{'P_{\\text{pass}} = (1-\\rho)\\prod_i (1-c_i) + \\rho \\min_i (1-c_i)'}</Formula>
          {LAYERS.map((name, i) => (
            <Slider
              key={name}
              label={`c_${i + 1}\\ \\text{(${name})}`}
              value={catches[i]}
              onChange={(v) => setCatches(catches.map((c, j) => (j === i ? v : c)))}
              min={0}
              max={0.99}
              step={0.01}
              digits={2}
              color={C.aqua}
            />
          ))}
          <Slider label="\rho\ \text{(correlation)}" value={rho} onChange={setRho} min={0} max={1} step={0.01} digits={2} color={C.rose} />
          <Divider />
          <Readout label="P_{\text{pass}} \text{ independent}" value={`${fmt(independent * 100, 3)}%`} />
          <Readout label="P_{\text{pass}} \text{ fully correlated}" value={`${fmt(correlated * 100, 1)}%`} />
          <Readout label="P_{\text{pass}} \text{ at your } \rho" value={`${fmt(pass * 100, 2)}%`} color={C.rose} />
          <Divider />
          <ControlLabel>AI control: audit the most suspicious actions</ControlLabel>
          <Slider
            label="audit budget"
            value={budget}
            onChange={setBudget}
            min={0.001}
            max={B_MAX}
            step={0.001}
            digits={3}
            color={C.amber}
          />
          <Slider label="monitor separation" value={sep} onChange={setSep} min={0} max={4} step={0.1} digits={1} color={C.aqua} />
          <Readout label="P(\text{attack audited})" value={`${Math.round(caught * 100)}%`} color={C.aqua} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        <text className="viz-text" x={0} y={14} fill={C.muted}>
          harmful attempt →
        </text>
        {LAYERS.map((name, i) => {
          const cx = slot * (i + 0.5)
          const hole = Math.min(SLAB_H - 16, Math.max(4, misses[i] * SLAB_H * 0.9))
          const holeY = SLAB_TOP + 8 + (1 - rho) * OFFSETS[i] * (SLAB_H - 16 - hole)
          return (
            <g key={name}>
              <rect x={cx - 14} y={SLAB_TOP} width={28} height={SLAB_H} rx={4} fill={C.aqua} opacity={0.35} stroke={C.aqua} />
              <rect
                x={cx - 14}
                y={holeY}
                width={28}
                height={hole}
                rx={hole / 2 > 14 ? 14 : hole / 2}
                fill="var(--surface)"
                stroke={C.rose}
              />
              <text className="viz-text" x={cx} y={SLAB_TOP + SLAB_H + 18} textAnchor="middle">
                {name}
              </text>
              <text className="viz-text" x={cx} y={SLAB_TOP + SLAB_H + 34} textAnchor="middle" fill={C.muted}>
                misses {Math.round(misses[i] * 100)}%
              </text>
            </g>
          )
        })}
        <line x1={PLOT.x} x2={PLOT.x + PLOT.w} y1={PLOT.y + PLOT.h} y2={PLOT.y + PLOT.h} stroke={C.faint} />
        <line x1={PLOT.x} x2={PLOT.x} y1={PLOT.y} y2={PLOT.y + PLOT.h} stroke={C.faint} />
        {[0, 0.5, 1].map((v) => (
          <text key={v} className="viz-text" x={PLOT.x - 6} y={PLOT.y + PLOT.h - v * PLOT.h + 4} textAnchor="end" fill={C.muted}>
            {Math.round(v * 100)}%
          </text>
        ))}
        {[0, 0.05, 0.1].map((b) => (
          <text
            key={b}
            className="viz-text"
            x={PLOT.x + (b / B_MAX) * PLOT.w}
            y={PLOT.y + PLOT.h + 16}
            textAnchor={b === 0 ? 'start' : b === B_MAX ? 'end' : 'middle'}
            fill={C.muted}
          >
            {Math.round(b * 100)}% audited
          </text>
        ))}
        <polyline points={curve} fill="none" stroke={C.aqua} strokeWidth={3} />
        <circle cx={PLOT.x + (budget / B_MAX) * PLOT.w} cy={PLOT.y + PLOT.h - caught * PLOT.h} r={6} fill={C.amber} />
        <text className="viz-text" x={PLOT.x + 6} y={PLOT.y - 6} fill={C.muted}>
          chance one attack is audited
        </text>
      </svg>
    </Figure>
  )
}
