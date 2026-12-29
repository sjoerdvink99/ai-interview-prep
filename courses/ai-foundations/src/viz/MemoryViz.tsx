import { useState } from 'react'
import { fmt } from '@core/lib/math'
import { Bars } from '@core/viz/Bars'
import { Figure, Formula, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const WORDS = ['The', 'keys', 'to', 'the', 'old', 'cabinet', 'in', 'the', 'hall']
const IMPORTANT = 1

export function MemoryViz() {
  const [kind, setKind] = useState<'simple' | 'gated'>('simple')
  const [factor, setFactor] = useState(0.7)
  const [read, setRead] = useState(WORDS.length)
  const keep = (word: number) => {
    const later = read - 1 - word
    return kind === 'gated' ? (word === IMPORTANT ? 0.99 ** later : 0.3 ** later) : factor ** later
  }
  const shares = WORDS.map((_, i) => (i < read ? keep(i) : 0))
  const largest = Math.max(1, ...shares)

  return (
    <Figure
      caption="Each bar shows how strongly the memory still depends on that word, after reading up to the current point. The last word read always counts as 1. The gated memory is set by hand here to hold on to “keys”. A real network has to learn that."
      controls={
        <>
          <Segmented options={['simple', 'gated'] as const} value={kind} onChange={setKind} />
          <Slider label="\text{words read}" value={read} onChange={setRead} min={1} max={WORDS.length} step={1} digits={0} />
          {kind === 'simple' && (
            <>
              <Slider label="w\ \text{(memory weight)}" value={factor} onChange={setFactor} min={0.3} max={1.3} step={0.05} digits={2} />
              <Formula>{'\\text{influence} = w^{\\,\\text{steps ago}}'}</Formula>
            </>
          )}
          <Readout
            label="\text{influence of “keys”}"
            value={read > IMPORTANT ? fmt(shares[IMPORTANT], 3) : 'not read yet'}
            color={C.orange}
          />
        </>
      }
    >
      <Bars
        title="The keys to the old cabinet in the hall ___ (is or are?)"
        values={shares}
        labels={WORDS}
        domain={[0, largest * 1.05]}
        color={(i) => (i === IMPORTANT ? C.orange : C.blue)}
        width={500}
        height={240}
        hideZeros
      />
    </Figure>
  )
}
