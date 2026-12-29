import { useState } from 'react'
import { add, dot, fmt, scale, sub, unit, type Vec } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Slider, Toggle } from '@core/viz/Figure'
import { Arrow, C, Handle, Label, Path, Plane } from '@core/viz/Plane'

const BLOCKS: { name: string; short: string; delta: Vec; color: string }[] = [
  { name: 'Attention 1', short: 'A1', delta: [0.8, 1], color: C.aqua },
  { name: 'MLP 1', short: 'M1', delta: [0.3, 1.3], color: C.orange },
  { name: 'Attention 2', short: 'A2', delta: [1.2, 0.2], color: C.aqua },
  { name: 'MLP 2', short: 'M2', delta: [0.2, 1.2], color: C.orange },
]

const TOKENS: { name: string; dir: Vec }[] = [
  { name: 'Paris', dir: unit([0.6, 1]) },
  { name: 'London', dir: unit([1, 0.25]) },
]

const STEER: Vec = unit([1, -0.7])
const STEER_AFTER = 2

function sideOf(from: Vec, to: Vec): Vec {
  const d = unit(sub(to, from))
  return add(scale(add(from, to), 0.5), [0.32 * d[1], -0.32 * d[0]])
}

export function ResidualViz() {
  const [x0, setX0] = useState<Vec>([0.6, 0.2])
  const [on, setOn] = useState(BLOCKS.map(() => true))
  const [alpha, setAlpha] = useState(2)

  const writes = BLOCKS.flatMap((b, i) => {
    const own = { ...b, delta: on[i] ? b.delta : ([0, 0] as Vec) }
    return i === STEER_AFTER - 1 ? [own, { name: 'steer', short: 'αv', delta: scale(STEER, alpha), color: C.violet }] : [own]
  })
  const points = writes.reduce<Vec[]>((acc, w) => [...acc, add(acc[acc.length - 1], w.delta)], [x0])
  const h = points[points.length - 1]
  const logits = TOKENS.map((t) => dot(h, t.dir))
  const winner = logits[0] >= logits[1] ? 0 : 1

  return (
    <Figure
      caption="The violet arrow is the steering vector αv, added after layer 1 as if it were one more block. Slide α and watch the end of the stream move and the prediction change."
      controls={
        <>
          <Formula>{'\\mathbf{h}_L = \\mathbf{x}_0 + \\sum_{\\ell} \\Delta_\\ell'}</Formula>
          {BLOCKS.map((b, i) => (
            <Toggle
              key={b.name}
              label={`${b.name} (${b.short})`}
              checked={on[i]}
              onChange={(v) => setOn(on.map((o, j) => (j === i ? v : o)))}
            />
          ))}
          <Slider label="\alpha\ \text{(steering strength)}" value={alpha} onChange={setAlpha} min={-3} max={3} color={C.violet} />
          <Divider />
          {TOKENS.map((t, i) => (
            <Readout
              key={t.name}
              label={`\\text{${t.name} logit } \\mathbf{h}_L\\cdot\\mathbf{u}_{\\text{${t.name}}}`}
              value={fmt(logits[i])}
            />
          ))}
          <Readout label="\text{prediction}" value={TOKENS[winner].name} color={C.blue} />
        </>
      }
    >
      <Plane x={[-1, 7]} y={[-1, 7]} labels>
        {TOKENS.map((t) => (
          <g key={t.name}>
            <Path points={[[0, 0], scale(t.dir, 9)]} color={C.faint} width={1.5} dashed />
            <Label at={scale(t.dir, t.name === 'Paris' ? 6.6 : 6.4)} color={C.muted} dy={-6} plain>
              {t.name}
            </Label>
          </g>
        ))}
        <Arrow to={h} color={C.blue} width={4} opacity={0.35} />
        <Arrow to={x0} color={C.ink} width={2} />
        <Label at={add(x0, [-0.2, 0.3])} anchor="end">
          x
          <tspan dy={4} fontSize={11}>
            0
          </tspan>
        </Label>
        {writes.map((w, i) =>
          w.delta[0] || w.delta[1] ? (
            <g key={w.name}>
              <Arrow from={points[i]} to={points[i + 1]} color={w.color} width={2.5} />
              <Label at={sideOf(points[i], points[i + 1])} color={w.color} dy={4}>
                {w.short}
              </Label>
            </g>
          ) : null,
        )}
        <Label at={add(h, [0.2, 0.2])} color={C.blue} anchor="start">
          h
        </Label>
        <Handle at={x0} onChange={setX0} />
      </Plane>
    </Figure>
  )
}
