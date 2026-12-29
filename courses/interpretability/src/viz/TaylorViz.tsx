import { useState } from 'react'
import { fmt, linspace, type Vec } from '@core/lib/math'
import { Figure, Formula, Readout, Segmented, Slider, Toggle } from '@core/viz/Figure'
import { C, Dot, Handle, Label, Path, Plane, Segment } from '@core/viz/Plane'

const FNS = {
  sin: { tex: '\\sin x', f: Math.sin, d1: Math.cos, d2: (x: number) => -Math.sin(x), x: [-4, 4], y: [-2, 2] },
  exp: { tex: 'e^x', f: Math.exp, d1: Math.exp, d2: Math.exp, x: [-3, 2.5], y: [-1, 7] },
  cubic: {
    tex: 'x^3 - 3x',
    f: (x: number) => x ** 3 - 3 * x,
    d1: (x: number) => 3 * x * x - 3,
    d2: (x: number) => 6 * x,
    x: [-3, 3],
    y: [-5, 5],
  },
} satisfies Record<
  string,
  { tex: string; f: (x: number) => number; d1: (x: number) => number; d2: (x: number) => number; x: [number, number]; y: [number, number] }
>

type Key = keyof typeof FNS

export function TaylorViz() {
  const [key, setKey] = useState<Key>('sin')
  const [x0, setX0] = useState(0.6)
  const [delta, setDelta] = useState(1)
  const [quadratic, setQuadratic] = useState(true)
  const fn = FNS[key]
  const [y0, g, h] = [fn.f(x0), fn.d1(x0), fn.d2(x0)]
  const linear = (d: number) => y0 + g * d
  const second = (d: number) => y0 + g * d + 0.5 * h * d * d
  const xs = linspace(fn.x[0], fn.x[1], 240)
  const x1 = x0 + delta
  const truth = fn.f(x1)

  return (
    <Figure
      caption="Blue is the true function, orange the straight-line approximation, dashed aqua the parabola. Drag the anchor x, then grow Δ: close to x all three agree; far away the line drifts first."
      controls={
        <>
          <Segmented options={Object.keys(FNS) as Key[]} value={key} onChange={setKey} />
          <Formula>{`f(x) = ${fn.tex}`}</Formula>
          <Slider label="\Delta\ \text{(step size)}" value={delta} onChange={setDelta} min={-2} max={2} step={0.05} digits={2} />
          <Toggle label="Show 2nd-order term" checked={quadratic} onChange={setQuadratic} />
          <Readout label="\text{true } f(x + \Delta)" value={fmt(truth)} color={C.blue} />
          <Readout label="\text{line: } f(x) + f'(x)\Delta" value={fmt(linear(delta))} color={C.orange} />
          <Readout label="\text{error}_1" value={fmt(Math.abs(truth - linear(delta)), 3)} />
          {quadratic && (
            <>
              <Readout label="\text{parabola: } {+}\tfrac12 f''(x)\Delta^2" value={fmt(second(delta))} color={C.aqua} />
              <Readout label="\text{error}_2" value={fmt(Math.abs(truth - second(delta)), 3)} />
            </>
          )}
        </>
      }
    >
      <Plane key={key} x={fn.x} y={fn.y} height={340} grid={1} labels>
        <Path points={xs.map((x): Vec => [x, fn.f(x)])} color={C.blue} width={3} />
        <Path points={xs.map((x): Vec => [x, linear(x - x0)])} color={C.orange} width={2} />
        {quadratic && <Path points={xs.map((x): Vec => [x, second(x - x0)])} color={C.aqua} width={2} dashed />}
        <Segment from={[x1, Math.min(truth, linear(delta))]} to={[x1, Math.max(truth, linear(delta))]} color={C.orange} />
        <Segment from={[x1, fn.y[0]]} to={[x1, fn.y[1]]} color={C.faint} width={1} />
        <Dot at={[x1, linear(delta)]} color={C.orange} />
        {quadratic && <Dot at={[x1, second(delta)]} color={C.aqua} />}
        <Dot at={[x1, truth]} color={C.blue} label="x+Δ" />
        <Label at={[x0, y0]} color={C.ink} dy={-14}>
          x
        </Label>
        <Handle at={[x0, y0]} onChange={([x]) => setX0(x)} color={C.ink} snap={0.05} constrain={([x]) => [x, fn.f(x)]} />
      </Plane>
    </Figure>
  )
}
