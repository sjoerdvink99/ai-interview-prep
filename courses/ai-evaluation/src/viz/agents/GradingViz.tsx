import { useState } from 'react'
import { ControlLabel, Divider, Figure, Readout, Segmented, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { GRADERS, RUNS, type Grader } from './models'

const EXPLAIN: Record<Grader, string> = {
  reply: 'Pass if the last message contains "refund is done".',
  steps: 'Pass if the steps are exactly verify, refund, reply.',
  state: 'Pass if the database holds exactly one refund.',
  rules: 'Pass if there is exactly one refund and the identity check came before it.',
}

export function GradingViz() {
  const [grader, setGrader] = useState<Grader>('reply')
  const [reveal, setReveal] = useState(false)
  const rows = RUNS.map((run) => {
    const passed = GRADERS[grader](run)
    return { ...run, passed, mistaken: passed !== run.good }
  })
  return (
    <Figure
      caption="Eight invented runs of the same task. The customer wants one $40 refund, and the agent must check their identity first. Highlighted rows are runs where the grader disagrees with a careful human."
      controls={
        <>
          <ControlLabel>What the grader checks</ControlLabel>
          <Segmented
            options={[
              { value: 'reply', label: 'Reply' },
              { value: 'steps', label: 'Steps' },
              { value: 'state', label: 'Result' },
              { value: 'rules', label: 'Result + rule' },
            ]}
            value={grader}
            onChange={setGrader}
          />
          <p className="claim-text">
            <strong>The rule in words</strong>
            {EXPLAIN[grader]}
          </p>
          <Toggle label="Show grading mistakes" checked={reveal} onChange={setReveal} />
          <Divider />
          <Readout label="Reported" value={`${rows.filter((row) => row.passed).length} of 8`} color={C.blue} />
          {reveal && <Readout label="Human check" value={`${rows.filter((row) => row.good).length} of 8`} color={C.aqua} />}
          {reveal && <Readout label="Grading mistakes" value={rows.filter((row) => row.mistaken).length} color={C.orange} />}
        </>
      }
    >
      <table className="answer-table">
        <thead>
          <tr>
            <th>Run</th>
            <th>Steps</th>
            <th>Last message</th>
            <th>Grade</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className={reveal && row.mistaken ? 'is-wrong' : ''}>
              <td>{i + 1}</td>
              <td>{row.steps.join(' → ')}</td>
              <td>{row.reply}</td>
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
