import { useState } from 'react'
import { ControlLabel, Figure } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const RINGS = [
  {
    name: 'Artificial intelligence',
    means: 'Any program that does something we would call smart. People may have written every rule by hand.',
  },
  { name: 'Machine learning', means: 'Programs that find their own rules by looking at examples.' },
  { name: 'Deep learning', means: 'Machine learning with neural networks of many layers.' },
  { name: 'Transformers', means: 'Neural networks built around attention, the design behind most of today’s large models.' },
  { name: 'Language models', means: 'Networks trained to predict the next piece of text. Nearly all large ones are transformers.' },
]

const EXAMPLES = [
  { name: 'Route planner', ring: 0, why: 'It searches a map with a rule written by people. It learns nothing.' },
  { name: 'Deep Blue, chess, 1997', ring: 0, why: 'It searched millions of positions per second and scored them with hand-built rules.' },
  {
    name: 'Simple spam filter',
    ring: 1,
    why: 'It counts which words appear in spam and learns a weight for each. No deep network is needed.',
  },
  { name: 'Face unlock', ring: 2, why: 'A deep network, for example a convolutional one, compares your face with the stored one.' },
  {
    name: 'Image recognition with patches',
    ring: 3,
    why: 'A vision transformer cuts the image into patches and uses attention. It does not write text.',
  },
  { name: 'A chat assistant', ring: 4, why: 'A transformer that predicts the next token, trained further to be helpful.' },
]

const [W, H, BASE] = [460, 330, 318]
const radius = (ring: number) => 152 - ring * 26

export function NestedFieldsViz() {
  const [chosen, setChosen] = useState(5)
  const example = EXAMPLES[chosen]
  return (
    <Figure
      caption="Each ring lies inside the one around it, so every language model is also deep learning, machine learning and AI. The reverse is not true. Click an example to see the smallest ring it belongs to."
      controls={
        <>
          <ControlLabel>Pick an example</ControlLabel>
          <div className="chip-row">
            {EXAMPLES.map(({ name }, i) => (
              <button key={name} className="chip" aria-pressed={i === chosen} onClick={() => setChosen(i)}>
                {name}
              </button>
            ))}
          </div>
          <div>
            <strong>{RINGS[example.ring].name}.</strong> {RINGS[example.ring].means}
          </div>
          <div className="muted">{example.why}</div>
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        {RINGS.map(({ name }, ring) => {
          const active = ring === example.ring
          return (
            <g key={name}>
              <circle
                cx={W / 2}
                cy={BASE - radius(ring)}
                r={radius(ring)}
                fill={`color-mix(in srgb, var(--c1) ${active ? 38 : 5 + ring * 3}%, var(--surface))`}
                stroke={active ? C.blue : C.faint}
                strokeWidth={active ? 2.5 : 1.5}
              />
              <text
                x={W / 2}
                y={ring === 4 ? BASE - radius(ring) + 4 : BASE - 2 * radius(ring) + 34}
                textAnchor="middle"
                fontSize={ring === 4 ? 10 : 12.5}
                fontWeight={active ? 700 : 500}
                fill={C.ink}
              >
                {name}
              </text>
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
