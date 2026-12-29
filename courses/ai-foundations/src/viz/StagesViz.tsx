import { useState } from 'react'
import { Figure, Segmented } from '@core/viz/Figure'

type Stage = 'pretrained' | 'after examples' | 'after preferences'

const STAGES: Record<Stage, { learnsFrom: string; answer: string; why: string }> = {
  pretrained: {
    learnsFrom: 'Trillions of tokens of text from the internet, books and code',
    answer: 'How do I soften butter? How do I measure flour without a scale? What can I use instead of eggs?',
    why: 'On the internet, a question is often followed by more questions. The model continues the page. It does not answer you.',
  },
  'after examples': {
    learnsFrom: 'Thousands of questions with a good answer written next to them',
    answer: 'Take the butter out of the fridge and wait until it is at room temperature. This takes about an hour.',
    why: 'It has learned the format. A question is now followed by an answer. But it did not notice that you are in a hurry.',
  },
  'after preferences': {
    learnsFrom: 'Pairs of answers, with a mark for the better one',
    answer: 'Cut it into small cubes. They soften in about ten minutes. Or grate it cold, then you can use it right away.',
    why: 'People preferred answers that deal with the hurry. The model has moved toward answers of that kind.',
  },
}

export function StagesViz() {
  const [stage, setStage] = useState<Stage>('pretrained')
  const { learnsFrom, answer, why } = STAGES[stage]
  return (
    <Figure caption="The same model at three moments in its training. The answers are written by us to show the typical behavior at each stage.">
      <div className="figure-stack">
        <Segmented options={['pretrained', 'after examples', 'after preferences'] as const} value={stage} onChange={setStage} />
        <p className="sample-text muted">Learned from: {learnsFrom}</p>
        <p className="bubble bubble-user">How do I soften butter quickly?</p>
        <p className="bubble">{answer}</p>
        <p className="sample-text muted">{why}</p>
      </div>
    </Figure>
  )
}
