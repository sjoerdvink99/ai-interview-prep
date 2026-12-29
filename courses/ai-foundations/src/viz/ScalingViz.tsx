import { useState } from 'react'
import { fmt, linspace } from '@core/lib/math'
import { bestSize, predictedLoss, tokensFor } from '../lib/training'
import { Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const [W, H, LEFT, TOP, BOTTOM] = [460, 300, 44, 16, 44]
const SIZES = linspace(8, 12.5, 160)
const [LOW, HIGH] = [1.6, 3.2]
const FLOOR = 1.8172

const short = (value: number) => {
  const units: [number, string][] = [
    [1e12, 'trillion'],
    [1e9, 'billion'],
    [1e6, 'million'],
  ]
  const [size, name] = units.find(([unit]) => value >= unit) ?? [1, '']
  return `${(value / size).toLocaleString('en-US', { maximumSignificantDigits: 2 })} ${name}`
}

const px = (exponent: number) => LEFT + ((exponent - 8) / 4.5) * (W - LEFT)
const py = (loss: number) => TOP + ((HIGH - Math.min(HIGH + 0.1, loss)) / (HIGH - LOW)) * (H - TOP - BOTTOM)
const line = (compute: number) => SIZES.map((s) => `${px(s)},${py(predictedLoss(10 ** s, tokensFor(compute, 10 ** s)))}`).join(' ')

export function ScalingViz() {
  const [exponent, setExponent] = useState(23)
  const [size, setSize] = useState(11.5)
  const compute = 10 ** exponent
  const parameters = 10 ** size
  const tokens = tokensFor(compute, parameters)
  const best = bestSize(compute)

  return (
    <Figure
      caption="Every point on the blue curve costs the same amount of compute. To the left are small models that read a lot, to the right large models that read little. The lowest point is the best use of the budget. Curves follow the fit by Besiroglu et al. (2024) to the Chinchilla experiments."
      controls={
        <>
          <Slider
            label="\text{compute budget, } 10^{x}"
            value={exponent}
            onChange={setExponent}
            min={21}
            max={26}
            step={0.5}
            color={C.blue}
          />
          <Slider
            label="\text{model size, } 10^{x}"
            value={size}
            onChange={setSize}
            min={8}
            max={12.5}
            step={0.05}
            digits={2}
            color={C.orange}
          />
          <Readout label="\text{parameters}" value={short(parameters)} color={C.orange} />
          <Readout label="\text{tokens it can read}" value={short(tokens)} />
          <Readout label="\text{predicted loss}" value={fmt(predictedLoss(parameters, tokens), 3)} />
          <Readout label="\text{best size}" value={short(best)} color={C.aqua} />
          <Readout label="\text{tokens per parameter there}" value={fmt(tokensFor(compute, best) / best, 0)} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        <clipPath id="scaling-plot">
          <rect x={LEFT} y={TOP} width={W - LEFT} height={H - TOP - BOTTOM} />
        </clipPath>
        {[2, 2.4, 2.8, 3.2].map((loss) => (
          <g key={loss}>
            <line x1={LEFT} x2={W} y1={py(loss)} y2={py(loss)} stroke="var(--grid)" />
            <text x={LEFT - 8} y={py(loss) + 4} textAnchor="end" className="viz-text">
              {loss}
            </text>
          </g>
        ))}
        <line x1={LEFT} x2={W} y1={py(FLOOR)} y2={py(FLOOR)} stroke={C.violet} strokeDasharray="5 5" />
        <text x={W} y={py(FLOOR) + 17} textAnchor="end" className="viz-text">
          the part E that never goes away in this fit
        </text>
        <g clipPath="url(#scaling-plot)" fill="none">
          {[21, 22, 23, 24, 25, 26].map((e) => (
            <polyline key={e} points={line(10 ** e)} stroke={C.faint} strokeWidth={1.2} />
          ))}
          <polyline points={line(compute)} stroke={C.blue} strokeWidth={3} />
        </g>
        <circle cx={px(Math.log10(best))} cy={py(predictedLoss(best, tokensFor(compute, best)))} r={6} fill={C.aqua} className="dot" />
        <circle cx={px(size)} cy={py(predictedLoss(parameters, tokens))} r={6} fill={C.orange} className="dot" />
        {['100M', '1B', '10B', '100B', '1T'].map((label, i) => (
          <text key={label} x={px(8 + i)} y={H - 26} textAnchor={i ? 'middle' : 'start'} className="viz-text">
            {label}
          </text>
        ))}
        <text x={(W + LEFT) / 2} y={H - 6} textAnchor="middle" className="viz-text">
          model size (parameters)
        </text>
        <text x={LEFT + 6} y={TOP + 10} className="viz-text">
          loss
        </text>
      </svg>
    </Figure>
  )
}
