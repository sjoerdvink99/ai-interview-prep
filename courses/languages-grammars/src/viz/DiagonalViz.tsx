import { useState } from 'react'
import { Figure } from '@core/viz/Figure'

const N = 6
const HALTS = [
  [1, 0, 1, 1, 0, 1],
  [0, 0, 1, 0, 1, 1],
  [1, 1, 1, 0, 0, 0],
  [0, 1, 0, 1, 1, 0],
  [1, 1, 0, 0, 0, 1],
  [0, 0, 1, 1, 0, 1],
]

export function DiagonalViz() {
  const [row, setRow] = useState<number | null>(2)
  const mark = (h: number) => (h ? 'halts' : 'loops')
  return (
    <Figure caption="Each row is a program, each column an input, and each cell says whether that program halts on that input. The contrarian program D reads the diagonal and does the opposite. Hover any row: D always disagrees with it on the diagonal, so D cannot be any program in the list. Yet if a halting checker existed, D would be easy to write.">
      <div className="figure-stack">
        <div className="table-scroll">
          <table className="grid-table diag">
            <thead>
              <tr>
                <th aria-label="Program" />
                {Array.from({ length: N }, (_, j) => (
                  <th key={j}>input P{j + 1}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {HALTS.map((cells, i) => (
                <tr key={i} onMouseEnter={() => setRow(i)} className={row === i ? 'is-active' : ''}>
                  <th>P{i + 1}</th>
                  {cells.map((h, j) => (
                    <td key={j} className={`${i === j ? 'diag-cell' : ''} ${h ? 'halt' : 'loop'}`}>
                      {mark(h)}
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="diag-d">
                <th>D</th>
                {HALTS.map((cells, j) => (
                  <td key={j} className={`${row === j ? 'is-bad' : ''} ${cells[j] ? 'loop' : 'halt'}`}>
                    {mark(1 - cells[j])}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
        {row !== null && (
          <p className="muted" style={{ margin: '12px 0 0', fontSize: 14 }}>
            Is D the same as P{row + 1}? No: on input P{row + 1}, P{row + 1} {mark(HALTS[row][row])} but D {mark(1 - HALTS[row][row])}.
          </p>
        )}
      </div>
    </Figure>
  )
}
