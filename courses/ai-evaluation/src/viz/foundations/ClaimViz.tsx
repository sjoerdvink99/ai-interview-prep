import { useState } from 'react'
import { Divider, Figure, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const CLAIMS = [
  {
    short: 'These questions',
    claim: 'The model answered 90% of these 1,000 questions correctly.',
    assume: 'The grader works.',
    evidence: 'Read a sample of graded answers yourself.',
  },
  {
    short: 'Questions like these',
    claim: 'It would answer about 90% of new questions written the same way.',
    assume: 'The model has not seen the questions, and 1,000 is enough.',
    evidence: 'Error bars, and a fresh set of questions.',
  },
  {
    short: 'Grade school math',
    claim: 'It can do grade school math.',
    assume: 'The questions cover the whole skill, in any wording.',
    evidence: 'Change names, numbers and phrasing, then test again.',
  },
  {
    short: 'Mathematical reasoning',
    claim: 'It can reason mathematically.',
    assume: 'Only reasoning produces right answers here. No shortcut works.',
    evidence: 'Tests built to break shortcuts, and other tests of reasoning that agree.',
  },
  {
    short: 'A good math tutor',
    claim: 'It will help children learn math.',
    assume: 'Solving problems well means teaching well.',
    evidence: 'A study with real students that measures learning.',
  },
]

const WIDTH = 460
const HEIGHT = 380
const BASE = HEIGHT - 14

export function ClaimViz() {
  const [step, setStep] = useState(1)
  const level = step - 1
  const { claim, assume, evidence } = CLAIMS[level]
  return (
    <Figure
      caption="The smallest circle is what you measured. Each larger circle is a bigger claim based on the same score of 90%. To move outward you need the extra assumption, and evidence for it."
      controls={
        <>
          <Slider label="Size of the claim" value={step} onChange={setStep} min={1} max={5} step={1} digits={0} />
          <Divider />
          <p className="claim-text">
            <strong>You claim</strong>
            {claim}
          </p>
          <p className="claim-text">
            <strong>You now also assume</strong>
            {assume}
          </p>
          <p className="claim-text">
            <strong>Evidence that would help</strong>
            {evidence}
          </p>
        </>
      }
    >
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        {CLAIMS.map((item, i) => ({ ...item, i, r: 44 + i * 34 }))
          .reverse()
          .map(({ short, i, r }) => (
            <g key={short} className="clickable" onClick={() => setStep(i + 1)}>
              <circle
                cx={WIDTH / 2}
                cy={BASE - r}
                r={r}
                fill={i === 0 ? C.aqua : i <= level ? C.blue : 'var(--surface-2)'}
                fillOpacity={i === 0 ? 0.9 : i <= level ? 0.14 : 1}
                stroke={i === level ? C.blue : C.faint}
                strokeWidth={i === level ? 2.5 : 1}
              />
              <text
                x={WIDTH / 2}
                y={i === 0 ? BASE - r + 4 : BASE - 2 * r + 23}
                textAnchor="middle"
                fontSize={i === 0 ? 11 : 13}
                fontWeight={600}
                fill={i === 0 ? '#fff' : i <= level ? C.ink : C.muted}
              >
                {i === 0 ? 'Measured' : short}
              </text>
            </g>
          ))}
      </svg>
    </Figure>
  )
}
