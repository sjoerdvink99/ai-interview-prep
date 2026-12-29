import { useState } from 'react'
import { C } from '@core/viz/Plane'

type Kind = 'said' | 'vague' | 'missing'

const PARTS: { id: string; text: string; kind: Kind; note: string }[] = [
  {
    id: 'power',
    text: 'will grow to 1 gigawatt',
    kind: 'vague',
    note: 'Of what? The text calls it a 1 GW site, so it is probably everything together. It never says so, and it gives no date.',
  },
  {
    id: 'money',
    text: 'more than $10 billion',
    kind: 'vague',
    note: 'A clear number with an unclear meaning. It does not say if the chips are included. Our estimate below says probably not.',
  },
  {
    id: 'build',
    text: 'over 4,000 building jobs at peak',
    kind: 'said',
    note: 'Clear. The word peak matters, because it is the busiest moment and not the average.',
  },
  {
    id: 'jobs',
    text: 'over 300 permanent jobs',
    kind: 'said',
    note: 'Clear, and counted once the whole site is finished. The first version of the text said about 100 for the first phase.',
  },
  {
    id: 'water',
    text: 'no water for most of the year',
    kind: 'vague',
    note: 'It gives no liters. The water company does. It expects about 1.8 million liters a day on average and at most 9.5 million.',
  },
  {
    id: 'plant',
    text: 'the gas plant next door',
    kind: 'missing',
    note: 'Not in the text. In January 2026 the Texas Tribune reported plans for a 366 MW gas plant for this site.',
  },
  {
    id: 'tax',
    text: 'the tax discount',
    kind: 'missing',
    note: 'Not in the text. The city agreed to take off up to 80% of property tax for 15 years, the Texas Tribune reports.',
  },
  { id: 'chips', text: 'how many chips', kind: 'missing', note: 'Not in the text. You can only estimate it from the power.' },
]

const LOOK: Record<Kind, { color: string; name: string }> = {
  said: { color: C.aqua, name: 'said clearly' },
  vague: { color: C.amber, name: 'said, but vague' },
  missing: { color: C.rose, name: 'left out' },
}

export function PressViz() {
  const [picked, setPicked] = useState('power')
  const part = PARTS.find((entry) => entry.id === picked)!
  return (
    <figure className="figure">
      <div style={{ background: 'var(--surface-2)', borderRadius: 8, padding: 18, display: 'grid', gap: 14 }}>
        <strong>El Paso data center, in short</strong>
        {(Object.keys(LOOK) as Kind[]).map((kind) => (
          <div key={kind} style={{ display: 'grid', gap: 6 }}>
            <span className="control-label">{LOOK[kind].name}</span>
            <div className="chip-row">
              {PARTS.filter((entry) => entry.kind === kind).map((entry) => (
                <button
                  key={entry.id}
                  className="chip"
                  aria-pressed={entry.id === picked}
                  onClick={() => setPicked(entry.id)}
                  style={{
                    borderColor: LOOK[kind].color,
                    borderStyle: kind === 'missing' ? 'dashed' : 'solid',
                    background: entry.id === picked ? `color-mix(in srgb, ${LOOK[kind].color} 22%, var(--surface))` : 'var(--surface)',
                    color: 'var(--ink)',
                  }}
                >
                  {entry.text}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p aria-live="polite" style={{ minHeight: 78, margin: '14px 0 0' }}>
        <strong>{part.text}.</strong> {part.note}
      </p>
      <figcaption>Our summary of the announcement, not a quote. Click each part to see what it does and does not tell you.</figcaption>
    </figure>
  )
}
