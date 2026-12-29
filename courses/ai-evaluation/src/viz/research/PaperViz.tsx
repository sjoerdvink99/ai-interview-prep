import { useState } from 'react'
import { Figure, Readout } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const SENTENCES = [
  {
    text: 'We present CaseTest, a benchmark of legal reasoning.',
    ask: 'What is the skill, in plain words?',
    look: 'Read 20 questions. Write down what someone needs to do to answer them. Compare that with the word "reasoning".',
  },
  {
    text: 'It contains 500 multiple-choice questions from public exam sites.',
    ask: 'Could the models have seen these questions?',
    look: 'Compare the date the questions went online with the date the training data ends. Look for a test on fresh questions.',
  },
  {
    text: 'Our model scores 84.2%, compared with 82.9% for the best earlier model.',
    ask: 'Is the gap larger than chance?',
    look: 'Look for an interval on the difference. With 500 questions and no pairing, it is about 4.6 points in each direction.',
  },
  {
    text: 'Earlier results are taken from the original papers.',
    ask: 'Did both models take the same test?',
    look: 'Check the prompt, settings, tools and grader for each model. If they differ, the gap may come from the setup.',
  },
  {
    text: 'It also exceeds the human average of 71%.',
    ask: 'Which humans, and under what conditions?',
    look: 'Find out who they were, how they were paid, how much time they had, and whether they could look things up.',
  },
  {
    text: 'This shows that AI can now support legal professionals.',
    ask: 'Was that tested?',
    look: 'No lawyer used the model in this study. The claim needs people doing legal work with and without it.',
  },
]

export function PaperViz() {
  const [selected, setSelected] = useState(0)
  const [seen, setSeen] = useState<ReadonlySet<number>>(new Set([0]))
  const choose = (i: number) => {
    setSelected(i)
    setSeen(new Set([...seen, i]))
  }
  const { ask, look } = SENTENCES[selected]
  return (
    <Figure
      caption="An invented abstract. Each sentence looks harmless, and each one hides a question. Select a sentence to see it."
      controls={
        <>
          <p className="claim-text">
            <strong>Ask</strong>
            {ask}
          </p>
          <p className="claim-text">
            <strong>Where to look</strong>
            {look}
          </p>
          <Readout label="Sentences checked" value={`${seen.size} of ${SENTENCES.length}`} color={C.aqua} />
        </>
      }
    >
      <div className="figure-stack">
        {SENTENCES.map(({ text }, i) => (
          <button
            key={text}
            onClick={() => choose(i)}
            aria-pressed={i === selected}
            style={{
              padding: '8px 14px',
              textAlign: 'left',
              borderLeft: `3px solid ${i === selected ? C.blue : seen.has(i) ? C.aqua : C.faint}`,
              background: i === selected ? 'var(--surface-2)' : undefined,
            }}
          >
            {text}
          </button>
        ))}
      </div>
    </Figure>
  )
}
