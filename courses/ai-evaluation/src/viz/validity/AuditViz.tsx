import { useState } from 'react'
import { ControlLabel, Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const RATINGS = ['Good', 'Partly', 'Missing'] as const
type Rating = (typeof RATINGS)[number]

const COLORS: Record<Rating, string> = { Good: C.aqua, Partly: C.amber, Missing: C.orange }

const CHECKS: { name: string; question: string; rating: Rating; finding: string }[] = [
  {
    name: 'Definition',
    question: 'Do the authors say what they measure?',
    rating: 'Good',
    finding: 'Yes. They describe grade school math problems that need basic arithmetic.',
  },
  {
    name: 'Only that skill',
    question: 'Does the test avoid measuring other skills?',
    rating: 'Partly',
    finding: 'Arithmetic slips and reading also affect the score. The authors gave the model a calculator to reduce the first problem.',
  },
  {
    name: 'Good sample',
    question: 'Do the questions represent the skill?',
    rating: 'Partly',
    finding: 'People wrote varied problems and others checked them. The set has no reworded versions of the same problem.',
  },
  {
    name: 'Reused data',
    question: 'If questions were reused, is that discussed?',
    rating: 'Good',
    finding: 'All problems were written from scratch, so this risk does not apply.',
  },
  {
    name: 'Contamination',
    question: 'Is the test protected against leaks?',
    rating: 'Missing',
    finding: 'It has no marker text to detect leaks and no hidden questions. Scores drop on similar new problems.',
  },
  {
    name: 'Statistics',
    question: 'Do comparisons show uncertainty?',
    rating: 'Good',
    finding: 'The authors report several runs with standard deviations.',
  },
  {
    name: 'Error analysis',
    question: 'Did anyone study the wrong answers?',
    rating: 'Missing',
    finding: 'The original paper did not. Later work by others sorted the errors into types.',
  },
  {
    name: 'Justification',
    question: 'Do they argue why the score shows the skill?',
    rating: 'Partly',
    finding: 'They explain how their data improves on earlier sets. They say little about how these problems relate to reasoning.',
  },
]

export function AuditViz() {
  const [selected, setSelected] = useState(0)
  const [answers, setAnswers] = useState<(Rating | undefined)[]>(CHECKS.map(() => undefined))
  const check = CHECKS[selected]
  const answer = answers[selected]
  const agreed = CHECKS.filter((item, i) => answers[i] === item.rating).length
  return (
    <Figure
      caption="The eight checks and the findings come from Bean and colleagues (2025). They did not give ratings. The ratings Good, Partly and Missing are this course's reading of their findings."
      controls={
        <>
          <p className="claim-text">
            <strong>
              Check {selected + 1} of {CHECKS.length}
            </strong>
            {check.question}
          </p>
          <ControlLabel>Your guess for GSM8K</ControlLabel>
          <Segmented
            options={RATINGS}
            value={(answer ?? '') as Rating}
            onChange={(rating) => setAnswers(answers.map((value, i) => (i === selected ? rating : value)))}
          />
          {answer && (
            <p className="claim-text">
              <strong>{check.rating}</strong>
              {check.finding}
            </p>
          )}
          <Divider />
          <Readout label="Same as this course" value={`${agreed} of ${answers.filter(Boolean).length}`} />
        </>
      }
    >
      <table className="answer-table">
        <thead>
          <tr>
            <th>Check</th>
            <th>Your guess</th>
            <th>Our reading</th>
          </tr>
        </thead>
        <tbody>
          {CHECKS.map((item, i) => (
            <tr
              key={item.name}
              className="clickable"
              onClick={() => setSelected(i)}
              style={i === selected ? { background: 'var(--surface-2)' } : undefined}
            >
              <td>
                {i + 1}. {item.name}
              </td>
              <td>{answers[i] ?? '…'}</td>
              <td className="grade" style={{ color: COLORS[item.rating] }}>
                {answers[i] ? item.rating : ''}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Figure>
  )
}
