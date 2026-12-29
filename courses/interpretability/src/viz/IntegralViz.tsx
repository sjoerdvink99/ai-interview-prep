import { useState } from 'react'
import { fmt, linspace, range, type Vec } from '@core/lib/math'
import { Figure, Formula, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C, Path, Plane, useFrame } from '@core/viz/Plane'

const FNS = {
  bump: {
    tex: '(1 + \\sin x)',
    f: (x: number) => 1 + Math.sin(x),
    F: (x: number) => x - Math.cos(x),
    x: [-0.5, 5] as [number, number],
    y: [-0.5, 2.5] as [number, number],
    a: 0,
    b: 4,
  },
  square: {
    tex: 'x^2',
    f: (x: number) => x * x,
    F: (x: number) => x ** 3 / 3,
    x: [-0.3, 2.3] as [number, number],
    y: [-0.5, 4.5] as [number, number],
    a: 0,
    b: 2,
  },
  sigmoid: {
    tex: '\\sigma(x)',
    f: (x: number) => 1 / (1 + Math.exp(-x)),
    F: (x: number) => Math.log(1 + Math.exp(x)),
    x: [-4.5, 4.5] as [number, number],
    y: [-0.3, 1.3] as [number, number],
    a: -4,
    b: 4,
  },
}

type Key = keyof typeof FNS
type Rule = 'left' | 'mid' | 'right'

const OFFSET: Record<Rule, number> = { left: 0, mid: 0.5, right: 1 }

function Bar({ x, w, h }: { x: number; w: number; h: number }) {
  const { sx, sy } = useFrame()
  return (
    <rect
      x={sx(x)}
      y={Math.min(sy(0), sy(h))}
      width={Math.max(0.5, sx(x + w) - sx(x) - 1)}
      height={Math.abs(sy(h) - sy(0))}
      fill="color-mix(in srgb, var(--c1) 22%, transparent)"
      stroke="var(--c1)"
      strokeWidth={1}
    />
  )
}

export function IntegralViz() {
  const [key, setKey] = useState<Key>('bump')
  const [n, setN] = useState(8)
  const [rule, setRule] = useState<Rule>('left')
  const { tex, f, F, a, b, x, y } = FNS[key]
  const dx = (b - a) / n
  const bars = range(n).map((i) => ({ x: a + i * dx, h: f(a + (i + OFFSET[rule]) * dx) }))
  const approx = bars.reduce((s, bar) => s + bar.h * dx, 0)
  const exact = F(b) - F(a)
  const xs = linspace(x[0], x[1], 240)

  return (
    <Figure
      caption="The rectangles' total area approximates the area under the orange curve. Each rectangle's height is f at its left edge, middle or right edge. Increase n and the gap closes."
      controls={
        <>
          <Segmented options={Object.keys(FNS) as Key[]} value={key} onChange={setKey} />
          <Segmented
            options={[
              { value: 'left', label: 'left edge' },
              { value: 'mid', label: 'middle' },
              { value: 'right', label: 'right edge' },
            ]}
            value={rule}
            onChange={setRule}
          />
          <Slider label="n\ \text{(rectangles)}" value={n} onChange={setN} min={1} max={60} step={1} digits={0} />
          <Formula>{`\\int_{${a}}^{${b}} ${tex}\\,dx`}</Formula>
          <Readout label="\Delta x = (b-a)/n" value={fmt(dx, 3)} />
          <Readout label="\text{rectangles: } \sum_i f(x_i)\,\Delta x" value={fmt(approx, 4)} color={C.blue} />
          <Readout label="\text{exact: } F(b) - F(a)" value={fmt(exact, 4)} color={C.orange} />
          <Readout label="\text{error}" value={fmt(Math.abs(approx - exact), 4)} />
        </>
      }
    >
      <Plane key={key} x={x} y={y} height={300} grid={1} labels>
        {bars.map((bar, i) => (
          <Bar key={i} x={bar.x} w={dx} h={bar.h} />
        ))}
        <Path points={xs.map((t): Vec => [t, f(t)])} color={C.orange} width={2.5} />
      </Plane>
    </Figure>
  )
}
