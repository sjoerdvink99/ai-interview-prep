import { useState } from 'react'
import { Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const LONG =
  'We looked at many different hotels in the area, and after a long discussion with everyone in the team we decided to stay near the station.'
const SHORT = 'We chose a hotel near the station.'
const TEXT = ['The trip starts on Monday.', LONG, 'Please send your train times.']

const SHAPES = {
  chat: {
    label: 'Chat',
    typed: 'Make the second paragraph, the one about the hotels, shorter. Keep the reason. Do not change the rest.',
    see: 'A new copy of the whole text. You must compare it with the old one.',
  },
  point: { label: 'Point', typed: 'shorter', see: 'Only the paragraph you clicked has changed.' },
  steps: { label: 'Steps', typed: '', see: 'Three small steps with a result after each one. You can fix the step that went wrong.' },
  versions: { label: 'Versions', typed: 'shorter', see: 'Three short versions next to each other. You pick one.' },
} as const

type Shape = keyof typeof SHAPES
const words = (text: string) => text.split(/\s+/).filter(Boolean).length

function Paper({ lines, changed }: { lines: readonly string[]; changed?: number }) {
  return (
    <div className="code-box" style={{ fontFamily: 'inherit', fontSize: 14 }}>
      {lines.map((line, i) => (
        <p
          key={line}
          style={{ margin: '0 0 8px', padding: '2px 6px', borderRadius: 6, outline: i === changed ? `2px solid ${C.aqua}` : undefined }}
        >
          {line}
        </p>
      ))}
    </div>
  )
}

export function ShapesViz() {
  const [shape, setShape] = useState<Shape>('chat')
  const { typed, see } = SHAPES[shape]
  const edited = [TEXT[0], SHORT, TEXT[2]]
  return (
    <Figure
      caption="One invented task in four interfaces. The task is to make the middle paragraph shorter."
      controls={
        <>
          <Segmented
            options={(Object.keys(SHAPES) as Shape[]).map((value) => ({ value, label: SHAPES[value].label }))}
            value={shape}
            onChange={setShape}
          />
          <p className="note">
            <strong>What you see.</strong> {see}
          </p>
          <Divider />
          <Readout label="words you type" value={words(typed)} color={C.violet} />
          <Readout
            label="words to read again"
            value={shape === 'chat' ? words(edited.join(' ')) : shape === 'versions' ? 3 * words(SHORT) : words(SHORT)}
            color={C.rose}
          />
        </>
      }
    >
      <div className="figure-stack">
        {shape === 'chat' && (
          <div className="chat" style={{ minHeight: 0 }}>
            <div className="chat-turn chat-you">
              <p>{typed}</p>
            </div>
            <div className="chat-turn">
              <p>{edited.join(' ')}</p>
            </div>
          </div>
        )}
        {shape === 'point' && <Paper lines={edited} changed={1} />}
        {shape === 'steps' && (
          <ol className="plan">
            {[
              ['Find the main point', 'hotel near the station'],
              ['Find what can go', 'the discussion'],
              ['Write it again', SHORT],
            ].map(([step, result]) => (
              <li key={step} style={{ flexDirection: 'column', gap: 2 }}>
                <strong>{step}</strong>
                <span>{result}</span>
              </li>
            ))}
          </ol>
        )}
        {shape === 'versions' && (
          <Paper lines={[SHORT, 'Our hotel is near the station.', 'We stay near the station, as the team agreed.']} changed={0} />
        )}
      </div>
    </Figure>
  )
}
