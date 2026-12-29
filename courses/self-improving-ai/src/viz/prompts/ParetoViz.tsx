import { useState } from 'react'
import { Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { average, bestOnAverage, CANDIDATES, winnersPerTask } from '../../lib/prompts'

type Rule = 'average' | 'tasks'

export function ParetoViz() {
  const [rule, setRule] = useState<Rule>('average')
  const kept = rule === 'average' ? [bestOnAverage(CANDIDATES)] : winnersPerTask(CANDIDATES)
  const best = CANDIDATES[0].scores.map((_, task) => Math.max(...CANDIDATES.map(({ scores }) => scores[task])))
  return (
    <Figure
      caption="Invented scores of five prompts on four tasks. The best score per task is bold. Prompts that are not kept are faded."
      controls={
        <>
          <Segmented
            options={[
              { value: 'average', label: 'Best average' },
              { value: 'tasks', label: 'Best per task' },
            ]}
            value={rule}
            onChange={setRule}
          />
          <Readout label="prompts kept" value={kept.map(({ name }) => name).join(' ')} color={C.aqua} />
        </>
      }
    >
      <table className="score-table">
        <thead>
          <tr>
            <th>Prompt</th>
            {best.map((_, task) => (
              <th key={task}>Task {task + 1}</th>
            ))}
            <th>Average</th>
          </tr>
        </thead>
        <tbody>
          {CANDIDATES.map((candidate) => (
            <tr key={candidate.name} style={{ opacity: kept.includes(candidate) ? 1 : 0.35 }}>
              <th>{candidate.name}</th>
              {candidate.scores.map((score, task) => (
                <td key={task} style={score === best[task] ? { color: C.aqua, fontWeight: 700 } : undefined}>
                  {score}
                </td>
              ))}
              <td>{average(candidate.scores).toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Figure>
  )
}
