import { useState } from 'react'
import { Bars } from '@core/viz/Bars'
import { Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const MODELS = {
  against: { label: 'Against', good: 26, bad: 41 },
  none: { label: 'No AI', good: 35, bad: 33 },
  favor: { label: 'In favor', good: 45, bad: 25 },
} as const
type Model = keyof typeof MODELS

export function OpinionViz() {
  const [model, setModel] = useState<Model>('none')
  const { good, bad } = MODELS[model]
  const change = good - MODELS.none.good
  return (
    <Figure
      caption="Answers to the question whether social media is good for society, given after the writing task. The rest gave a neutral answer. Data from Jakesch et al. (2023), Figure 6, with 1,506 participants."
      controls={
        <>
          <p className="note">What was the opinion of the writing assistant?</p>
          <Segmented
            options={(Object.keys(MODELS) as Model[]).map((value) => ({ value, label: MODELS[value].label }))}
            value={model}
            onChange={setModel}
          />
          <Divider />
          <Readout label="good for society" value={`${good}%`} color={C.aqua} />
          <Readout label="bad for society" value={`${bad}%`} color={C.rose} />
          <Readout label="change in good, against no AI" value={`${change > 0 ? '+' : ''}${change} points`} />
        </>
      }
    >
      <Bars
        values={[good, bad]}
        labels={['good', 'bad']}
        domain={[0, 50]}
        digits={0}
        width={340}
        height={260}
        color={(i) => (i === 0 ? C.aqua : C.rose)}
      />
    </Figure>
  )
}
