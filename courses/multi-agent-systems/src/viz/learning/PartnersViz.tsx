import { useState } from 'react'
import { Bars } from '@core/viz/Bars'
import { Figure, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const PARTNERS = {
  self: { label: 'Its own team', values: [23.97, 24.06], text: 'Both methods play almost perfectly with the partner they grew up with.' },
  other: {
    label: 'A stranger',
    values: [2.52, 22.07],
    text: 'The stranger was trained in the same way, but in another run. Plain self-play falls apart.',
  },
} as const

type Partner = keyof typeof PARTNERS

const OPTIONS = (Object.keys(PARTNERS) as Partner[]).map((value) => ({ value, label: PARTNERS[value].label }))

export function PartnersViz() {
  const [id, setId] = useState<Partner>('self')
  const { values, text } = PARTNERS[id]
  return (
    <Figure
      caption="Average score in Hanabi, a card game in which players work together. The best score is 25. Source: Hu et al., 2020, table 1."
      controls={
        <>
          <Segmented options={OPTIONS} value={id} onChange={setId} />
          <p style={{ margin: 0 }}>{text}</p>
        </>
      }
    >
      <Bars
        values={[...values]}
        labels={['plain self-play', 'trained for strangers']}
        domain={[0, 25]}
        color={(i) => (i ? C.aqua : C.violet)}
        digits={1}
        width={360}
      />
    </Figure>
  )
}
