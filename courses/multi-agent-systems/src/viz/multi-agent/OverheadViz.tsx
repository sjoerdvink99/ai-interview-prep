import { useState } from 'react'
import { Figure, Segmented } from '@core/viz/Figure'
import { Bars } from '@core/viz/Bars'
import { C } from '@core/viz/Plane'

const MEASURES = {
  errors: {
    label: 'Growth of errors',
    values: [1, 17.2, 4.4, 7.8, 5.1],
    max: 18,
    color: C.rose,
    text: 'How strongly small mistakes grow on the way to the final answer, compared with one agent. Estimated from the logs of the runs. Agents that never check each other do worst.',
  },
  tokens: {
    label: 'Extra tokens',
    values: [0, 58, 285, 263, 515],
    max: 540,
    color: C.amber,
    text: 'Percent more tokens than one agent for the same result. All the talking has a price, and the hybrid team talks most.',
  },
} as const

type Measure = keyof typeof MEASURES

const OPTIONS = (Object.keys(MEASURES) as Measure[]).map((value) => ({ value, label: MEASURES[value].label }))
const LABELS = ['alone', 'indep.', 'central', 'peers', 'hybrid']

export function OverheadViz() {
  const [id, setId] = useState<Measure>('errors')
  const { values, max, color, text } = MEASURES[id]
  return (
    <Figure
      caption="Two prices of a team, measured on the same tasks. Source: Kim et al., version 3, April 2026."
      controls={
        <>
          <Segmented options={OPTIONS} value={id} onChange={setId} />
          <p style={{ margin: 0 }}>{text}</p>
        </>
      }
    >
      <Bars
        values={[...values]}
        labels={LABELS}
        domain={[0, max]}
        color={(i) => (i ? color : C.muted)}
        digits={id === 'errors' ? 1 : 0}
        width={360}
      />
    </Figure>
  )
}
