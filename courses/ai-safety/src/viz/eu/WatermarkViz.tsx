import { useState } from 'react'
import { fmt, range, seeded } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Slider, Toggle } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'

const T_MAX = 600
const Z_MAX = 16
const THRESHOLD = 4
const GAMMA = 0.25
const STRIP = 120
const PER_ROW = 40

const greenProb = (delta: number) => (GAMMA * Math.exp(delta)) / (GAMMA * Math.exp(delta) + 1 - GAMMA)

const expectedZ = (t: number, delta: number, para: number, marked: boolean) => {
  const p = marked ? greenProb(delta) : GAMMA
  const kept = marked ? (1 - para) ** 2 : 0
  const share = kept * p + (1 - kept) * GAMMA
  return ((share - GAMMA) * t) / Math.sqrt(t * GAMMA * (1 - GAMMA))
}

export function WatermarkViz() {
  const [length, setLength] = useState(200)
  const [delta, setDelta] = useState(1)
  const [para, setPara] = useState(0)
  const [marked, setMarked] = useState(true)

  const pGreen = marked ? greenProb(delta) : GAMMA
  const z = expectedZ(length, delta, para, marked)
  const detected = z >= THRESHOLD
  const need = range(T_MAX).find((t) => t > 0 && expectedZ(t, delta, para, marked) >= THRESHOLD)
  const curve = range(121).map((k) => {
    const t = Math.max(1, (k / 120) * T_MAX)
    return [t, expectedZ(t, delta, para, marked)] as [number, number]
  })

  const rand = seeded(7)
  const tokens = range(STRIP).map(() => {
    const replaced = rand() < 1 - (1 - para) ** 2
    const green = rand() < (marked && !replaced ? pGreen : GAMMA)
    return { replaced, green }
  })

  return (
    <Figure
      caption="A statistical text watermark in the style of Kirchenbauer et al. (2023). At each step the previous token seeds a random split of the vocabulary: a quarter of the words are on a green list, and the generator nudges its choices towards them by a bias δ. Human text lands on green about 25% of the time; watermarked text much more often. The detector counts green tokens and computes a z-score; above 4, the chance that unwatermarked text scores this high is about 3 in 100,000. Paraphrasing replaces tokens and, because each token sets the next one’s green list, breaks two counts per edit. Real text has stretches where only one word fits, where the nudge does nothing, so real detection needs more tokens than this idealised model. The strip shows the first 120 tokens of one sample; the curve shows the expected z-score as the text grows."
      controls={
        <>
          <Formula>{'z = \\frac{G - \\gamma T}{\\sqrt{T\\,\\gamma(1-\\gamma)}}'}</Formula>
          <Toggle label="Text was generated with the watermark" checked={marked} onChange={setMarked} />
          <Slider label="T\ \text{(tokens)}" value={length} onChange={setLength} min={10} max={T_MAX} step={10} digits={0} color={C.blue} />
          <Slider
            label="\delta\ \text{(watermark strength)}"
            value={delta}
            onChange={setDelta}
            min={0}
            max={5}
            step={0.1}
            digits={1}
            color={C.aqua}
          />
          <Slider
            label="share of words paraphrased"
            value={para}
            onChange={setPara}
            min={0}
            max={0.8}
            step={0.01}
            digits={2}
            color={C.rose}
          />
          <Divider />
          <Readout label="P(\text{green})\ \text{per token}" value={fmt(pGreen, 2)} color={C.aqua} />
          <Readout label="E[z]" value={fmt(z, 1)} />
          <Readout label="\text{tokens to reach } z = 4" value={need ? `${need}` : `more than ${T_MAX}`} />
          <Readout label="verdict" value={detected ? 'watermark detected' : 'not detected'} color={detected ? C.aqua : C.rose} />
        </>
      }
    >
      <div className="figure-stack">
        <svg viewBox="0 0 460 60">
          {tokens.map((tk, i) => (
            <rect
              key={i}
              x={(i % PER_ROW) * 11.5}
              y={Math.floor(i / PER_ROW) * 20}
              width={9}
              height={14}
              rx={2}
              fill={tk.green ? C.aqua : C.faint}
              opacity={tk.green ? 0.9 : 0.5}
              stroke={tk.replaced ? C.rose : 'none'}
              strokeWidth={1.5}
            />
          ))}
        </svg>
        <Plane x={[0, T_MAX]} y={[-1, Z_MAX]} width={460} height={260} grid={false}>
          {[0, 200, 400, 600].map((t) => (
            <Label key={t} at={[t, -1]} dy={14} anchor={t === 0 ? 'start' : t === T_MAX ? 'end' : 'middle'} color={C.muted} plain>
              {t === 0 ? '0 tokens' : `${t}`}
            </Label>
          ))}
          <Segment from={[0, THRESHOLD]} to={[T_MAX, THRESHOLD]} color={C.amber} width={2} />
          <Label at={[T_MAX - 4, THRESHOLD]} dy={-6} anchor="end" color={C.amber} plain>
            detection threshold z = 4
          </Label>
          <Segment from={[0, 0]} to={[T_MAX, 0]} color={C.faint} width={1} dashed={false} />
          <Label at={[T_MAX - 4, 0]} dy={-6} anchor="end" color={C.muted} plain>
            human text, on average
          </Label>
          <Path points={curve} color={marked ? C.aqua : C.muted} width={3} />
          <Segment from={[length, -1]} to={[length, Math.min(Z_MAX, Math.max(z, 0))]} color={C.blue} width={1.5} />
          {z <= Z_MAX && <Dot at={[length, Math.max(z, -1)]} color={detected ? C.aqua : C.rose} r={6} />}
        </Plane>
      </div>
    </Figure>
  )
}
