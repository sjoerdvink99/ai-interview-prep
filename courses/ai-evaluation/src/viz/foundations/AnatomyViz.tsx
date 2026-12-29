import { useState } from 'react'
import { ControlLabel, Divider, Figure, Readout, Segmented, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type Prompt = 'open' | 'short'
type Grader = 'exact' | 'last' | 'contains'

const ITEMS: { question: string; answer: string; open: string; short: string; understood: Record<Prompt, boolean> }[] = [
  { question: '17 + 25?', answer: '42', open: '17 + 25 = 42.', short: '42', understood: { open: true, short: true } },
  {
    question: '6 boxes of 12 eggs. How many eggs?',
    answer: '72',
    open: 'There are 72 eggs.',
    short: '72',
    understood: { open: true, short: true },
  },
  {
    question: 'Half of 90, plus 5?',
    answer: '50',
    open: 'Half of 90 is 45. Adding 5 gives 50.',
    short: '50',
    understood: { open: true, short: true },
  },
  {
    question: 'A $40 shirt is 25% off. New price?',
    answer: '30',
    open: 'The discount is $10, so it costs $30.',
    short: '10',
    understood: { open: true, short: false },
  },
  {
    question: '3 trains leave every 2 hours. How many in 8 hours?',
    answer: '12',
    open: '8 / 2 = 4 rounds, and 4 × 3 = 12 trains.',
    short: '24',
    understood: { open: true, short: false },
  },
  { question: 'Minutes in 2.5 hours?', answer: '150', open: '150', short: '150', understood: { open: true, short: true } },
  {
    question: '9 people share 36 slices. Slices each?',
    answer: '4',
    open: 'Each person gets 4 of the 36 slices.',
    short: '4',
    understood: { open: true, short: true },
  },
  {
    question: '15% of 200?',
    answer: '30',
    open: '30% of 200 is 60, so 15% is 35.',
    short: '35',
    understood: { open: false, short: false },
  },
]

const numbersIn = (text: string): string[] => text.match(/\d+(\.\d+)?/g) ?? []

const GRADERS: Record<Grader, (output: string, answer: string) => boolean> = {
  exact: (output, answer) => output === answer,
  last: (output, answer) => numbersIn(output).at(-1) === answer,
  contains: (output, answer) => numbersIn(output).includes(answer),
}

export function AnatomyViz() {
  const [prompt, setPrompt] = useState<Prompt>('open')
  const [grader, setGrader] = useState<Grader>('exact')
  const [reveal, setReveal] = useState(false)
  const rows = ITEMS.map((item) => {
    const passed = GRADERS[grader](item[prompt], item.answer)
    return { ...item, output: item[prompt], passed, mistaken: passed !== item.understood[prompt] }
  })
  const score = rows.filter((row) => row.passed).length
  const truth = rows.filter((row) => row.understood[prompt]).length
  return (
    <Figure
      caption="Eight questions and one invented model. The grader is real code that runs on the text you see. Highlighted rows are questions where the grader and a careful human reader disagree."
      controls={
        <>
          <ControlLabel>Prompt</ControlLabel>
          <Segmented
            options={[
              { value: 'open', label: 'Just ask' },
              { value: 'short', label: 'Number only' },
            ]}
            value={prompt}
            onChange={setPrompt}
          />
          <ControlLabel>Grader</ControlLabel>
          <Segmented
            options={[
              { value: 'exact', label: 'Exact text' },
              { value: 'last', label: 'Last number' },
              { value: 'contains', label: 'Any number' },
            ]}
            value={grader}
            onChange={setGrader}
          />
          <Toggle label="Show grading mistakes" checked={reveal} onChange={setReveal} />
          <Divider />
          <Readout label="Reported score" value={`${score} of 8 (${Math.round((score / 8) * 100)}%)`} color={C.blue} />
          {reveal && <Readout label="Human check" value={`${truth} of 8 (${Math.round((truth / 8) * 100)}%)`} color={C.aqua} />}
        </>
      }
    >
      <table className="answer-table">
        <thead>
          <tr>
            <th>Question</th>
            <th>Model says</th>
            <th>Key</th>
            <th>Grade</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.question} className={reveal && row.mistaken ? 'is-wrong' : ''}>
              <td>{row.question}</td>
              <td>{row.output}</td>
              <td>{row.answer}</td>
              <td className="grade" style={{ color: row.passed ? C.aqua : C.orange }}>
                {row.passed ? 'Pass' : 'Fail'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Figure>
  )
}
