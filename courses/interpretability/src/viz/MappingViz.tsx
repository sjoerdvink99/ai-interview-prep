import { useState } from 'react'
import { range } from '@core/lib/math'
import { Figure, Formula, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const RULES = {
  square: { label: 'x²', tex: 'f(x) = x^2', f: (x: number) => x * x },
  double: { label: '2x + 1', tex: 'f(x) = 2x + 1', f: (x: number) => 2 * x + 1 },
  abs: { label: '|x|', tex: 'f(x) = |x|', f: (x: number) => Math.abs(x) },
}

type Rule = keyof typeof RULES

const DOMAIN = [-2, -1, 0, 1, 2]
const CODOMAIN = range(9).map((k) => 5 - k)
const [W, H, TOP] = [440, 330, 30]
const [LEFT_X, RIGHT_X] = [110, 330]
const ROW = (H - TOP - 40) / CODOMAIN.length

const yOf = (i: number, n: number) => TOP + ((H - TOP - 40) * (i + 0.5)) / n
const set = (xs: number[]) => `\\{${xs.join(', ')}\\}`

export function MappingViz() {
  const [rule, setRule] = useState<Rule>('square')
  const [active, setActive] = useState(1)
  const { tex, f } = RULES[rule]
  const image = CODOMAIN.filter((y) => DOMAIN.some((x) => f(x) === y))
  const left = (x: number) => yOf(DOMAIN.indexOf(x), DOMAIN.length)
  const right = (y: number) => yOf(CODOMAIN.indexOf(y), CODOMAIN.length)
  const y = f(active)
  const preimage = DOMAIN.filter((x) => f(x) === y)

  return (
    <Figure
      caption="Click an input on the left. Its arrow shows where f sends it. Gray outputs on the right are in B but no input reaches them, so they are not in the image."
      controls={
        <>
          <Segmented
            options={(Object.keys(RULES) as Rule[]).map((value) => ({ value, label: RULES[value].label }))}
            value={rule}
            onChange={setRule}
          />
          <Formula>{tex}</Formula>
          <Readout label="\text{input } x" value={active} color={C.blue} />
          <Readout label="\text{output } f(x)" value={y} color={C.orange} />
          <Readout label={`\\text{inputs landing on } ${y}`} value={`{${preimage.join(', ')}}`} />
          <Readout label="\text{image (outputs hit)}" value={`${image.length} of ${CODOMAIN.length}`} />
          <Formula>{`\\text{image} = ${set([...image].reverse())}`}</Formula>
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        {[
          [LEFT_X, 'domain A', DOMAIN.length],
          [RIGHT_X, 'codomain B', CODOMAIN.length],
        ].map(([cx, label, n]) => (
          <g key={label}>
            <rect x={(cx as number) - 32} y={TOP - 18} width={64} height={H - TOP - 4} rx={32} fill="var(--surface-2)" />
            <text className="viz-text" x={cx as number} y={H - 4} textAnchor="middle">
              {label} · {n} elements
            </text>
          </g>
        ))}
        {DOMAIN.map((x) => (
          <line
            key={`e${x}`}
            x1={LEFT_X + 13}
            y1={left(x)}
            x2={RIGHT_X - 13}
            y2={right(f(x))}
            stroke={x === active ? C.orange : C.faint}
            strokeWidth={x === active ? 2.5 : 1.5}
          />
        ))}
        {DOMAIN.map((x) => (
          <g key={x} onClick={() => setActive(x)} className="clickable">
            <circle cx={LEFT_X} cy={left(x)} r={13} fill={x === active ? C.blue : 'var(--surface)'} stroke={C.blue} strokeWidth={1.5} />
            <text x={LEFT_X} y={left(x) + 4} textAnchor="middle" fontSize={12} fill={x === active ? '#fff' : 'var(--ink)'}>
              {x}
            </text>
          </g>
        ))}
        {CODOMAIN.map((v) => {
          const hit = image.includes(v)
          const current = v === y
          return (
            <g key={v} opacity={hit ? 1 : 0.4}>
              <circle
                cx={RIGHT_X}
                cy={right(v)}
                r={Math.min(13, ROW / 2 - 1)}
                fill={current ? C.orange : 'var(--surface)'}
                stroke={hit ? C.orange : C.muted}
                strokeWidth={1.5}
              />
              <text x={RIGHT_X} y={right(v) + 4} textAnchor="middle" fontSize={12} fill={current ? '#fff' : 'var(--ink)'}>
                {v}
              </text>
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
