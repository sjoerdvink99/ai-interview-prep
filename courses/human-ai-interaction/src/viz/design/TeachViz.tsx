import { useState } from 'react'
import { Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C, Dot, Plane, useFrame } from '@core/viz/Plane'
import { CELLS, COLUMNS, match, predict, ROWS, type Example } from '../../lib/teach'
import { percent } from '../parts'

const START: Example[] = [
  { x: 13, y: 8, leaf: true },
  { x: 3, y: 13, leaf: false },
]

function Prediction({ examples }: { examples: readonly Example[] }) {
  const { sx, sy, px } = useFrame()
  return CELLS.map(({ x, y }) => (
    <rect
      key={`${x} ${y}`}
      x={sx(x - 0.5)}
      y={sy(y + 0.5)}
      width={px + 0.3}
      height={px + 0.3}
      fill={predict(examples, x, y) ? C.aqua : C.faint}
      opacity={0.4}
    />
  ))
}

function Leaf() {
  const { sx, sy, px } = useFrame()
  return <ellipse cx={sx(14)} cy={sy(8)} rx={7 * px} ry={5 * px} fill="none" stroke={C.ink} strokeWidth={2} strokeDasharray="5 5" />
}

export function TeachViz() {
  const [examples, setExamples] = useState(START)
  const [leaf, setLeaf] = useState<'leaf' | 'background'>('leaf')
  return (
    <Figure
      caption="The dashed line is a leaf that you see and the system does not. The system colors each square like the nearest example. This is a small version of the idea in Fails and Olsen (2003)."
      controls={
        <>
          <Segmented options={['leaf', 'background'] as const} value={leaf} onChange={setLeaf} />
          <p className="note">Click in the picture to add an example. The green area is what the system thinks is leaf.</p>
          <Divider />
          <Readout label="examples" value={examples.length} />
          <Readout label="squares right" value={percent(match(examples))} color={C.aqua} />
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="button" onClick={() => setExamples(examples.slice(0, -1))} disabled={!examples.length}>
              Undo
            </button>
            <button className="button" onClick={() => setExamples(START)}>
              Start again
            </button>
          </div>
        </>
      }
    >
      <Plane
        x={[0, COLUMNS]}
        y={[0, ROWS]}
        width={360}
        grid={false}
        axes={false}
        onPointerDown={([x, y]) => setExamples([...examples, { x, y, leaf: leaf === 'leaf' }])}
      >
        <Prediction examples={examples} />
        <Leaf />
        {examples.map((e, i) => (
          <Dot key={i} at={[e.x, e.y]} color={e.leaf ? C.aqua : C.muted} r={5} />
        ))}
      </Plane>
    </Figure>
  )
}
