import { useState } from 'react'
import { Bars } from '@core/viz/Bars'
import { Figure, Readout, Slider, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { generations, WORDS } from '../../lib/limits'

const LABELS = 'abcdefghij'.split('')

export function CollapseViz() {
  const [round, setRound] = useState(0)
  const [keepReal, setKeepReal] = useState(false)
  const model = generations({ rounds: round, keepReal })
  const alive = model.filter((share) => share > 0).length
  return (
    <Figure
      caption="How often ten invented words appear in the text of a model. Each new model trains on 100 words written by the one before. The two words on the right are rare in real text."
      controls={
        <>
          <Slider label="generation" value={round} onChange={setRound} min={0} max={30} step={1} digits={0} />
          <Toggle label="Keep all earlier data" checked={keepReal} onChange={setKeepReal} />
          <Readout label="words still in use" value={`${alive} of ${WORDS.length}`} color={alive === WORDS.length ? C.aqua : C.rose} />
        </>
      }
    >
      <Bars
        values={model}
        labels={LABELS}
        domain={[0, 0.6]}
        color={(i) => (model[i] === 0 ? C.rose : i > 7 ? C.orange : C.blue)}
        width={400}
        height={230}
      />
    </Figure>
  )
}
