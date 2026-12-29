import { useState } from 'react'
import { ControlLabel, Divider, Figure, Readout, Segmented, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { codeResults, LEAKS, type Coder, type Leak, type Result } from './models'

const COLORS: Record<Result, string> = { solved: C.aqua, copied: C.orange, failed: 'var(--surface-2)' }
const CELL = 34

export function LeakViz() {
  const [coder, setCoder] = useState<Coder>('searcher')
  const [open, setOpen] = useState<Leak[]>([...LEAKS])
  const results = codeResults(coder, open)
  const count = (result: Result) => results.filter((r) => r === result).length
  const toggle = (leak: Leak) => (checked: boolean) => setOpen(checked ? [...open, leak] : open.filter((other) => other !== leak))
  return (
    <Figure
      caption="One hundred invented coding tasks, one square each. Some tasks leak their solution through one or more channels. Agent A copies a solution when it finds one. Agent B never looks."
      controls={
        <>
          <Segmented
            options={[
              { value: 'searcher', label: 'Agent A' },
              { value: 'worker', label: 'Agent B' },
            ]}
            value={coder}
            onChange={setCoder}
          />
          <ControlLabel>Open leaks</ControlLabel>
          {LEAKS.map((leak) => (
            <Toggle key={leak} label={leak} checked={open.includes(leak)} onChange={toggle(leak)} />
          ))}
          <Divider />
          <Readout label="Reported score" value={`${100 - count('failed')}%`} color={C.blue} />
          <Readout label="Solved by itself" value={count('solved')} color={C.aqua} />
          <Readout label="Copied" value={count('copied')} color={C.orange} />
        </>
      }
    >
      <svg viewBox={`0 0 ${CELL * 10} ${CELL * 10}`}>
        {results.map((result, i) => (
          <rect
            key={i}
            x={(i % 10) * CELL + 3}
            y={Math.floor(i / 10) * CELL + 3}
            width={CELL - 6}
            height={CELL - 6}
            rx={5}
            fill={COLORS[result]}
            stroke={result === 'failed' ? C.faint : 'none'}
          />
        ))}
      </svg>
    </Figure>
  )
}
