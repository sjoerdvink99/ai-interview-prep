import { useState } from 'react'
import { Figure, Readout } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { canReach24, moves, type Move } from '../../lib/answers'

const NUMBERS = [4, 9, 10, 13]
const SHOWN = ['4 + 9', '10 − 4', '9 + 10', '4 × 9', '13 − 9', '10 + 13']
const FIRST = SHOWN.map((text) => moves(NUMBERS).find((move) => move.text === text)!)
const format = (value: number) => (Number.isInteger(value) ? String(value) : value.toFixed(2))

export function Game24Viz() {
  const [checked, setChecked] = useState<readonly string[]>([])
  const verdict = ({ text, left }: Move) => (checked.includes(text) ? canReach24(left) : undefined)
  const alive = FIRST.filter((move) => verdict(move)).length
  return (
    <Figure
      caption="The first level of the tree for the numbers 4, 9, 10 and 13. The figure checks every way to finish. The model in the paper has no such solver and must estimate."
      controls={
        <>
          <p className="note">Which first moves can still lead to 24? Guess, then click a move to check it.</p>
          <Readout label="branches checked" value={`${checked.length} of ${FIRST.length}`} />
          <Readout label="worth going on with" value={alive} color={C.aqua} />
          <button className="button" onClick={() => setChecked(checked.length ? [] : SHOWN)}>
            {checked.length ? 'Start over' : 'Check all'}
          </button>
        </>
      }
    >
      <div className="choices">
        {FIRST.map((move) => {
          const good = verdict(move)
          return (
            <button
              key={move.text}
              className="row-button"
              aria-pressed={good === true}
              onClick={() => setChecked([...new Set([...checked, move.text])])}
            >
              <span>{move.text}</span>
              <span>left: {move.left.map(format).join(', ')}</span>
              <span style={{ color: good === undefined ? C.muted : good ? C.aqua : C.rose }}>
                {good === undefined ? 'check' : good ? 'go on' : 'drop'}
              </span>
            </button>
          )
        })}
      </div>
    </Figure>
  )
}
