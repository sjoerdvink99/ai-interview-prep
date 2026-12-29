import { useState } from 'react'
import { Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { closest, POOL, PROPOSALS } from '../../lib/tasks'

export function OverlapViz() {
  const [limit, setLimit] = useState(0.7)
  const rows = PROPOSALS.map((text) => ({ text, overlap: closest(text, POOL) }))
  return (
    <Figure
      caption="Six invented proposals, compared with the pool. The number is ROUGE-L, which counts the words that two texts share in the same order. 1 means the same text."
      controls={
        <>
          <Slider label="drop at an overlap of" value={limit} onChange={setLimit} min={0.1} max={1} step={0.05} digits={2} color={C.rose} />
          <Readout label="kept" value={`${rows.filter(({ overlap }) => overlap < limit).length} of ${rows.length}`} color={C.aqua} />
          <p className="note">
            <strong>In the pool.</strong> {POOL.join('. ')}.
          </p>
        </>
      }
    >
      <table className="score-table">
        <tbody>
          {rows.map(({ text, overlap }) => (
            <tr key={text} style={{ opacity: overlap < limit ? 1 : 0.4 }}>
              <td style={{ textAlign: 'left' }}>{text}</td>
              <td>{overlap.toFixed(2)}</td>
              <td style={{ color: overlap < limit ? C.aqua : C.rose, fontWeight: 600 }}>{overlap < limit ? 'keep' : 'drop'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Figure>
  )
}
