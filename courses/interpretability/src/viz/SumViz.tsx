import { useState } from 'react'
import { fmt, range } from '@core/lib/math'
import { Bars } from '@core/viz/Bars'
import { Figure, Formula, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const TERMS = {
  linear: { label: 'i', tex: 'i', f: (i: number) => i, max: 8 },
  square: { label: 'i²', tex: 'i^2', f: (i: number) => i * i, max: 64 },
  constant: { label: '2', tex: '2', f: () => 2, max: 2 },
  half: { label: '(½)ⁱ', tex: '\\left(\\tfrac{1}{2}\\right)^{i}', f: (i: number) => 0.5 ** i, max: 0.5 },
}

type Term = keyof typeof TERMS

const show = (v: number) => fmt(v, v > 0 && v < 0.001 ? 1 - Math.floor(Math.log10(v)) : 3).replace(/\.?0+$/, '')

export function SumViz() {
  const [term, setTerm] = useState<Term>('linear')
  const [n, setN] = useState(5)
  const [op, setOp] = useState<'Σ' | 'Π'>('Σ')
  const [hover, setHover] = useState<number>()
  const { tex, f, max } = TERMS[term]
  const values = range(n).map((k) => f(k + 1))
  const total = op === 'Σ' ? values.reduce((a, b) => a + b, 0) : values.reduce((a, b) => a * b, 1)
  const big = op === 'Σ' ? '\\sum' : '\\prod'
  const join = op === 'Σ' ? ' + ' : ' \\cdot '
  const shown = values.map((v, k) => (k + 1 === hover ? `\\textcolor{#257de0}{\\mathbf{${show(v)}}}` : show(v)))
  const expanded = n > 6 ? [...shown.slice(0, 3), '\\cdots', ...shown.slice(-2)].join(join) : shown.join(join)
  return (
    <Figure
      caption="Each bar is one term: the summand with i plugged in. Hover a bar to find that term in the written-out sum, and switch to Π to multiply instead of add."
      controls={
        <>
          <Segmented
            options={
              [
                { value: 'Σ', label: 'Σ add' },
                { value: 'Π', label: 'Π multiply' },
              ] as { value: 'Σ' | 'Π'; label: string }[]
            }
            value={op}
            onChange={setOp}
          />
          <Segmented
            options={(Object.keys(TERMS) as Term[]).map((value) => ({ value, label: TERMS[value].label }))}
            value={term}
            onChange={setTerm}
          />
          <Slider label="n\ \ (\text{last value of } i)" value={n} onChange={setN} min={1} max={8} step={1} digits={0} />
          <Readout label={`${big}_{i=1}^{${n}} ${tex}`} value={show(total)} color={C.blue} />
        </>
      }
    >
      <div className="figure-stack" onPointerLeave={() => setHover(undefined)}>
        <Formula>{`${big}_{i=1}^{${n}} ${tex} = ${expanded} = ${show(total)}`}</Formula>
        <div
          onPointerMove={(e) => {
            const box = e.currentTarget.getBoundingClientRect()
            setHover(Math.min(n, Math.floor(((e.clientX - box.left) / box.width) * n) + 1))
          }}
        >
          <Bars
            values={values}
            labels={range(n).map((k) => `i = ${k + 1}`)}
            domain={[0, max]}
            highlight={hover !== undefined ? hover - 1 : undefined}
            digits={term === 'half' ? 3 : 0}
          />
        </div>
      </div>
    </Figure>
  )
}
