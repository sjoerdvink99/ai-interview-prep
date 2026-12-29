import { useState } from 'react'
import { fmt, range, softmax } from '@core/lib/math'
import { Bars } from '@core/viz/Bars'
import { Divider, Figure, Formula, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const N = 12
const BLOCKS = ['1', '2', '3', '4', '6', '12'] as const
const VALUES = [0.2, 1.0, -0.5, 0.8, 0.1, -1.0, 0.6, 1.5, -0.3, 0.4, 0.9, -0.8]
const START = [0.5, 1.2, -0.4, 2.0, 0.3, -1.1, 0.8, 3.1, 0.0, 1.0, 2.4, -0.6]

function stream(scores: number[], size: number, blocks: number) {
  return range(blocks).reduce(
    (acc, b) => {
      const chunk = range(size).map((i) => b * size + i)
      const m = Math.max(acc.m, ...chunk.map((j) => scores[j]))
      const rescale = Math.exp(acc.m - m)
      return {
        m,
        rescale,
        l: acc.l * rescale + chunk.reduce((s, j) => s + Math.exp(scores[j] - m), 0),
        o: acc.o * rescale + chunk.reduce((s, j) => s + Math.exp(scores[j] - m) * VALUES[j], 0),
      }
    },
    { m: -Infinity, l: 0, o: 0, rescale: 1 },
  )
}

export function OnlineSoftmaxViz() {
  const [scores, setScores] = useState(START)
  const [sizeName, setSize] = useState<(typeof BLOCKS)[number]>('4')
  const [step, setStep] = useState(1)
  const size = Number(sizeName)
  const count = N / size
  const done = Math.min(step, count)
  const state = stream(scores, size, done)
  const exact = softmax(scores).reduce((s, p, j) => s + p * VALUES[j], 0)
  const colorOf = (j: number) => {
    const b = Math.floor(j / size)
    return b === done - 1 ? C.orange : b < done ? C.blue : C.faint
  }

  return (
    <Figure
      caption="One query’s attention scores against 12 keys (drag the bars). FlashAttention never holds the whole row: it streams it in blocks (orange is the block in SRAM, blue is already folded in). It keeps only a running max m, a running sum ℓ and a running output o. When a new block raises the max, the old sums are rescaled by e^(m_old − m_new). After the last block, o/ℓ equals ordinary softmax attention exactly."
      controls={
        <>
          <Formula>{'\\ell \\leftarrow \\ell\\, e^{m_{\\text{old}} - m} + \\textstyle\\sum_j e^{s_j - m}'}</Formula>
          <Segmented options={BLOCKS} value={sizeName} onChange={setSize} />
          <Slider
            label="\text{blocks processed}"
            value={done}
            onChange={setStep}
            min={1}
            max={count}
            step={1}
            digits={0}
            color={C.orange}
          />
          <Divider />
          <Readout label="m \text{ (running max)}" value={fmt(state.m)} />
          <Readout label="e^{m_{\text{old}} - m}" value={fmt(state.rescale)} color={C.orange} />
          <Readout label="\ell \text{ (running sum)}" value={fmt(state.l)} />
          <Readout label="o / \ell \text{ so far}" value={fmt(state.o / state.l, 3)} color={C.blue} />
          <Readout label="\text{exact softmax} \cdot v" value={fmt(exact, 3)} color={C.muted} />
        </>
      }
    >
      <Bars
        values={scores}
        labels={range(N).map((j) => `k${j + 1}`)}
        domain={[-2, 4]}
        color={colorOf}
        onChange={(i, v) => setScores(scores.map((s, j) => (j === i ? v : s)))}
        digits={1}
        height={220}
        title="scores s_j = q·k_j / √d"
      />
    </Figure>
  )
}
