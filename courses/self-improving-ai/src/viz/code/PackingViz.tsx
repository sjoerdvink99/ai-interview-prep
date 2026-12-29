import { useState } from 'react'
import { Choices } from '@core/viz/Choices'
import { Figure, Readout } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { CAPACITY, fewestPossible, ITEMS, pack, type Rule } from '../../lib/code'

const RULES: readonly { value: Rule; label: string }[] = [
  { value: 'emptiest', label: 'Bin with the most room' },
  { value: 'first', label: 'First bin that fits' },
  { value: 'fullest', label: 'Bin with the least room' },
  { value: 'gap', label: 'Fill a bin almost fully, or leave a useful gap' },
]
const HEIGHT = 170
const WIDTH = 24

export function PackingViz() {
  const [rule, setRule] = useState<Rule>('emptiest')
  const bins = pack(ITEMS, rule)
  return (
    <Figure
      caption="30 invented items arrive one by one and must go into bins of size 100. The rule scores each bin that still has room, and the item goes to the bin with the highest score."
      controls={
        <>
          <Choices options={RULES} value={rule} onChange={setRule} />
          <Readout label="bins used" value={bins.length} color={C.aqua} />
          <Readout label="cannot be below" value={fewestPossible(ITEMS)} />
        </>
      }
    >
      <svg viewBox="0 0 368 190" role="img" aria-label={`${bins.length} bins used`}>
        {bins.map((bin, i) => {
          let top = HEIGHT + 10
          return (
            <g key={i}>
              <rect x={i * WIDTH + 5} y={10} width={WIDTH - 5} height={HEIGHT} rx={3} fill="var(--surface-2)" />
              {bin.map((size, j) => {
                const height = (size / CAPACITY) * HEIGHT
                top -= height
                return (
                  <rect key={j} x={i * WIDTH + 5} y={top} width={WIDTH - 5} height={height - 1.5} rx={3} fill={j % 2 ? C.aqua : C.blue} />
                )
              })}
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
