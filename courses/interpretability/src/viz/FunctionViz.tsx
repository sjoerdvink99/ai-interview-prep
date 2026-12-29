import { useState } from 'react'
import { fmt, linspace, type Vec } from '@core/lib/math'
import { Figure, Formula, Readout, Segmented, Toggle } from '@core/viz/Figure'
import { FUNCTIONS, type FnKey } from './functions'
import { C, Dot, Handle, Label, Path, Plane, Segment } from '@core/viz/Plane'

interface FunctionVizProps {
  fns: FnKey[]
  tangent?: boolean
  derivative?: boolean
  start?: number
  caption?: string
}

export function FunctionViz({ fns, tangent = true, derivative = false, start = 1, caption }: FunctionVizProps) {
  const [key, setKey] = useState<FnKey>(fns[0])
  const [x0, setX0] = useState(start)
  const [showDerivative, setShowDerivative] = useState(derivative)
  const fn = FUNCTIONS[key]
  const lo = key === 'log' ? 0.02 : fn.x[0]
  const xs = linspace(lo, fn.x[1], 240)
  const clip = (y: number) => Math.max(fn.y[0] - 1, Math.min(fn.y[1] + 1, y))
  const curve = (g: (x: number) => number): Vec[] => xs.map((x) => [x, clip(g(x))])
  const x = Math.max(lo, Math.min(fn.x[1], x0))
  const [y, slope] = [fn.f(x), fn.df(x)]
  const span = (fn.x[1] - fn.x[0]) / 5
  const tangentLine: Vec[] = [-1, 1].map((s) => [x + s * span, y + s * span * slope])
  const grid = fn.x[1] - fn.x[0] > 8 ? 2 : 1

  return (
    <Figure
      caption={
        caption ??
        (tangent
          ? 'Drag the point along the curve. The orange line is the tangent; the little triangle shows its slope: go 1 to the right (gray) and the line rises by f′(x) (orange).'
          : 'Drag the point along the curve.')
      }
      controls={
        <>
          {fns.length > 1 && <Segmented options={fns} value={key} onChange={setKey} />}
          <Formula>{`f(x) = ${fn.tex}`}</Formula>
          <Readout label="x" value={fmt(x)} />
          <Readout label="f(x)" value={fmt(y)} color={C.blue} />
          {tangent && <Readout label="f'(x)\ \text{(slope)}" value={fmt(slope)} color={C.orange} />}
          {tangent && <Toggle label="Show derivative curve" checked={showDerivative} onChange={setShowDerivative} />}
          {showDerivative && <Formula>{`f'(x) = ${fn.dtex}`}</Formula>}
        </>
      }
    >
      <Plane
        key={key}
        x={fn.x}
        y={fn.y}
        height={Math.max(260, Math.min(380, (440 * (fn.y[1] - fn.y[0])) / (fn.x[1] - fn.x[0])))}
        grid={grid}
        labels
      >
        {showDerivative && <Path points={curve(fn.df)} color={C.orange} width={2} dashed />}
        <Path points={curve(fn.f)} color={C.blue} width={3} />
        {tangent && (
          <>
            <Path points={tangentLine} color={C.orange} width={2} />
            <Segment from={[x, y]} to={[x + 1, y]} color={C.muted} width={1.5} dashed={false} />
            <Segment from={[x + 1, y]} to={[x + 1, y + slope]} color={C.orange} width={1.5} dashed={false} />
            <Label at={[x + 0.5, y]} color={C.muted} dy={slope > 0 ? 18 : -8}>
              1
            </Label>
            <Label at={[x + 1, y + slope / 2]} color={C.orange} anchor="start" dy={5}>{` ${fmt(slope, 1)}`}</Label>
          </>
        )}
        <Dot at={[x, 0]} color={C.muted} r={3} />
        <Handle at={[x, y]} onChange={([nx]) => setX0(nx)} color={C.blue} snap={0.05} constrain={([nx]) => [nx, fn.f(Math.max(lo, nx))]} />
      </Plane>
    </Figure>
  )
}
