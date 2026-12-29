import { useState } from 'react'
import { ControlLabel, Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { RESPONSES, columnTotals, rowTotals, strongRows, weakRows } from './simulations'

type Order = 'collected' | 'sorted'

const CELL = 20
const LEFT = 34
const TOP = 24
const MODELS = rowTotals.map((_, i) => String.fromCharCode(65 + i))
const rightIn = (rows: number[], column: number) => rows.filter((row) => RESPONSES[row][column]).length
const descending = (totals: number[]) => [...totals.keys()].sort((a, b) => totals[b] - totals[a])

export function MatrixViz() {
  const [order, setOrder] = useState<Order>('collected')
  const [selected, setSelected] = useState(0)
  const rows = order === 'sorted' ? descending(rowTotals) : [...rowTotals.keys()]
  const columns = order === 'sorted' ? descending(columnTotals) : [...columnTotals.keys()]
  const width = LEFT + columns.length * CELL + 30
  const height = TOP + rows.length * CELL + 24
  return (
    <Figure
      caption="Invented results for 12 models and 20 questions. A filled cell is a right answer. The numbers on the right and at the bottom count right answers. Click a column to inspect that question."
      controls={
        <>
          <ControlLabel>Order</ControlLabel>
          <Segmented
            options={[
              { value: 'collected', label: 'As collected' },
              { value: 'sorted', label: 'Sorted' },
            ]}
            value={order}
            onChange={setOrder}
          />
          <Divider />
          <ControlLabel>Question {selected + 1}</ControlLabel>
          <Readout label="Right answers" value={`${columnTotals[selected]} of 12`} color={C.blue} />
          <Readout label="Six strongest models" value={`${rightIn(strongRows, selected)} of 6`} color={C.aqua} />
          <Readout label="Six weakest models" value={`${rightIn(weakRows, selected)} of 6`} color={C.orange} />
        </>
      }
    >
      <svg viewBox={`0 0 ${width} ${height}`}>
        {columns.map((column, x) => (
          <g key={column} className="clickable" onClick={() => setSelected(column)}>
            <rect
              x={LEFT + x * CELL}
              y={0}
              width={CELL}
              height={height}
              fill={C.amber}
              fillOpacity={column === selected ? 0.25 : 0}
              rx={4}
            />
            <text x={LEFT + (x + 0.5) * CELL} y={16} textAnchor="middle" fontSize={10} fill={C.muted}>
              {column + 1}
            </text>
            {rows.map((row, y) => (
              <rect
                key={row}
                x={LEFT + x * CELL + 2}
                y={TOP + y * CELL + 2}
                width={CELL - 4}
                height={CELL - 4}
                rx={3}
                fill={RESPONSES[row][column] ? C.blue : 'var(--surface-2)'}
                stroke={RESPONSES[row][column] ? C.blue : C.faint}
              />
            ))}
            <text x={LEFT + (x + 0.5) * CELL} y={height - 8} textAnchor="middle" fontSize={11} fill={C.ink}>
              {columnTotals[column]}
            </text>
          </g>
        ))}
        {rows.map((row, y) => (
          <g key={row}>
            <text x={LEFT - 10} y={TOP + (y + 0.5) * CELL + 4} textAnchor="end" fontSize={12} fill={C.ink}>
              {MODELS[row]}
            </text>
            <text x={width - 14} y={TOP + (y + 0.5) * CELL + 4} textAnchor="middle" fontSize={11} fill={C.ink}>
              {rowTotals[row]}
            </text>
          </g>
        ))}
      </svg>
    </Figure>
  )
}
