import { useState } from 'react'
import { JOIN_ORDERS, MEMBERS, shapley, teamValue } from '../../lib/decisions'
import { Divider, Figure, Readout } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Text } from '@core/viz/drawing'

const COLORS = [C.blue, C.orange, C.aqua] as const
const ROW = 38
const x = (value: number) => 8 + value * 3.8

export function SharesViz() {
  const [selected, setSelected] = useState(0)
  const { order, added } = JOIN_ORDERS[selected]
  const story = order
    .map((member, i) => `The ${MEMBERS[member]} joins and the value goes to ${teamValue(order.slice(0, i + 1))}.`)
    .join(' ')
  return (
    <Figure
      caption="All six orders in which three agents can join a team. A block shows how much the team value grows when that agent joins. The team value is invented and always ends at 90."
      controls={
        <>
          <p style={{ margin: 0 }} aria-live="polite">
            {story}
          </p>
          <Readout label="last to join adds" value={added[2]} color={COLORS[order[2]]} />
          <Divider />
          <p className="control-label">Average over all six orders</p>
          {MEMBERS.map((member, i) => (
            <Readout key={member} label={member} value={shapley(i)} color={COLORS[i]} />
          ))}
        </>
      }
    >
      <svg viewBox={`0 0 360 ${6 * ROW + 4}`} role="group" aria-label="Six joining orders">
        {JOIN_ORDERS.map((row, i) => {
          const blocks = row.order.map((member, k) => ({ member, value: row.added[k], start: teamValue(row.order.slice(0, k)) }))
          return (
            <g
              key={row.order.join('')}
              role="button"
              tabIndex={0}
              aria-pressed={i === selected}
              aria-label={row.order.map((member) => MEMBERS[member]).join(', then ')}
              style={{ cursor: 'pointer' }}
              onClick={() => setSelected(i)}
              onKeyDown={(e) => e.key === 'Enter' && setSelected(i)}
            >
              <rect
                x={1}
                y={i * ROW + 2}
                width={356}
                height={ROW - 3}
                rx={8}
                fill="var(--surface)"
                stroke={i === selected ? C.ink : 'none'}
                strokeWidth={2}
              />
              {blocks.map(({ member, value, start }) => (
                <g key={member}>
                  <rect
                    x={x(start) + 1}
                    y={i * ROW + 7}
                    width={Math.max(3, x(start + value) - x(start) - 2)}
                    height={ROW - 13}
                    rx={4}
                    fill={COLORS[member]}
                    opacity={0.4}
                  />
                  {value > 0 && (
                    <Text x={(x(start) + x(start + value)) / 2} y={i * ROW + 24} color={C.ink} bold>
                      {value}
                    </Text>
                  )}
                </g>
              ))}
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
