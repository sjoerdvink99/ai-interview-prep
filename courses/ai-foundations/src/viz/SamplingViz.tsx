import { useState } from 'react'
import { filterCandidates, pick } from '../lib/language'
import { range, softmax } from '@core/lib/math'
import { Bars } from '@core/viz/Bars'
import { Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const WORDS = ['coffee', 'tea', 'water', 'juice', 'milk', 'soup', 'gravel', 'Tuesday']
const LOGITS = [4, 3.4, 2.8, 2, 1.6, 0.6, -1.5, -2]
const DRAWS = 100

export function SamplingViz() {
  const [temperature, setTemperature] = useState(1)
  const [topK, setTopK] = useState(8)
  const [topP, setTopP] = useState(1)
  const [draws, setDraws] = useState<number[]>()
  const raw = softmax(LOGITS, temperature)
  const final = filterCandidates(raw, topK, topP)
  const change = (set: (v: number) => void) => (v: number) => {
    set(v)
    setDraws(undefined)
  }
  const draw = () => {
    const counts = WORDS.map(() => 0)
    range(DRAWS).forEach(() => counts[pick(final, Math.random())]++)
    setDraws(counts)
  }

  return (
    <Figure
      caption="Candidates for the next word (the scores are invented). Gray words were cut and can never be picked. The remaining words share the full probability. Draw 100 words to see how often each one comes up."
      controls={
        <>
          <Slider label="T\ \text{(temperature)}" value={temperature} onChange={change(setTemperature)} min={0.1} max={3} step={0.1} />
          <Slider label="\text{top-}k" value={topK} onChange={change(setTopK)} min={1} max={8} step={1} digits={0} />
          <Slider label="\text{top-}p" value={topP} onChange={change(setTopP)} min={0.1} max={1} step={0.05} digits={2} />
          <Readout label="\text{words still possible}" value={final.filter((p) => p > 0).length} color={C.blue} />
          <button className="button" onClick={draw}>
            Draw {DRAWS} words
          </button>
        </>
      }
    >
      <div className="figure-stack">
        <Bars
          title="“In the morning I like to drink ___”  after the settings"
          values={final}
          labels={WORDS.map((word, i) => (final[i] ? word : `✕ ${word}`))}
          color={(i) => (final[i] ? C.blue : C.faint)}
          width={500}
          height={200}
        />
        {draws && (
          <Bars
            title={`count in ${DRAWS} draws`}
            values={draws}
            labels={WORDS}
            domain={[0, DRAWS]}
            color={C.orange}
            digits={0}
            width={500}
            height={160}
          />
        )}
      </div>
    </Figure>
  )
}
