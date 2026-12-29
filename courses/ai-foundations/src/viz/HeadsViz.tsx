import { useState } from 'react'
import { fmt, softmax } from '@core/lib/math'
import { Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const TOKENS = ['Anna', 'gave', 'Ben', 'a', 'book', 'and', 'Ben', 'thanked', 'her']
const PEOPLE = [0, 2, 6]
const ACTIONS = [1, 7]

type Head = 'previous word' | 'who' | 'same word'

const HEADS: Record<Head, { color: string; text: string; score: (query: number, key: number) => number }> = {
  'previous word': {
    color: C.blue,
    text: 'Always looks one word back. Useful for word pairs and for copying patterns.',
    score: (query, key) => (key === query - 1 ? 4 : 0),
  },
  who: {
    color: C.orange,
    text: 'Verbs and pronouns look for people. “her” finds Anna.',
    score: (query, key) => {
      if (query === 8) return key === 0 ? 4.5 : PEOPLE.includes(key) ? 1.5 : 0
      if (ACTIONS.includes(query)) return key === query - 1 ? 4 : PEOPLE.includes(key) ? 1.5 : 0
      return key === query ? 2 : 0
    },
  },
  'same word': {
    color: C.aqua,
    text: 'Looks for earlier copies of the same word. The second “Ben” finds the first.',
    score: (query, key) => (key !== query && TOKENS[key] === TOKENS[query] ? 4.5 : key === query ? 1.5 : 0),
  },
}

const [W, BASE] = [480, 150]
const SLOT = W / TOKENS.length

export function HeadsViz() {
  const [name, setName] = useState<Head>('previous word')
  const [query, setQuery] = useState(8)
  const head = HEADS[name]
  const weights = softmax(TOKENS.map((_, key) => (key <= query ? head.score(query, key) : -Infinity)))
  const top = weights.indexOf(Math.max(...weights))
  const center = (i: number) => SLOT * (i + 0.5)

  return (
    <Figure
      caption="Three heads reading the same sentence. The scores are set by hand to show patterns that researchers have found in real models. Click a word to make it the query, then switch heads. A thicker arc is more attention."
      controls={
        <>
          <Segmented options={['previous word', 'who', 'same word'] as const} value={name} onChange={setName} />
          <div className="muted">{head.text}</div>
          <Readout label={`\\text{“${TOKENS[query]}” looks most at}`} value={TOKENS[top]} color={head.color} />
          <Readout label="\text{share of attention}" value={fmt(weights[top])} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} 200`}>
        {weights.map(
          (weight, key) =>
            weight > 0.01 &&
            key !== query && (
              <path
                key={key}
                d={`M${center(query)},${BASE} Q${(center(query) + center(key)) / 2},${BASE - 40 - Math.abs(center(query) - center(key)) * 0.55} ${center(key)},${BASE}`}
                fill="none"
                stroke={head.color}
                strokeWidth={1 + weight * 10}
                strokeOpacity={0.25 + weight * 0.75}
                strokeLinecap="round"
              />
            ),
        )}
        {TOKENS.map((token, i) => (
          <g key={i} className="clickable" onClick={() => setQuery(i)} opacity={i > query ? 0.35 : 1}>
            <rect
              x={SLOT * i + 2}
              y={BASE + 5}
              width={SLOT - 4}
              height={28}
              rx={6}
              fill={i === query ? head.color : `color-mix(in srgb, ${head.color} ${Math.round(weights[i] * 50)}%, var(--surface-2))`}
            />
            <text x={center(i)} y={BASE + 23} textAnchor="middle" fontSize={12} fill={i === query ? '#fff' : C.ink}>
              {token}
            </text>
          </g>
        ))}
      </svg>
    </Figure>
  )
}
