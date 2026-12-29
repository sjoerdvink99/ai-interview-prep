import { useState } from 'react'
import { Divider, Figure } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const TYPES = [
  {
    name: 'Content',
    question: 'Does the test cover the whole skill?',
    problem: 'The puzzles only ask for short, new functions. The job also needs reading old code, fixing bugs and working with others.',
    check: 'List the parts of the job and mark which ones the test touches.',
  },
  {
    name: 'Criterion',
    question: 'Does the score agree with something you already trust?',
    problem: 'Nobody has compared the puzzle score with real results at work.',
    check: 'Give models real tasks from your team and see if the puzzle score predicts who does well.',
  },
  {
    name: 'Construct',
    question: 'Does the score behave the way the skill should?',
    problem: 'The model may remember known puzzles. Then the score measures memory.',
    check: 'Compare with other coding tests, which should agree, and with unrelated tests, which should not.',
  },
  {
    name: 'External',
    question: 'Does it hold in other settings?',
    problem: 'All puzzles are in Python and in English. Your team writes Java.',
    check: 'Repeat the test in the languages and settings you care about.',
  },
  {
    name: 'Consequential',
    question: 'What happens when people use the score?',
    problem: 'Teams start training on puzzles. The score rises and the everyday work does not improve.',
    check: 'Watch what the score makes people do, and who is harmed when it is wrong.',
  },
]

const [CX, CY, R] = [230, 178, 122]

export function EvidenceViz() {
  const [selected, setSelected] = useState(0)
  const current = TYPES[selected]
  return (
    <Figure
      caption="An invented benchmark of 500 short coding puzzles is used to claim that a model will be a good software engineer. Click each kind of evidence to see what could be wrong with that claim."
      controls={
        <>
          <p className="claim-text">
            <strong>{current.name} validity asks</strong>
            {current.question}
          </p>
          <Divider />
          <p className="claim-text">
            <strong>Problem in this case</strong>
            {current.problem}
          </p>
          <p className="claim-text">
            <strong>How to check</strong>
            {current.check}
          </p>
        </>
      }
    >
      <svg viewBox="0 0 460 356">
        {TYPES.map((type, i) => {
          const angle = -Math.PI / 2 + (i * 2 * Math.PI) / TYPES.length
          const [x, y] = [CX + R * 1.25 * Math.cos(angle), CY + R * Math.sin(angle) + 8]
          const active = i === selected
          return (
            <g key={type.name} className="clickable" onClick={() => setSelected(i)}>
              <line x1={CX} y1={CY + 8} x2={x} y2={y} stroke={active ? C.aqua : C.faint} strokeWidth={active ? 3 : 1.5} />
              <rect
                x={x - 58}
                y={y - 20}
                width={116}
                height={40}
                rx={20}
                fill={active ? C.aqua : 'var(--surface-2)'}
                stroke={active ? C.aqua : C.faint}
              />
              <text x={x} y={y + 5} textAnchor="middle" fontSize={13} fontWeight={600} fill={active ? '#fff' : C.ink}>
                {type.name}
              </text>
            </g>
          )
        })}
        <circle cx={CX} cy={CY + 8} r={50} fill="var(--surface)" stroke={C.blue} strokeWidth={2.5} />
        {['A good', 'software', 'engineer?'].map((line, i) => (
          <text key={line} x={CX} y={CY - 4 + i * 16} textAnchor="middle" fontSize={13} fontWeight={600} fill={C.ink}>
            {line}
          </text>
        ))}
      </svg>
    </Figure>
  )
}
