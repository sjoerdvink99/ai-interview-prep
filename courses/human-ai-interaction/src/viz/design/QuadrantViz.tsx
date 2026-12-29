import { useState } from 'react'
import { Detail } from '@core/viz/Choices'
import { Figure } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Text } from '@core/viz/drawing'

const LEVELS = [
  {
    col: 0,
    row: 1,
    color: C.aqua,
    name: 'Level 1',
    example: 'Finds faces',
    text: 'It learned once and gives a few fixed answers.',
    facts: [
      ['Example', 'A camera that finds faces'],
      ['How to design it', 'Sketch every possible answer, as with ordinary software'],
    ],
  },
  {
    col: 1,
    row: 1,
    color: C.blue,
    name: 'Level 2',
    example: 'Finds a route',
    text: 'It learned once, but it can give very many answers. Nobody can sketch them all.',
    facts: [
      ['Example', 'A map app that plans any route'],
      ['How to design it', 'Try it with real data and collect strange cases'],
    ],
  },
  {
    col: 0,
    row: 0,
    color: C.amber,
    name: 'Level 3',
    example: 'Learns your taste',
    text: 'The answers are simple, but the system keeps learning. It behaves differently next month.',
    facts: [
      ['Example', 'A spam filter that learns from your clicks'],
      ['How to design it', 'Plan for the first day and for the hundredth day'],
    ],
  },
  {
    col: 1,
    row: 0,
    color: C.rose,
    name: 'Level 4',
    example: 'Learns and writes',
    text: 'It keeps learning and gives open answers. No prototype shows you what users will meet.',
    facts: [
      ['Example', 'A feed or an assistant that adapts to you'],
      ['How to design it', 'Release in small steps, watch, and let people correct it'],
    ],
  },
] as const

export function QuadrantViz() {
  const [selected, setSelected] = useState(0)
  const level = LEVELS[selected]
  return (
    <Figure
      caption="The four levels of Yang et al. (2020). The examples and design advice are a short version in our own words."
      controls={<Detail title={level.name} text={level.text} facts={level.facts} />}
    >
      <svg viewBox="0 0 340 290" role="group" aria-label="Four levels of AI systems">
        {LEVELS.map(({ col, row, color, name, example }, i) => {
          const [x, y] = [34 + col * 152, 10 + row * 122]
          const here = i === selected
          return (
            <g
              key={name}
              role="button"
              tabIndex={0}
              aria-pressed={here}
              aria-label={`${name}, ${example}`}
              style={{ cursor: 'pointer' }}
              onClick={() => setSelected(i)}
              onKeyDown={(e) => e.key === 'Enter' && setSelected(i)}
            >
              <rect
                x={x}
                y={y}
                width={144}
                height={114}
                rx={12}
                fill={color}
                fillOpacity={here ? 0.35 : 0.12}
                stroke={color}
                strokeWidth={here ? 3 : 1}
              />
              <Text x={x + 72} y={y + 54} color={C.ink} bold>
                {name}
              </Text>
              <Text x={x + 72} y={y + 74} color={C.ink}>
                {example}
              </Text>
            </g>
          )
        })}
        <Text x={106} y={266}>
          few answers
        </Text>
        <Text x={258} y={266}>
          many answers
        </Text>
        <Text x={182} y={284} color={C.ink} bold>
          output
        </Text>
        <g transform="rotate(-90 20 126)">
          <Text x={82} y={130}>
            keeps learning
          </Text>
          <Text x={-40} y={130}>
            learned once
          </Text>
        </g>
      </svg>
    </Figure>
  )
}
