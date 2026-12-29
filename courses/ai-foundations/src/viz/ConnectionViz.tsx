import { useState } from 'react'
import { range } from '@core/lib/math'
import { GRAPH_EDGES, reach, type Pattern } from '../lib/transformer'
import { Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const SIZE = 8
const [W, CELL, GRID_LEFT, GRID_TOP] = [460, 22, 145, 232]

const PATTERNS: Record<Pattern, { label: string; text: string }> = {
  mlp: { label: 'MLP', text: 'Every output reads every input, each with its own fixed weight. Nothing is shared.' },
  convolution: { label: 'Convolution', text: 'Each output reads its direct neighbors, with the same weights at every position.' },
  recurrent: { label: 'Recurrent', text: 'Each output reads a summary of everything before it, passed along one step at a time.' },
  graph: { label: 'Graph', text: 'Each output reads the nodes it is linked to, as in a molecule or a social network.' },
  attention: { label: 'Attention', text: 'Every output may read every input. How much it reads is computed from the content.' },
}

const spot = (i: number) => 40 + i * ((W - 80) / (SIZE - 1))

export function ConnectionViz() {
  const [pattern, setPattern] = useState<Pattern>('convolution')
  const [layers, setLayers] = useState(1)
  const [output, setOutput] = useState(3)
  const seen = reach(pattern, SIZE, layers)
  const row = seen[output]

  return (
    <Figure
      caption="Bottom row: eight inputs. Top row: eight outputs. Click an output to see which inputs can affect it. The grid shows the same for all outputs at once, with outputs as rows and inputs as columns."
      controls={
        <>
          <Segmented
            options={(Object.keys(PATTERNS) as Pattern[]).map((value) => ({ value, label: PATTERNS[value].label }))}
            value={pattern}
            onChange={setPattern}
          />
          <Slider label="\text{layers}" value={layers} onChange={setLayers} min={1} max={4} step={1} digits={0} />
          <Readout label="\text{inputs that can reach it}" value={`${row.filter(Boolean).length} of ${SIZE}`} color={C.blue} />
          <div className="muted">{PATTERNS[pattern].text}</div>
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${GRID_TOP + CELL * SIZE + 6}`}>
        {pattern === 'graph' &&
          GRAPH_EDGES.map(([a, b]) => (
            <path
              key={`${a}-${b}`}
              d={`M${spot(a)},165 Q${(spot(a) + spot(b)) / 2},${165 + 16 + 14 * Math.abs(a - b)} ${spot(b)},165`}
              fill="none"
              stroke={C.violet}
              strokeWidth={1.5}
            />
          ))}
        {row.map(
          (on, i) =>
            on && <line key={i} x1={spot(i)} y1={150} x2={spot(output)} y2={40} stroke={C.blue} strokeWidth={2.5} strokeOpacity={0.6} />,
        )}
        {range(SIZE).map((i) => (
          <g key={i}>
            <circle cx={spot(i)} cy={150} r={15} fill={row[i] ? C.blue : 'var(--surface-2)'} stroke={C.faint} />
            <text x={spot(i)} y={154} textAnchor="middle" fontSize={12} fill={row[i] ? '#fff' : C.muted}>
              {i + 1}
            </text>
            <g className="clickable" onClick={() => setOutput(i)}>
              <circle cx={spot(i)} cy={40} r={16} fill={i === output ? C.orange : 'var(--surface-2)'} stroke={C.faint} />
              <text x={spot(i)} y={44} textAnchor="middle" fontSize={12} fill={i === output ? '#fff' : C.ink}>
                {i + 1}
              </text>
            </g>
          </g>
        ))}
        <text x={W / 2} y={12} textAnchor="middle" className="viz-text">
          outputs (click one)
        </text>
        <text x={spot(0) - 15} y={128} className="viz-text">
          inputs
        </text>
        {seen.map((cells, i) =>
          cells.map((on, j) => (
            <rect
              key={`${i}-${j}`}
              x={GRID_LEFT + j * CELL}
              y={GRID_TOP + i * CELL}
              width={CELL - 2}
              height={CELL - 2}
              rx={3}
              fill={on ? (i === output ? C.orange : C.blue) : 'var(--surface-2)'}
              fillOpacity={on && i !== output ? 0.55 : 1}
              className="clickable"
              onClick={() => setOutput(i)}
            />
          )),
        )}
      </svg>
    </Figure>
  )
}
