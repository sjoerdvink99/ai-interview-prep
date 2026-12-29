import { useMemo, useState } from 'react'
import { Chart } from '../Chart'
import { ControlLabel, Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C, Dot, Segment } from '@core/viz/Plane'
import { reliability, twoTests } from './model'

const SPREADS = { wide: 1, narrow: 0.25 }
const LENGTHS = ['10', '50', '200'] as const

export function ReliabilityViz() {
  const [spread, setSpread] = useState<keyof typeof SPREADS>('wide')
  const [length, setLength] = useState<(typeof LENGTHS)[number]>('50')
  const pairs = useMemo(() => twoTests(SPREADS[spread], Number(length), 9), [spread, length])
  const value = useMemo(() => reliability(SPREADS[spread], Number(length)), [spread, length])
  return (
    <Figure
      caption="Each dot is one of 30 invented models. It takes two tests with different questions of the same kind. If the tests are reliable, a model that does well on the first also does well on the second, and the dots follow the line."
      controls={
        <>
          <ControlLabel>Models in the comparison</ControlLabel>
          <Segmented
            options={[
              { value: 'wide', label: 'Weak to strong' },
              { value: 'narrow', label: 'All similar' },
            ]}
            value={spread}
            onChange={setSpread}
          />
          <ControlLabel>Questions per test</ControlLabel>
          <Segmented options={LENGTHS} value={length} onChange={setLength} />
          <Divider />
          <Readout label="Reliability" value={value.toFixed(2)} color={C.blue} />
        </>
      }
    >
      <Chart
        x={{ range: [0, 100], ticks: [0, 25, 50, 75, 100], label: 'Score on the first test (%)' }}
        y={{ range: [0, 100], ticks: [0, 25, 50, 75, 100], label: 'Score on the second test (%)' }}
        height={400}
      >
        <Segment from={[0, 0]} to={[100, 100]} color={C.faint} />
        {pairs.map(([first, second], i) => (
          <Dot key={i} at={[first, second]} color={C.blue} r={5} opacity={0.75} />
        ))}
      </Chart>
    </Figure>
  )
}
