import { useState } from 'react'
import { fmt, linspace, sigmoid, type Vec } from '@core/lib/math'
import { Figure, Formula, Readout, Segmented, Toggle } from '@core/viz/Figure'
import { C, Handle, Path, Plane } from '@core/viz/Plane'

interface Activation {
  tex: string
  f: (x: number) => number
  slope: (x: number) => number
}

const density = (x: number) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI)

function below(x: number) {
  const t = 1 / (1 + 0.2316419 * Math.abs(x))
  const tail = density(x) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))))
  return x >= 0 ? 1 - tail : tail
}

const ACTIVATIONS = {
  sigmoid: { tex: '\\sigma(x) = \\frac{1}{1+e^{-x}}', f: sigmoid, slope: (x) => sigmoid(x) * (1 - sigmoid(x)) },
  tanh: { tex: '\\tanh x', f: Math.tanh, slope: (x) => 1 - Math.tanh(x) ** 2 },
  relu: { tex: '\\max(0, x)', f: (x) => Math.max(0, x), slope: (x) => (x > 0 ? 1 : 0) },
  gelu: { tex: 'x\\,\\Phi(x)', f: (x) => x * below(x), slope: (x) => below(x) + x * density(x) },
} satisfies Record<string, Activation>

type Name = keyof typeof ACTIVATIONS

const X: [number, number] = [-6, 6]
const Y: [number, number] = [-1.6, 4]
const XS = linspace(X[0], X[1], 300)

export function ActivationViz() {
  const [name, setName] = useState<Name>('sigmoid')
  const [x, setX] = useState(0.5)
  const [showSlope, setShowSlope] = useState(false)
  const { tex, f, slope } = ACTIVATIONS[name]
  const [y, rise] = [f(x), slope(x)]
  const curve = (g: (x: number) => number) => XS.map((v): Vec => [v, Math.min(g(v), Y[1] + 1)])

  return (
    <Figure
      caption="The blue curve is the activation function. Drag the point along it. The orange line touches the curve at that point, and its steepness is the slope."
      controls={
        <>
          <Segmented options={['sigmoid', 'tanh', 'relu', 'gelu'] as const} value={name} onChange={setName} />
          <Formula>{tex}</Formula>
          <Readout label="x\ \text{(input)}" value={fmt(x)} />
          <Readout label="\text{output}" value={fmt(y)} color={C.blue} />
          <Readout label="\text{slope}" value={fmt(rise)} color={C.orange} />
          <Toggle label="Show the slope everywhere" checked={showSlope} onChange={setShowSlope} />
        </>
      }
    >
      <Plane x={X} y={Y} height={300} labels>
        {showSlope && <Path points={curve(slope)} color={C.orange} width={2} dashed />}
        <Path points={curve(f)} color={C.blue} width={3} />
        <Path points={[-1.5, 1.5].map((d): Vec => [x + d, y + d * rise])} color={C.orange} />
        <Handle at={[x, Math.min(y, Y[1])]} onChange={([v]) => setX(v)} color={C.blue} />
      </Plane>
    </Figure>
  )
}
