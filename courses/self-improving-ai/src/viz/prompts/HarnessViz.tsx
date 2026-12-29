import { useState } from 'react'
import { Choices, Detail } from '@core/viz/Choices'
import { Figure } from '@core/viz/Figure'

const PARTS = [
  {
    value: 'instructions',
    label: 'Instructions',
    text: 'The text that tells the model who it is and how to work.',
    change: 'Rewrite a rule or add an example.',
  },
  {
    value: 'context',
    label: 'Context',
    text: 'What the model sees at each step.',
    change: 'Show other files, notes or results, or show them in another order.',
  },
  { value: 'tools', label: 'Tools', text: 'What the model can do.', change: 'Add a better editor or combine two tools into one.' },
  { value: 'control', label: 'Control', text: 'The order of the steps.', change: 'Add a second attempt, a vote or a helper agent.' },
  { value: 'checks', label: 'Checks', text: 'What must be true before the agent says that it is done.', change: 'Add a test or a review.' },
] as const

type Part = (typeof PARTS)[number]['value']

export function HarnessViz() {
  const [value, setValue] = useState<Part>('instructions')
  const part = PARTS.find((candidate) => candidate.value === value)!
  return (
    <Figure
      caption="Five parts of a harness. All of them are code or text, so a program can rewrite them."
      controls={<Choices options={PARTS} value={value} onChange={setValue} />}
    >
      <Detail title={part.label} text={part.text} facts={[['What a search can change', part.change]]} />
    </Figure>
  )
}
