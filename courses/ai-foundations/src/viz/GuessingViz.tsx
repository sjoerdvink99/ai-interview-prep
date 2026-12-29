import { useState } from 'react'
import { guessScore, guessThreshold } from '../lib/agents'
import { fmt } from '@core/lib/math'
import { Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const [W, H, LEFT, TOP, BOTTOM] = [460, 280, 40, 16, 40]
const [LOW, HIGH] = [-2, 1]
const px = (confidence: number) => LEFT + confidence * (W - LEFT - 6)
const py = (score: number) => TOP + ((HIGH - score) / (HIGH - LOW)) * (H - TOP - BOTTOM)

export function GuessingViz() {
  const [confidence, setConfidence] = useState(0.3)
  const [penalty, setPenalty] = useState(0)
  const score = guessScore(confidence, penalty)
  const threshold = guessThreshold(penalty)

  return (
    <Figure
      caption="A right answer earns 1 point, “I don’t know” earns 0, and a wrong answer costs the penalty. The blue line is the average score of a guess. In the shaded area, saying “I don’t know” is the better choice."
      controls={
        <>
          <Slider
            label="\text{how sure the model is}"
            value={confidence}
            onChange={setConfidence}
            min={0}
            max={1}
            step={0.01}
            digits={2}
            color={C.orange}
          />
          <Slider label="\text{penalty for a wrong answer}" value={penalty} onChange={setPenalty} min={0} max={4} step={0.5} />
          <Readout label="\text{average score of guessing}" value={fmt(score)} color={C.blue} />
          <Readout label="\text{guess only above}" value={`${fmt(threshold * 100, 0)}%`} color={C.violet} />
          <Readout label="\text{best choice}" value={score > 0 ? 'guess' : '“I don’t know”'} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        <clipPath id="guess-plot">
          <rect x={LEFT} y={TOP} width={W - LEFT} height={H - TOP - BOTTOM} />
        </clipPath>
        <rect x={LEFT} y={TOP} width={px(threshold) - LEFT} height={H - TOP - BOTTOM} fill={C.violet} fillOpacity={0.12} />
        {[-2, -1, 0, 1].map((value) => (
          <g key={value}>
            <line x1={LEFT} x2={W} y1={py(value)} y2={py(value)} stroke={value ? 'var(--grid)' : C.muted} />
            <text x={LEFT - 8} y={py(value) + 4} textAnchor="end" className="viz-text">
              {value}
            </text>
          </g>
        ))}
        <g clipPath="url(#guess-plot)">
          <line x1={px(0)} y1={py(guessScore(0, penalty))} x2={px(1)} y2={py(1)} stroke={C.blue} strokeWidth={3} />
          <circle cx={px(confidence)} cy={py(score)} r={7} fill={C.orange} className="dot" />
        </g>
        <text x={W - 6} y={py(0) + 17} textAnchor="end" className="viz-text">
          score of “I don’t know”
        </text>
        {[0, 0.25, 0.5, 0.75, 1].map((value) => (
          <text key={value} x={px(value)} y={H - 22} textAnchor={value === 1 ? 'end' : 'middle'} className="viz-text">
            {value * 100}%
          </text>
        ))}
        <text x={(W + LEFT) / 2} y={H - 4} textAnchor="middle" className="viz-text">
          how sure the model is
        </text>
      </svg>
    </Figure>
  )
}
