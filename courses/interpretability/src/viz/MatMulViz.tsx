import { useState } from 'react'
import { range } from '@core/lib/math'
import { Figure, Formula } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type Grid = number[][]

const randomGrid = (rows: number, cols: number): Grid => range(rows).map(() => range(cols).map(() => Math.floor(Math.random() * 7) - 3))

interface MatrixProps {
  grid: Grid
  name: string
  color: string
  isLit: (r: number, c: number) => boolean
  onSelect?: (r: number, c: number) => void
}

function Matrix({ grid, name, color, isLit, onSelect }: MatrixProps) {
  return (
    <div className="matrix" style={{ '--tint': color } as React.CSSProperties}>
      <div className="matrix-grid" style={{ gridTemplateColumns: `repeat(${grid[0].length}, auto)` }}>
        {grid.flatMap((row, r) =>
          row.map((v, c) => (
            <button
              key={`${r}${c}`}
              className={`matrix-cell ${isLit(r, c) ? 'is-lit' : ''}`}
              disabled={!onSelect}
              onMouseEnter={() => onSelect?.(r, c)}
              onFocus={() => onSelect?.(r, c)}
              onClick={() => onSelect?.(r, c)}
            >
              {v}
            </button>
          )),
        )}
      </div>
      <span className="matrix-name">{name}</span>
    </div>
  )
}

export function MatMulViz() {
  const [A, setA] = useState<Grid>([
    [1, 2, 0],
    [-1, 3, 2],
  ])
  const [B, setB] = useState<Grid>([
    [2, 1],
    [0, -1],
    [1, 3],
  ])
  const [[i, j], setSel] = useState([0, 0])
  const product = A.map((row) => B[0].map((_, c) => row.reduce((s, a, k) => s + a * B[k][c], 0)))
  const terms = range(3)
  const symbolic = terms.map((k) => `a_{${i + 1}${k + 1}}b_{${k + 1}${j + 1}}`).join(' + ')
  const numeric = terms.map((k) => `(${A[i][k]})(${B[k][j]})`).join(' + ')

  return (
    <Figure caption="Hover over (or tap) any entry of C. Entry (i, j) of C is the dot product of row i of A with column j of B.">
      <div className="figure-stack">
        <div className="matrix-equation">
          <Matrix grid={A} name="A  (2×3)" color={C.blue} isLit={(r) => r === i} />
          <span>×</span>
          <Matrix grid={B} name="B  (3×2)" color={C.orange} isLit={(_, c) => c === j} />
          <span>=</span>
          <Matrix grid={product} name="C  (2×2)" color={C.aqua} isLit={(r, c) => r === i && c === j} onSelect={(r, c) => setSel([r, c])} />
        </div>
        <Formula>{`c_{${i + 1}${j + 1}} = \\sum_{k=1}^{3} a_{${i + 1}k}\\, b_{k${j + 1}} = ${symbolic}`}</Formula>
        <Formula>{`= ${numeric} = ${product[i][j]}`}</Formula>
        <div className="center">
          <button
            className="chip"
            onClick={() => {
              setA(randomGrid(2, 3))
              setB(randomGrid(3, 2))
            }}
          >
            Randomize entries
          </button>
        </div>
      </div>
    </Figure>
  )
}
