import { useState } from 'react'
import { fmt, range } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'

const X_MIN = 1
const X_MAX = 4.5

const detect = (rate: number, n: number) => 1 - Math.pow(1 - rate, n)
const needed = (rate: number) => (rate <= 0 ? Infinity : Math.log(0.05) / Math.log(1 - rate))
const fmtN = (n: number) => (Number.isFinite(n) ? Math.ceil(n).toLocaleString() : 'never')

export function EvalAwarenessViz() {
  const [logD, setLogD] = useState(-2.5)
  const [aware, setAware] = useState(0.8)
  const [logN, setLogN] = useState(2.5)

  const d = 10 ** logD
  const m = (1 - aware) * d
  const n = Math.round(10 ** logN)
  const curve = (rate: number) =>
    range(160).map((k) => {
      const x = X_MIN + (k / 159) * (X_MAX - X_MIN)
      return [x, detect(rate, 10 ** x)] as [number, number]
    })

  return (
    <Figure
      caption="Chance that an evaluation of n episodes catches at least one instance of a rare bad behaviour. The blue curve is a model that cannot tell tests from real use, so the eval sees the true rate d. The rose curve is a model that recognises a fraction a of test episodes and behaves well in them, so the eval only sees (1 − a)·d. The dot is your eval size. The numbers are illustrative, not measurements of any model."
      controls={
        <>
          <Formula>{'P(\\text{caught}) = 1 - \\big(1 - (1-a)\\,d\\big)^{n}'}</Formula>
          <Slider
            label="\log_{10} d\ \text{(true rate)}"
            value={logD}
            onChange={setLogD}
            min={-4}
            max={-1}
            step={0.05}
            digits={2}
            color={C.rose}
          />
          <Slider
            label="a\ \text{(tests recognised)}"
            value={aware}
            onChange={setAware}
            min={0}
            max={0.99}
            step={0.01}
            digits={2}
            color={C.amber}
          />
          <Slider
            label="\log_{10} n\ \text{(eval episodes)}"
            value={logN}
            onChange={setLogN}
            min={X_MIN}
            max={X_MAX}
            step={0.05}
            digits={2}
            color={C.blue}
          />
          <Divider />
          <Readout label="d" value={`${fmt(d * 100, 3)}%`} />
          <Readout label="\text{measured } (1-a)\,d" value={`${fmt(m * 100, 3)}%`} color={C.rose} />
          <Readout label="underestimate" value={aware < 1 ? `${fmt(1 / (1 - aware), 1)}×` : '∞'} />
          <Readout label="n \text{ for 95\% if unaware}" value={fmtN(needed(d))} color={C.blue} />
          <Readout label="n \text{ for 95\% if aware}" value={fmtN(needed(m))} color={C.rose} />
          <Readout label="P(\text{caught}) \text{ at your } n" value={`${Math.round(detect(m, n) * 100)}%`} />
        </>
      }
    >
      <Plane x={[X_MIN, X_MAX]} y={[0, 1]} width={460} height={300} grid={false}>
        {[1, 2, 3, 4].map((p) => (
          <Label key={p} at={[p, 0]} dy={14} anchor={p === 1 ? 'start' : 'middle'} color={C.muted} plain>
            {`${(10 ** p).toLocaleString()}`}
          </Label>
        ))}
        {[0.25, 0.5, 0.75, 0.95].map((v) => (
          <g key={v}>
            <Segment from={[X_MIN, v]} to={[X_MAX, v]} color={C.faint} width={1} />
            <Label at={[X_MIN, v]} dy={-4} anchor="start" color={C.muted} plain>
              {`${Math.round(v * 100)}%`}
            </Label>
          </g>
        ))}
        <Label at={[X_MAX, 1]} dy={16} anchor="end" color={C.muted} plain>
          P(at least one caught) ↑ · eval episodes →
        </Label>
        <Path points={curve(d)} color={C.blue} width={3} />
        <Path points={curve(m)} color={C.rose} width={3} />
        <Dot at={[logN, detect(d, n)]} color={C.blue} r={5} />
        <Dot at={[logN, detect(m, n)]} color={C.rose} r={7} />
      </Plane>
    </Figure>
  )
}
