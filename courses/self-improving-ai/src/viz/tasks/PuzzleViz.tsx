import { useState } from 'react'
import { Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { PUZZLES } from '../../lib/tasks'

type Hidden = 'output' | 'input'

export function PuzzleViz() {
  const [index, setIndex] = useState(0)
  const [hidden, setHidden] = useState<Hidden>('output')
  const [guess, setGuess] = useState('')
  const puzzle = PUZZLES[index]
  const output = puzzle.run(puzzle.input)
  const value = Number(guess)
  const answered = guess.trim() !== '' && Number.isInteger(value)
  const right = answered && (hidden === 'output' ? value === output : Math.abs(value) < 1000 && puzzle.run(value) === output)
  const choose = (next: Hidden) => {
    setHidden(next)
    setGuess('')
  }
  return (
    <Figure
      caption="Three invented puzzles. This page runs the program to check your answer, just as a code runner does in Absolute Zero."
      controls={
        <>
          <Segmented
            options={[
              { value: 'output', label: 'Find the output' },
              { value: 'input', label: 'Find an input' },
            ]}
            value={hidden}
            onChange={choose}
          />
          <input
            className="text-field"
            inputMode="numeric"
            aria-label="Your answer"
            placeholder="Your answer"
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
          />
          <Readout label="reward" value={answered ? (right ? 1 : 0) : '?'} color={right ? C.aqua : C.rose} />
          <button
            className="button"
            onClick={() => {
              setIndex((index + 1) % PUZZLES.length)
              setGuess('')
            }}
          >
            Next puzzle
          </button>
        </>
      }
    >
      <pre className="code-box">{`${puzzle.code}\n\ninput   ${hidden === 'input' ? '?' : puzzle.input}\noutput  ${hidden === 'output' ? '?' : output}`}</pre>
    </Figure>
  )
}
