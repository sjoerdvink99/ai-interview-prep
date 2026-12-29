import { useState } from 'react'
import { Bars } from '@core/viz/Bars'
import { Choices } from '@core/viz/Choices'
import { Figure, Readout } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const PROMPTS = [
  { value: 'none', short: 'nothing', label: '(no extra text)', score: 34.0, from: 'nobody' },
  {
    value: 'ape',
    short: 'APE',
    label: "Let's work this out in a step by step way to be sure we have the right answer.",
    score: 58.8,
    from: 'a model, in APE',
  },
  { value: 'steps', short: 'people', label: "Let's think step by step.", score: 71.8, from: 'people' },
  {
    value: 'breath',
    short: 'OPRO',
    label: 'Take a deep breath and work on this problem step-by-step.',
    score: 80.2,
    from: 'a model, in OPRO',
  },
] as const

type Prompt = (typeof PROMPTS)[number]['value']

export function PromptScoresViz() {
  const [value, setValue] = useState<Prompt>('none')
  const index = PROMPTS.findIndex((prompt) => prompt.value === value)
  return (
    <Figure
      caption="Percentage of GSM8K math problems solved by the model PaLM 2-L when the answer starts with each text. Data from Table 1 of Yang et al. (2023)."
      controls={
        <>
          <Choices options={PROMPTS} value={value} onChange={setValue} />
          <Readout label="solved" value={`${PROMPTS[index].score}%`} />
          <Readout label="written by" value={PROMPTS[index].from} />
        </>
      }
    >
      <Bars
        values={PROMPTS.map(({ score }) => score)}
        labels={PROMPTS.map(({ short }) => short)}
        domain={[0, 100]}
        digits={1}
        highlight={index}
        color={C.blue}
        width={360}
        height={240}
      />
    </Figure>
  )
}
