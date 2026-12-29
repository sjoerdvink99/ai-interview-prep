import { useState } from 'react'
import { alarmDepth, ALARMS, alarmsByCause, ROOT_ALARM } from '../../lib/operations'
import { ControlLabel, Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type Order = 'time' | 'cause'

export function AlarmsViz() {
  const [order, setOrder] = useState<Order>('time')
  const [picked, setPicked] = useState<string | null>(null)
  const list = order === 'time' ? ALARMS : alarmsByCause
  const alarm = ALARMS.find((entry) => entry.id === picked)
  const found = picked === ROOT_ALARM

  return (
    <Figure
      caption="Eleven alarms in under a minute. Click the one you would act on first. Then sort them by cause and see how one fault made most of the noise. The case is invented."
      controls={
        <>
          <ControlLabel>Sort the screen by</ControlLabel>
          <Segmented
            options={[
              { value: 'time', label: 'time' },
              { value: 'cause', label: 'cause' },
            ]}
            value={order}
            onChange={setOrder}
          />
          <Divider />
          <Readout label="alarms" value={ALARMS.length} color={C.rose} />
          <Readout label="that need you" value={1} color={C.aqua} />
          <Readout
            label="your pick"
            value={!picked ? 'none yet' : found ? 'the cause' : 'not the cause'}
            color={found ? C.aqua : C.orange}
          />
          <p aria-live="polite" style={{ margin: 0, minHeight: 130, lineHeight: 1.5 }}>
            {alarm ? alarm.why : 'Click an alarm to see what an experienced operator would say.'}
          </p>
        </>
      }
    >
      <ol style={{ listStyle: 'none', margin: 0, padding: 0, width: '100%', maxWidth: 440, display: 'grid', gap: 5 }}>
        {list.map((entry) => {
          const depth = order === 'cause' ? alarmDepth(entry.id) : 0
          const color = entry.id === picked ? (entry.id === ROOT_ALARM ? C.aqua : C.orange) : C.rose
          return (
            <li key={entry.id} style={{ paddingLeft: depth * 18 }}>
              <button
                aria-pressed={entry.id === picked}
                onClick={() => setPicked(entry.id)}
                style={{
                  display: 'flex',
                  gap: 10,
                  width: '100%',
                  padding: '6px 10px',
                  borderRadius: 6,
                  borderLeft: `4px solid ${color}`,
                  background: entry.id === picked ? `color-mix(in srgb, ${color} 18%, var(--surface))` : 'var(--surface-2)',
                  color: 'var(--ink)',
                  fontSize: 13.5,
                  lineHeight: 1.35,
                  textAlign: 'left',
                }}
              >
                <span style={{ color: 'var(--muted)', minWidth: 32, fontVariantNumeric: 'tabular-nums' }}>{entry.second} s</span>
                {entry.text}
              </button>
            </li>
          )
        })}
      </ol>
    </Figure>
  )
}
