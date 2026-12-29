import { useState } from 'react'
import { ControlLabel, Divider, Figure, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { HIGHLIGHTS, MARKS, ORDERS, parseSpec, rows, START, suggest, toText, type Spec } from '../../lib/spec'

const WIDTH = 340
const BASE = 170
const TOP = 20
const MAX = 55

function Chart({ spec }: { spec: Spec }) {
  const y = (value: number) => BASE - ((value - spec.from) / (MAX - spec.from)) * (BASE - TOP)
  return (
    <svg viewBox={`0 0 ${WIDTH} 200`} role="img" aria-label="Chart of bikes sold per month">
      <line x1={10} x2={WIDTH - 6} y1={BASE} y2={BASE} stroke={C.faint} strokeWidth={2} />
      {rows(spec).map(({ month, value, marked }, i) => {
        const x = 38 + i * 54
        const fill = marked ? C.orange : C.blue
        return (
          <g key={month}>
            {spec.mark === 'bar' ? (
              <rect x={x - 17} y={y(value)} width={34} height={BASE - y(value)} rx={4} fill={fill} />
            ) : (
              <circle cx={x} cy={y(value)} r={8} fill={fill} />
            )}
            <text className="viz-text" x={x} y={y(value) - 11} textAnchor="middle" fill={C.ink}>
              {value}
            </text>
            <text className="viz-text" x={x} y={190} textAnchor="middle" fill={C.muted}>
              {month}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export function SpecViz() {
  const [spec, setSpec] = useState<Spec>(START)
  const [text, setText] = useState(toText(START))
  const [dismissed, setDismissed] = useState<string[]>([])
  const parsed = parseSpec(text)
  const suggestion = suggest(spec)
  const update = (change: Partial<Spec>) => {
    const next = { ...spec, ...change }
    setSpec(next)
    setText(toText(next))
  }
  const edit = (value: string) => {
    setText(value)
    const result = parseSpec(value)
    if (typeof result !== 'string') setSpec(result)
  }
  return (
    <Figure
      caption="Invented sales of a bike shop. The controls, the text and the suggestion all change the same four lines. The suggestions come from three fixed rules that stand in for an AI."
      controls={
        <>
          <ControlLabel>1. Change it with controls</ControlLabel>
          <Segmented options={MARKS} value={spec.mark} onChange={(mark) => update({ mark })} />
          <Segmented
            options={ORDERS.map((value) => ({ value, label: `by ${value}` }))}
            value={spec.order}
            onChange={(order) => update({ order })}
          />
          <Segmented options={HIGHLIGHTS} value={spec.highlight} onChange={(highlight) => update({ highlight })} />
          <Slider label="axis starts at" value={spec.from} onChange={(from) => update({ from })} min={0} max={25} step={5} digits={0} />
          <Divider />
          <ControlLabel>2. Let the AI suggest</ControlLabel>
          {suggestion && !dismissed.includes(suggestion.reason) ? (
            <>
              <p className="note">
                <strong>{Object.entries(suggestion.change).map(([key, value]) => `Set ${key} to ${value}. `)}</strong>
                {suggestion.reason}
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="button" onClick={() => update(suggestion.change)}>
                  Accept
                </button>
                <button className="button" onClick={() => setDismissed([...dismissed, suggestion.reason])}>
                  Dismiss
                </button>
              </div>
            </>
          ) : (
            <p className="note">No suggestion right now.</p>
          )}
        </>
      }
    >
      <div className="figure-stack">
        <Chart spec={spec} />
        <ControlLabel>3. Change the text</ControlLabel>
        <textarea
          className="code-box"
          aria-label="Description of the chart"
          rows={6}
          spellCheck={false}
          value={text}
          onChange={(e) => edit(e.target.value)}
        />
        <p className="note" aria-live="polite" style={{ color: typeof parsed === 'string' ? C.rose : C.aqua }}>
          {typeof parsed === 'string' ? parsed : 'Valid. The chart shows exactly this.'}
        </p>
      </div>
    </Figure>
  )
}
