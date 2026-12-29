import { useState } from 'react'
import { fitPolynomial, meanSquaredError } from '../lib/learners'
import { fmt, gaussianSampler, linspace, range, type Vec } from '@core/lib/math'
import { Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Path, Plane } from '@core/viz/Plane'

const truth = (x: number) => Math.sin(3.8 * x)
const sample = gaussianSampler(40)
const noisy = (x: number): Vec => [x, truth(x) + 0.25 * sample()]
const TRAIN = linspace(-0.95, 0.95, 11).map(noisy)
const HELD_OUT = linspace(-1, 1, 16).map(noisy)
const XS = linspace(-1, 1, 200)
const DEGREES = range(9).map((i) => i + 1)
const DECAYS = [0, 1e-6, 1e-5, 1e-4, 1e-3, 1e-2, 1e-1, 1]
const CAP = 0.9

export function OverfittingViz() {
  const [degree, setDegree] = useState(3)
  const [level, setLevel] = useState(0)
  const decay = DECAYS[level]
  const f = fitPolynomial(TRAIN, degree, decay)
  const errors = DEGREES.map((d) => {
    const g = fitPolynomial(TRAIN, d, decay)
    return { train: meanSquaredError(g, TRAIN), fresh: meanSquaredError(g, HELD_OUT) }
  })
  const curve = (key: 'train' | 'fresh') => errors.map((e, i): Vec => [i + 1, Math.min(e[key], CAP)])

  return (
    <Figure
      caption="Top: black dots are training data, aqua dots are held-out data the model never sees while learning. The dashed line is the pattern that made both. Bottom: the average squared error for every flexibility. Watch the gap between the two lines."
      controls={
        <>
          <Slider label="\text{flexibility (degree)}" value={degree} onChange={setDegree} min={1} max={9} step={1} digits={0} />
          <Slider label="\text{weight decay level}" value={level} onChange={setLevel} min={0} max={7} step={1} digits={0} />
          <Readout label="\lambda" value={decay} />
          <Readout label="\text{training error}" value={fmt(errors[degree - 1].train, 3)} color={C.ink} />
          <Readout label="\text{held-out error}" value={fmt(errors[degree - 1].fresh, 3)} color={C.aqua} />
        </>
      }
    >
      <div className="figure-stack">
        <Plane x={[-1, 1]} y={[-1.9, 1.9]} height={250} grid={false} axes={false}>
          <Path points={XS.map((x): Vec => [x, truth(x)])} color={C.muted} width={1.5} dashed />
          <Path points={XS.map((x): Vec => [x, Math.max(-3, Math.min(3, f(x)))])} color={C.blue} width={3} />
          {HELD_OUT.map((p, i) => (
            <Dot key={i} at={p} color={C.aqua} r={4} />
          ))}
          {TRAIN.map((p, i) => (
            <Dot key={i} at={p} r={5} />
          ))}
        </Plane>
        <svg viewBox="0 0 440 158">
          {(['train', 'fresh'] as const).map((key) => (
            <g key={key}>
              <polyline
                points={curve(key)
                  .map(([x, y]) => `${x * 44},${122 - (y / CAP) * 108}`)
                  .join(' ')}
                fill="none"
                stroke={key === 'train' ? C.ink : C.aqua}
                strokeWidth={2.5}
              />
              <circle
                cx={degree * 44}
                cy={122 - (curve(key)[degree - 1][1] / CAP) * 108}
                r={5}
                fill={key === 'train' ? C.ink : C.aqua}
                className="dot"
              />
            </g>
          ))}
          <line x1={30} x2={430} y1={122} y2={122} stroke={C.faint} />
          {DEGREES.map((d) => (
            <text key={d} x={d * 44} y={138} textAnchor="middle" className="viz-text">
              {d}
            </text>
          ))}
          <text x={220} y={150} textAnchor="middle" className="viz-text">
            flexibility
          </text>
          <text x={0} y={12} className="viz-text">
            error
          </text>
        </svg>
      </div>
    </Figure>
  )
}
