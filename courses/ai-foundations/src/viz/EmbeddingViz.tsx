import { useState } from 'react'
import { add, fmt, norm, scale, sub, type Vec } from '@core/lib/math'
import { Figure, Readout } from '@core/viz/Figure'
import { Arrow, C, Dot, Label, Plane } from '@core/viz/Plane'

const WORDS: Record<string, Vec> = {
  man: [-2.1, -1],
  woman: [1.9, -1.2],
  king: [-1.8, 2.6],
  queen: [2.2, 2.4],
  boy: [-2.3, -3.1],
  girl: [1.7, -2.9],
  prince: [-2, 1],
  princess: [2.1, 1.2],
}

const NAMES = Object.keys(WORDS)

function Picker({ label, value, onChange }: { label: string; value: string; onChange: (w: string) => void }) {
  return (
    <div>
      <div className="viz-text" style={{ marginBottom: 4 }}>
        {label}
      </div>
      <div className="chip-row">
        {NAMES.map((w) => (
          <button key={w} className="chip" aria-pressed={w === value} onClick={() => onChange(w)}>
            {w}
          </button>
        ))}
      </div>
    </div>
  )
}

export function EmbeddingViz() {
  const [a, setA] = useState('man')
  const [b, setB] = useState('woman')
  const [c, setC] = useState('king')
  const delta = sub(WORDS[b], WORDS[a])
  const target = add(WORDS[c], delta)
  const nearest = NAMES.filter((w) => ![a, b, c].includes(w)).sort((p, q) => norm(sub(WORDS[p], target)) - norm(sub(WORDS[q], target)))[0]

  return (
    <Figure
      caption={`"${a} is to ${b} as ${c} is to ${nearest}." The solid orange arrow is the difference B − A. The dashed arrow is the same difference added to ${c}; it lands closest to ${nearest} (violet). The 2D map is drawn by hand to make the idea visible.`}
      controls={
        <>
          <Picker label="A: start word" value={a} onChange={setA} />
          <Picker label="B: A changed by one concept" value={b} onChange={setB} />
          <Picker label="C: apply the same change to" value={c} onChange={setC} />
          <Readout label="\mathbf{e}_B - \mathbf{e}_A" value={`(${fmt(delta[0], 1)}, ${fmt(delta[1], 1)})`} color={C.orange} />
          <Readout label="\text{lands closest to}" value={nearest} color={C.violet} />
        </>
      }
    >
      <Plane x={[-4, 4]} y={[-4, 4]}>
        {NAMES.map((w) => (
          <g key={w}>
            <Dot at={WORDS[w]} color={w === nearest ? C.violet : [a, b, c].includes(w) ? C.blue : C.muted} r={w === nearest ? 6 : 4.5} />
            <Label at={WORDS[w]} dy={-12} color={w === nearest ? C.violet : C.ink} plain>
              {w}
            </Label>
          </g>
        ))}
        <Label at={[-3.9, 0.15]} anchor="start" color={C.muted} plain>
          ← male
        </Label>
        <Label at={[3.9, 0.15]} anchor="end" color={C.muted} plain>
          female →
        </Label>
        <Label at={[0.1, 3.7]} anchor="start" color={C.muted} plain>
          ↑ royal
        </Label>
        <Label at={[0.1, -3.85]} anchor="start" color={C.muted} plain>
          ↓ young
        </Label>
        <Arrow from={WORDS[a]} to={WORDS[b]} color={C.orange} width={2} />
        <Label at={add(scale(add(WORDS[a], WORDS[b]), 0.5), [0, -0.45])} color={C.orange} plain>
          B − A
        </Label>
        <Arrow from={WORDS[c]} to={target} color={C.orange} width={2} dashed />
        <Dot at={target} color={C.orange} r={3.5} />
      </Plane>
    </Figure>
  )
}
