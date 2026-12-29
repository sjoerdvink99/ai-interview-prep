import { useState } from 'react'
import { fmt } from '@core/lib/math'
import { countParameters, GPT2_SMALL } from '../lib/transformer'
import { Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const COUNTS = countParameters(GPT2_SMALL)

type PartId = 'tokens' | 'embedding' | 'norm' | 'attention' | 'mlp' | 'unembedding' | 'softmax'

interface Part {
  title: string
  text: string
  color: string
  shape: (n: number) => string
  parameters: number
}

const PARTS: Record<PartId, Part> = {
  tokens: {
    title: 'Token ids',
    text: 'The text, cut into pieces and replaced by numbers.',
    color: C.muted,
    shape: (n) => `${n} ids`,
    parameters: 0,
  },
  embedding: {
    title: 'Embedding + position',
    text: 'Look up one vector per token and mark where it stands.',
    color: C.violet,
    shape: (n) => `${n} × 768`,
    parameters: COUNTS.embedding + COUNTS.position,
  },
  norm: {
    title: 'Layer norm',
    text: 'Bring the numbers to a steady size before a block reads them.',
    color: C.muted,
    shape: (n) => `${n} × 768`,
    parameters: COUNTS.norm,
  },
  attention: {
    title: 'Attention',
    text: 'The only place where tokens exchange information. 12 heads in every layer.',
    color: C.aqua,
    shape: (n) => `${n} × 768`,
    parameters: COUNTS.attention,
  },
  mlp: {
    title: 'MLP',
    text: 'Works on each token alone. Widens the vector to 3072 numbers, bends it, and narrows it again.',
    color: C.orange,
    shape: (n) => `${n} × 768`,
    parameters: COUNTS.mlp,
  },
  unembedding: {
    title: 'Unembedding',
    text: 'One score for every token in the vocabulary, after one last layer norm that is not drawn. GPT-2 reuses the embedding table here.',
    color: C.violet,
    shape: (n) => `${n} × 50,257`,
    parameters: 0,
  },
  softmax: {
    title: 'Softmax',
    text: 'Turn the scores into probabilities for the next token.',
    color: C.blue,
    shape: (n) => `${n} × 50,257`,
    parameters: 0,
  },
}

const SPINE = 95
const BOXES: { id: PartId; x: number; y: number; w: number }[] = [
  { id: 'softmax', x: SPINE - 75, y: 14, w: 150 },
  { id: 'unembedding', x: SPINE - 75, y: 58, w: 150 },
  { id: 'mlp', x: 300, y: 136, w: 110 },
  { id: 'norm', x: 168, y: 136, w: 100 },
  { id: 'attention', x: 300, y: 222, w: 110 },
  { id: 'norm', x: 168, y: 222, w: 100 },
  { id: 'embedding', x: SPINE - 75, y: 318, w: 150 },
  { id: 'tokens', x: SPINE - 75, y: 362, w: 150 },
]

function Branch({ y }: { y: number }) {
  return (
    <g fill="none" stroke={C.muted} strokeWidth={1.5}>
      <path d={`M${SPINE},${y + 48} H150 V${y + 15} H168 M268,${y + 15} H300 M355,${y} V${y - 14} H${SPINE + 12}`} />
      <circle cx={SPINE} cy={y - 14} r={11} fill="var(--surface)" stroke={C.ink} />
      <path d={`M${SPINE - 5},${y - 14} h10 M${SPINE},${y - 19} v10`} stroke={C.ink} />
      <path d={`M${SPINE + 12},${y - 14} l7,-4 v8 Z`} fill={C.muted} stroke="none" />
    </g>
  )
}

export function TransformerViz() {
  const [selected, setSelected] = useState<PartId>('attention')
  const [n, setN] = useState(5)
  const part = PARTS[selected]

  return (
    <Figure
      caption="GPT-2 small, read from bottom to top. The thick line is the residual stream. A plus sign is where a block adds its result. The dashed frame repeats 12 times. Click any part."
      controls={
        <>
          <Slider label="n\ \text{(tokens in the text)}" value={n} onChange={setN} min={1} max={1024} step={1} digits={0} />
          <strong style={{ color: part.color }}>{part.title}</strong>
          <div>{part.text}</div>
          <Readout label="\text{output shape}" value={part.shape(n)} />
          <Readout label="\text{parameters, all layers}" value={part.parameters.toLocaleString('en-US')} />
          <Readout label="\text{share of the model}" value={`${fmt((part.parameters / COUNTS.total) * 100, 1)}%`} color={part.color} />
          <Readout label="\text{whole model}" value={COUNTS.total.toLocaleString('en-US')} />
        </>
      }
    >
      <svg viewBox="0 0 440 400">
        <rect x={38} y={108} width={390} height={184} rx={12} fill="none" stroke={C.faint} strokeWidth={1.5} strokeDasharray="6 5" />
        <text x={418} y={284} textAnchor="end" className="viz-text">
          one layer, repeated 12 times
        </text>
        <line x1={SPINE} x2={SPINE} y1={362} y2={30} stroke={C.ink} strokeWidth={4} />
        <Branch y={136} />
        <Branch y={222} />
        {BOXES.map(({ id, x, y, w }, i) => (
          <g key={i} className="clickable" onClick={() => setSelected(id)}>
            <rect
              x={x}
              y={y}
              width={w}
              height={30}
              rx={8}
              fill={`color-mix(in srgb, ${PARTS[id].color} ${id === selected ? 45 : 14}%, var(--surface))`}
              stroke={PARTS[id].color}
              strokeWidth={id === selected ? 2.5 : 1.2}
            />
            <text x={x + w / 2} y={y + 19} textAnchor="middle" fontSize={12} fontWeight={600} fill={C.ink}>
              {PARTS[id].title}
            </text>
          </g>
        ))}
      </svg>
    </Figure>
  )
}
