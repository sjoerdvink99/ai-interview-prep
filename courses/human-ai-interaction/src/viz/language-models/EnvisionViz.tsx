import { useState } from 'react'
import { range } from '@core/lib/math'
import { Divider, Figure, Readout, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { CHOICES, fits, LETTERS } from '../../lib/prompts'
import { percent } from '../parts'

export function EnvisionViz() {
  const [said, setSaid] = useState<boolean[]>(CHOICES.map(() => false))
  const left = range(LETTERS).filter((letter) => fits(letter, said)).length
  const details = CHOICES.filter((_, i) => said[i]).map(({ name, want }) => `${name}: ${want}`)
  return (
    <Figure
      caption="Each dot is a different letter that the model could write. The green one is the letter you want. The model picks any dot that fits what you said."
      controls={
        <>
          {CHOICES.map(({ name, want }, i) => (
            <Toggle
              key={name}
              label={`${name}: ${want}`}
              checked={said[i]}
              onChange={(on) => setSaid(said.map((value, j) => (i === j ? on : value)))}
            />
          ))}
          <Divider />
          <Readout label="letters that still fit" value={left} />
          <Readout label="chance to get yours" value={percent(1 / left)} color={C.aqua} />
        </>
      }
    >
      <div className="figure-stack">
        <pre className="code-box">{['Write a thank-you letter.', ...details].join('\n')}</pre>
        <svg viewBox="0 0 336 176" role="img" aria-label={`${left} letters fit your request`}>
          {range(LETTERS).map((letter) => (
            <circle
              key={letter}
              cx={12 + (letter % 16) * 20.8}
              cy={22 + Math.floor(letter / 16) * 42}
              r={letter === 0 ? 9 : 7}
              fill={letter === 0 ? C.aqua : fits(letter, said) ? C.blue : C.faint}
              opacity={fits(letter, said) ? 1 : 0.35}
            />
          ))}
        </svg>
      </div>
    </Figure>
  )
}
