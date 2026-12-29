import { useState } from 'react'
import { fmt, range } from '@core/lib/math'
import { Bars } from '@core/viz/Bars'
import { Figure, Formula, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

export function setProbability(p: number[], i: number, value: number) {
  const v = Math.max(0.001, Math.min(0.997, value))
  const rest = 1 - p[i]
  return p.map((pj, j) => (j === i ? v : rest > 1e-9 ? (pj * (1 - v)) / rest : (1 - v) / (p.length - 1)))
}

const PRESETS = {
  fair: [1, 1, 1, 1, 1, 1].map((x) => x / 6),
  loaded: [0.05, 0.05, 0.1, 0.1, 0.2, 0.5],
  extremes: [0.45, 0.025, 0.025, 0.025, 0.025, 0.45],
}

type Preset = keyof typeof PRESETS
const NAMES = Object.keys(PRESETS) as Preset[]

const WIDTH = 440

export function DiscreteViz() {
  const [p, setP] = useState(PRESETS.fair)
  const values = range(6).map((i) => i + 1)
  const mean = values.reduce((s, x, i) => s + x * p[i], 0)
  const variance = values.reduce((s, x, i) => s + (x - mean) ** 2 * p[i], 0)
  const sd = Math.sqrt(variance)
  const slot = WIDTH / 6
  const sx = (x: number) => (x - 0.5) * slot
  const beamY = 30

  return (
    <Figure
      caption="Drag the bars to reshape the distribution; the others rescale so the total stays 1. The triangle is the expectation: the point where the beam below balances. The bracket spans one standard deviation each side."
      controls={
        <>
          <Segmented options={NAMES} value={NAMES.find((k) => PRESETS[k] === p) as Preset} onChange={(k) => setP(PRESETS[k])} />
          <Formula>{'\\mathbb{E}[X] = \\sum_{x} x\\,P(X = x)'}</Formula>
          <Readout label="\mathbb{E}[X]\ \text{(balance point)}" value={fmt(mean)} color={C.orange} />
          <Readout label="\mathrm{Var}(X)" value={fmt(variance)} />
          <Readout label="\sigma = \sqrt{\mathrm{Var}(X)}" value={fmt(sd)} color={C.aqua} />
        </>
      }
    >
      <div className="figure-stack">
        <Bars
          values={p}
          labels={values.map(String)}
          domain={[0, 0.6]}
          onChange={(i, v) => setP(setProbability(p, i, v))}
          width={WIDTH}
          height={200}
          title="P(X = x): probability of rolling x (drag the bars)"
        />
        <svg viewBox={`0 0 ${WIDTH} 84`} style={{ width: '100%', overflow: 'visible' }}>
          <line x1={sx(1) - 14} x2={sx(6) + 14} y1={beamY} y2={beamY} stroke={C.ink} strokeWidth={2.5} strokeLinecap="round" />
          {p.map((pi, i) => (
            <circle key={i} cx={sx(i + 1)} cy={beamY - 4 - Math.sqrt(pi) * 14} r={Math.sqrt(pi) * 14} fill={C.blue} opacity={0.85} />
          ))}
          <path d={`M${sx(mean)},${beamY + 2} l-9,16 h18 Z`} fill={C.orange} />
          <path d={`M${sx(mean - sd)},${beamY + 30} v8 H${sx(mean + sd)} v-8`} fill="none" stroke={C.aqua} strokeWidth={2} />
          <text className="viz-text" x={sx(mean)} y={beamY + 56} textAnchor="middle">
            E[X] ± σ
          </text>
        </svg>
      </div>
    </Figure>
  )
}
