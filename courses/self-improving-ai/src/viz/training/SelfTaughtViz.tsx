import { useState } from 'react'
import { Figure, Readout, Slider, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { QUESTIONS, selfTaught } from '../../lib/training'

const X = 30
const WIDTH = 300

export function SelfTaughtViz() {
  const [round, setRound] = useState(0)
  const [showAnswer, setShowAnswer] = useState(false)
  const { known, trainable } = selfTaught(round, showAnswer)
  const color = (i: number) => (i < known ? C.aqua : i < known + trainable ? C.amber : C.faint)
  return (
    <Figure
      caption="24 invented questions from easy to hard. Green ones are learned. Yellow ones produce a correct solution in the next round, so the model can train on them. No question lies in the gap."
      controls={
        <>
          <Slider label="rounds of training" value={round} onChange={setRound} min={0} max={14} step={1} digits={0} />
          <Toggle label="Show the answer when it fails" checked={showAnswer} onChange={setShowAnswer} />
          <Readout label="learned" value={`${known} of ${QUESTIONS.length}`} color={C.aqua} />
          <Readout label="new training examples" value={trainable} color={C.amber} />
        </>
      }
    >
      <svg viewBox="0 0 360 170" role="img" aria-label={`${known} of 24 questions learned after ${round} rounds`}>
        {QUESTIONS.map((difficulty, i) => (
          <circle key={i} cx={X + difficulty * WIDTH} cy={i % 2 ? 60 : 92} r={8} fill={color(i)} />
        ))}
        <line x1={X} x2={X + WIDTH} y1={124} y2={124} stroke={C.faint} strokeWidth={2} />
        <text className="viz-text" x={X} y={146}>
          easy
        </text>
        <text className="viz-text" x={X + 0.59 * WIDTH} y={146} textAnchor="middle">
          gap
        </text>
        <text className="viz-text" x={X + WIDTH} y={146} textAnchor="end">
          hard
        </text>
      </svg>
    </Figure>
  )
}
