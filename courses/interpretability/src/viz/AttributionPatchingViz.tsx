import { useState } from 'react'
import { fmt, linspace, sigmoid, type Vec } from '@core/lib/math'
import { Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'

const Z0 = 0.1
const CENTER = 0.5
const DELTAS = [0.55, 0.3, -0.25, 0.15, 0.05, 0.75]
const NAMES = ['c₁', 'c₂', 'c₃', 'c₄', 'c₅', 'c₆']
const [W, H] = [440, 150]
const SLOT = W / DELTAS.length
const barY = (v: number) => 112 - v * 92

export function AttributionPatchingViz() {
  const [k, setK] = useState(9)
  const [selected, setSelected] = useState(5)
  const m = (z: number) => sigmoid(k * (z - CENTER))
  const slope = k * m(Z0) * (1 - m(Z0))
  const truth = DELTAS.map((d) => m(Z0 + d) - m(Z0))
  const estimate = DELTAS.map((d) => slope * d)
  const d = DELTAS[selected]
  const curve: Vec[] = linspace(-0.2, 1.2, 120).map((t) => [t, m(Z0 + t * d)])
  const [m0, m1] = [m(Z0), m(Z0 + d)]
  const est = m0 + slope * d

  return (
    <Figure
      caption="Top: the metric m as the selected component slides from its corrupted value (t = 0) to its clean value (t = 1). The blue curve is what really happens; the orange tangent line is all attribution patching sees. Bottom: the true effect (blue) and the estimate (orange) for six components. Click a pair of bars to show that component on top."
      controls={
        <>
          <Formula>
            {'\\widehat{\\Delta m} = \\frac{\\partial m}{\\partial a}\\Big|_{\\text{corr}} \\cdot (a_{\\text{clean}} - a_{\\text{corr}})'}
          </Formula>
          <Slider label="\text{sharpness } k" value={k} onChange={setK} min={0.5} max={14} step={0.5} />
          <Readout label={`\\Delta m\\ \\text{(true, ${NAMES[selected]})}`} value={fmt(m1 - m0, 3)} color={C.blue} />
          <Readout label="\widehat{\Delta m}\ \text{(estimate)}" value={fmt(est - m0, 3)} color={C.orange} />
          <Readout label="\text{estimate} \div \text{true}" value={`${Math.round(((est - m0) / (m1 - m0 || 1)) * 100)}%`} />
        </>
      }
    >
      <div className="figure-stack">
        <Plane x={[-0.2, 1.2]} y={[-0.15, 1.15]} height={240} grid={0.25} labels>
          <Path points={curve} color={C.blue} width={3} />
          <Path
            points={[
              [-0.2, m0 - 0.2 * slope * d],
              [1.2, m0 + 1.2 * slope * d],
            ]}
            color={C.orange}
            width={2}
          />
          <Segment from={[1, m0]} to={[1, m1]} color={C.blue} />
          <Segment from={[1.04, m0]} to={[1.04, est]} color={C.orange} />
          <Dot at={[0, m0]} color={C.ink} />
          <Label at={[0.03, m0 + 0.1]} anchor="start">
            corrupted
          </Label>
          <Dot at={[1, m1]} color={C.blue} label="clean" />
          <Dot at={[1, est]} color={C.orange} r={4} />
          <Label at={[1.18, -0.12]} anchor="end" color={C.muted}>
            t →
          </Label>
          <Label at={[-0.17, 1.08]} anchor="start" color={C.muted}>
            m
          </Label>
        </Plane>
        <svg viewBox={`0 0 ${W} ${H + 22}`}>
          <line x1={0} x2={W} y1={barY(0)} y2={barY(0)} stroke={C.faint} />
          {DELTAS.map((_, i) => {
            const cx = SLOT * (i + 0.5)
            return (
              <g key={i} onClick={() => setSelected(i)} className="clickable" opacity={i === selected ? 1 : 0.45}>
                <rect x={SLOT * i} y={0} width={SLOT} height={H} fill="transparent" />
                {[truth[i], estimate[i]].map((v, j) => (
                  <rect
                    key={j}
                    x={cx - 17 + j * 18}
                    y={Math.min(barY(0), barY(v))}
                    width={16}
                    height={Math.max(1, Math.abs(barY(v) - barY(0)))}
                    rx={3}
                    fill={j ? C.orange : C.blue}
                  />
                ))}
                <text className="bar-label" x={cx} y={H + 16} textAnchor="middle">
                  {NAMES[i]}
                </text>
              </g>
            )
          })}
          <g className="viz-text">
            <rect x={0} y={2} width={10} height={10} rx={2} fill={C.blue} />
            <text x={15} y={11}>
              true effect
            </text>
            <rect x={90} y={2} width={10} height={10} rx={2} fill={C.orange} />
            <text x={105} y={11}>
              estimate
            </text>
          </g>
        </svg>
      </div>
    </Figure>
  )
}
