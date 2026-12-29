import { useState } from 'react'
import { nextWordCounts, pick } from '../lib/language'
import { fmt } from '@core/lib/math'
import { Bars } from '@core/viz/Bars'
import { ControlLabel, Figure, Readout, Segmented } from '@core/viz/Figure'

const TEXT =
  'the cat sat on the mat . the dog sat on the rug . the cat saw the dog . the dog saw the cat . the cat ran to the mat . the dog ran to the cat . a bird sat on the mat . the bird saw a cat .'

export function NextWordViz() {
  const [words, setWords] = useState(['the', 'cat'])
  const [length, setLength] = useState<'1' | '2'>('1')
  const context = words.slice(-Number(length))
  const options = nextWordCounts(TEXT, context)
  const total = options.reduce((sum, { count }) => sum + count, 0)
  const add = () => {
    const index = pick(
      options.map(({ count }) => count / total),
      Math.random(),
    )
    setWords([...words, options[index].word])
  }

  return (
    <Figure
      caption="The model has read only the small text above. It counts which word followed the last one or two words, and turns the counts into probabilities. Press the button to draw the next word."
      controls={
        <>
          <ControlLabel>Words it looks back at</ControlLabel>
          <Segmented options={['1', '2'] as const} value={length} onChange={setLength} />
          <Readout label="\text{times seen in the text}" value={total} />
          <button className="button" onClick={add} disabled={!total || words.length >= 24}>
            Write the next word
          </button>
          <button className="button" onClick={() => setWords(['the', 'cat'])}>
            Start over
          </button>
        </>
      }
    >
      <div className="figure-stack">
        <p className="sample-text muted">{TEXT}</p>
        <p className="sample-text">
          {words.slice(0, -context.length).join(' ')} <mark>{context.join(' ')}</mark> <span className="muted">___</span>
        </p>
        <Bars
          title={`probability of the word after “${context.join(' ')}”`}
          values={options.map(({ count }) => count / total)}
          labels={options.map(({ word }) => word)}
          height={190}
        />
        <p className="sample-text muted">
          {options.map(({ word, count }) => `${word}: ${count} of ${total} = ${fmt(count / total)}`).join('  ·  ')}
        </p>
      </div>
    </Figure>
  )
}
