import { useState } from 'react'
import { allowed, type Mask } from '../lib/transformer'
import { Figure, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type Family = 'decoder' | 'encoder' | 'encoder-decoder'

interface Grid {
  title: string
  rows: string[]
  columns: string[]
  mask: Mask
}

const ENGLISH = ['The', 'cat', 'sleeps']
const FRENCH = ['Le', 'chat', 'dort']
const SENTENCE = ['The', 'cat', '?', 'on', 'the', 'mat']

const FAMILIES: Record<Family, { text: string; task: string; grids: Grid[] }> = {
  decoder: {
    text: 'Each token sees itself and what came before. The model can write text one token at a time.',
    task: 'Chat, code and most large models. GPT and Llama are of this kind.',
    grids: [{ title: 'attention inside the text', rows: SENTENCE, columns: SENTENCE, mask: 'causal' }],
  },
  encoder: {
    text: 'Each token sees the whole text, also what comes later. The model understands a text but does not write one.',
    task: 'Search, classification and filling gaps. BERT is the best-known example.',
    grids: [{ title: 'attention inside the text', rows: SENTENCE, columns: SENTENCE, mask: 'full' }],
  },
  'encoder-decoder': {
    text: 'An encoder reads the input in full. A decoder writes the output and looks back at the input through cross-attention.',
    task: 'Translation and speech recognition. The original transformer, T5 and Whisper work this way.',
    grids: [
      { title: 'encoder reads the input', rows: ENGLISH, columns: ENGLISH, mask: 'full' },
      { title: 'decoder reads its output', rows: FRENCH, columns: FRENCH, mask: 'causal' },
      { title: 'output reads input', rows: FRENCH, columns: ENGLISH, mask: 'full' },
    ],
  },
}

const CELL = 34

function MaskGrid({ title, rows, columns, mask }: Grid) {
  return (
    <svg viewBox={`0 0 ${60 + columns.length * CELL} ${50 + rows.length * CELL}`} style={{ maxWidth: 60 + columns.length * CELL + 40 }}>
      <text x={0} y={12} className="viz-text" style={{ fontSize: 11 }}>
        {title}
      </text>
      {columns.map((word, j) => (
        <text key={j} x={56 + j * CELL + CELL / 2} y={36} textAnchor="middle" fontSize={11} fill={C.muted}>
          {word}
        </text>
      ))}
      {rows.map((row, i) => (
        <g key={i}>
          <text x={48} y={44 + i * CELL + CELL / 2 + 4} textAnchor="end" fontSize={11} fill={C.ink}>
            {row}
          </text>
          {columns.map((_, j) => (
            <rect
              key={j}
              x={56 + j * CELL}
              y={44 + i * CELL}
              width={CELL - 3}
              height={CELL - 3}
              rx={5}
              fill={allowed(mask, i, j) ? C.blue : 'var(--surface-2)'}
              fillOpacity={allowed(mask, i, j) ? 0.7 : 1}
            />
          ))}
        </g>
      ))}
    </svg>
  )
}

export function FamiliesViz() {
  const [family, setFamily] = useState<Family>('decoder')
  const { text, task, grids } = FAMILIES[family]
  return (
    <Figure
      caption="Rows are the tokens that read, columns are the tokens they may read. Blue means allowed. The three families differ only in where the blue cells are."
      controls={
        <>
          <Segmented options={['decoder', 'encoder', 'encoder-decoder'] as const} value={family} onChange={setFamily} />
          <div>{text}</div>
          <div className="muted">{task}</div>
        </>
      }
    >
      <div className={grids.length > 1 ? 'mask-grids' : 'mask-grid'}>
        {grids.map((grid) => (
          <MaskGrid key={grid.title} {...grid} />
        ))}
      </div>
    </Figure>
  )
}
