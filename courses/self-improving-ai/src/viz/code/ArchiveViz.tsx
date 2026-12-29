import { useState } from 'react'
import { Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { explore, VARIANTS, type Strategy } from '../../lib/code'

export function ArchiveViz() {
  const [strategy, setStrategy] = useState<Strategy>('best')
  const [rounds, setRounds] = useState(2)
  const { seen, best } = explore(strategy, rounds)
  return (
    <Figure
      caption="An invented family tree of agents with their test scores. In each round, one agent becomes a parent and gets its children. Agents that nobody has made yet are not shown."
      controls={
        <>
          <Segmented
            options={[
              { value: 'best', label: 'Best only' },
              { value: 'archive', label: 'Keep all' },
            ]}
            value={strategy}
            onChange={setStrategy}
          />
          <Slider label="rounds" value={rounds} onChange={setRounds} min={0} max={12} step={1} digits={0} />
          <Readout label="agents made" value={seen.length} />
          <Readout label="best score" value={best.score} color={C.aqua} />
        </>
      }
    >
      <svg viewBox="0 0 360 282" role="img" aria-label={`${seen.length} agents, best score ${best.score}`}>
        {seen.map(({ id, parent, x, y }) => {
          const from = VARIANTS.find((variant) => variant.id === parent)
          return from && <line key={id} x1={from.x} y1={from.y} x2={x} y2={y} stroke={C.faint} strokeWidth={2} />
        })}
        {seen.map(({ id, score, x, y }) => (
          <g key={id}>
            <circle
              cx={x}
              cy={y}
              r={17}
              fill={id === best.id ? C.aqua : 'var(--surface)'}
              stroke={id === best.id ? C.aqua : C.violet}
              strokeWidth={2}
            />
            <text
              className="viz-text"
              x={x}
              y={y + 4}
              textAnchor="middle"
              fill={id === best.id ? 'var(--surface)' : C.ink}
              fontWeight={650}
            >
              {score}
            </text>
          </g>
        ))}
      </svg>
    </Figure>
  )
}
