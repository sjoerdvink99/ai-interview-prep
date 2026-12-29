import { useState } from 'react'
import { fmt, linspace, range, seeded } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'

const STEPS = 8
const BOX = 16
const W = 460

const expected = (a: number, k: number) => (a >= 1 ? k + 1 : (1 - a ** (k + 1)) / (1 - a))
const speedup = (a: number, k: number, c: number) => expected(a, k) / (1 + k * c)

function simulate(a: number, k: number, seed: number) {
  const rand = seeded(seed)
  return range(STEPS).map(() => {
    let accepted = 0
    while (accepted < k && rand() < a) accepted++
    return { accepted, rejected: k - accepted }
  })
}

export function SpeculativeViz() {
  const [alpha, setAlpha] = useState(0.8)
  const [k, setK] = useState(4)
  const [cost, setCost] = useState(0.05)
  const [seed, setSeed] = useState(7)

  const runs = simulate(alpha, k, seed)
  const produced = runs.reduce((s, r) => s + r.accepted + 1, 0)
  const curve = linspace(0, 10, 101).map((x) => [x, speedup(alpha, x, cost)] as [number, number])
  const best = range(11).reduce((b, x) => (speedup(alpha, x, cost) > speedup(alpha, b, cost) ? x : b), 0)

  return (
    <Figure
      caption="Top: speedup over plain decoding as a function of the number of drafted tokens k. Bottom: eight simulated verify steps, one per row. Blue boxes are accepted draft tokens, the dark box is the token the target model adds itself (a correction or a bonus), and pale red boxes are drafts thrown away after the first rejection."
      controls={
        <>
          <Formula>{'\\mathbb{E}[\\text{tokens}] = \\frac{1-\\alpha^{k+1}}{1-\\alpha}'}</Formula>
          <Slider
            label="\alpha \text{ (acceptance rate)}"
            value={alpha}
            onChange={setAlpha}
            min={0.3}
            max={0.95}
            step={0.05}
            digits={2}
            color={C.blue}
          />
          <Slider label="k \text{ (draft tokens)}" value={k} onChange={setK} min={1} max={10} step={1} digits={0} />
          <Slider
            label="c \text{ (draft cost / target)}"
            value={cost}
            onChange={setCost}
            min={0}
            max={0.3}
            step={0.01}
            digits={2}
            color={C.amber}
          />
          <Divider />
          <Readout label="\mathbb{E}[\text{tokens per step}]" value={fmt(expected(alpha, k), 2)} color={C.blue} />
          <Readout label="\text{step cost } 1 + kc" value={fmt(1 + k * cost, 2)} color={C.amber} />
          <Readout label="\text{speedup}" value={`${fmt(speedup(alpha, k, cost), 2)}×`} />
          <Readout label="\text{best } k" value={best} />
          <Readout label="\text{simulated tokens/step}" value={fmt(produced / STEPS, 2)} />
          <button className="chip" onClick={() => setSeed(seed + 1)}>
            Resample
          </button>
        </>
      }
    >
      <div className="figure-stack">
        <Plane x={[0, 10]} y={[0, 6]} width={W} labels>
          <Path points={curve} color={C.blue} width={3} />
          <Segment from={[0, 1]} to={[10, 1]} color={C.muted} />
          <Label at={[9.6, 1]} dy={-6} anchor="end" color={C.muted} plain>
            no speedup
          </Label>
          <Dot at={[k, speedup(alpha, k, cost)]} color={C.blue} r={7} />
        </Plane>
        <svg viewBox={`0 0 ${W} ${STEPS * (BOX + 6)}`}>
          {runs.map((r, i) => {
            const y = i * (BOX + 6)
            return (
              <g key={i}>
                {range(r.accepted).map((j) => (
                  <rect key={j} x={j * (BOX + 2)} y={y} width={BOX} height={BOX} rx={3} fill={C.blue} />
                ))}
                <rect x={r.accepted * (BOX + 2)} y={y} width={BOX} height={BOX} rx={3} fill={C.ink} />
                {range(r.rejected).map((j) => (
                  <rect key={j} x={(r.accepted + 1 + j) * (BOX + 2)} y={y} width={BOX} height={BOX} rx={3} fill={C.rose} opacity={0.3} />
                ))}
              </g>
            )
          })}
        </svg>
      </div>
    </Figure>
  )
}
