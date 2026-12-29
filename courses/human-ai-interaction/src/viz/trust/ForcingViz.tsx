import { useState } from 'react'
import { Detail } from '@core/viz/Choices'
import { Bars } from '@core/viz/Bars'
import { Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { percent } from '../parts'

const DESIGNS = {
  none: { label: 'No AI', wrongAi: 0.49, all: 0.42, color: C.violet, title: 'No AI', text: 'You look at the meal and decide by yourself.' },
  simple: {
    label: 'Explained',
    wrongAi: 0.08,
    all: 0.56,
    color: C.rose,
    title: 'Advice with an explanation',
    text: 'You see the answer of the AI and its reasons at once. Agreeing takes one click.',
  },
  forcing: {
    label: 'Think first',
    wrongAi: 0.27,
    all: 0.57,
    color: C.aqua,
    title: 'Think first',
    text: 'You must ask for the advice, wait 30 seconds for it, or give your own answer before you see it.',
  },
} as const

type Design = keyof typeof DESIGNS
const KEYS = Object.keys(DESIGNS) as Design[]

export function ForcingViz() {
  const [design, setDesign] = useState<Design>('none')
  const [cases, setCases] = useState<'all' | 'wrongAi'>('all')
  const { title, text } = DESIGNS[design]
  return (
    <Figure
      caption="Share of meals in which people found the ingredient with the most carbs. Data from Buçinca, Malaya and Gajos (2021), Table 1. The study had 199 participants."
      controls={
        <>
          <Segmented options={KEYS.map((value) => ({ value, label: DESIGNS[value].label }))} value={design} onChange={setDesign} />
          <Detail title={title} text={text} />
          <Divider />
          <Segmented
            options={[
              { value: 'all', label: 'All meals' },
              { value: 'wrongAi', label: 'AI was wrong' },
            ]}
            value={cases}
            onChange={setCases}
          />
          <Readout label="found the right one" value={percent(DESIGNS[design][cases])} color={DESIGNS[design].color} />
        </>
      }
    >
      <Bars
        values={KEYS.map((key) => DESIGNS[key][cases] * 100)}
        labels={KEYS.map((key) => DESIGNS[key].label)}
        domain={[0, 70]}
        digits={0}
        width={350}
        height={270}
        color={(i) => DESIGNS[KEYS[i]].color}
        highlight={KEYS.indexOf(design)}
      />
    </Figure>
  )
}
