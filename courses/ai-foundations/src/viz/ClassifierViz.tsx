import { useMemo, useState } from 'react'
import { accuracy, decisionTree, logisticRegression, nearestNeighbors, type Example } from '../lib/learners'
import { fmt, gaussianSampler, range } from '@core/lib/math'
import { Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { Heatmap } from '@core/viz/Heatmap'
import { C, Dot, Plane } from '@core/viz/Plane'

type Method = 'line' | 'tree' | 'neighbors'
type Shape = 'two groups' | 'ring'

function makeData(shape: Shape, seed: number, count: number): Example[] {
  const g = gaussianSampler(seed)
  return range(count).map((i) => {
    const label = (i % 2) as 0 | 1
    if (shape === 'two groups') {
      const center = label ? 1.3 : -1.3
      return { at: [center + 1.15 * g(), center + 1.15 * g()], label }
    }
    const angle = i * 2.4
    const r = (label ? 0.9 : 2.9) + 0.45 * g()
    return { at: [r * Math.cos(angle), r * Math.sin(angle)], label }
  })
}

export function ClassifierViz() {
  const [method, setMethod] = useState<Method>('line')
  const [shape, setShape] = useState<Shape>('two groups')
  const [k, setK] = useState(5)
  const [depth, setDepth] = useState(3)
  const train = useMemo(() => makeData(shape, 7, 50), [shape])
  const fresh = useMemo(() => makeData(shape, 99, 300), [shape])
  const classify = useMemo(() => {
    if (method === 'line') return logisticRegression(train)
    return method === 'tree' ? decisionTree(train, depth) : nearestNeighbors(train, k)
  }, [method, train, k, depth])

  return (
    <Figure
      caption="Fifty training examples of two kinds, blue and gray (invented data). The shading shows what the method would answer at every point, and stronger blue means more sure that the answer is blue. New examples are 300 points it never saw."
      controls={
        <>
          <Segmented options={['two groups', 'ring'] as const} value={shape} onChange={setShape} />
          <Segmented options={['line', 'tree', 'neighbors'] as const} value={method} onChange={setMethod} />
          {method === 'neighbors' && (
            <Slider label="k\ \text{(neighbors that vote)}" value={k} onChange={setK} min={1} max={25} step={2} digits={0} />
          )}
          {method === 'tree' && (
            <Slider label="\text{questions in a row}" value={depth} onChange={setDepth} min={1} max={8} step={1} digits={0} />
          )}
          <Readout label="\text{right on training examples}" value={`${fmt(accuracy(classify, train) * 100, 0)}%`} />
          <Readout label="\text{right on new examples}" value={`${fmt(accuracy(classify, fresh) * 100, 0)}%`} color={C.blue} />
        </>
      }
    >
      <Plane
        x={[-5.2, 5.2]}
        y={[-5.2, 5.2]}
        grid={false}
        axes={false}
        background={<Heatmap value={classify} deps={[classify]} floor={0} strength={0.4} res={90} />}
      >
        {train.map(({ at, label }, i) => (
          <Dot key={i} at={at} color={label ? C.blue : C.muted} r={5} />
        ))}
      </Plane>
    </Figure>
  )
}
