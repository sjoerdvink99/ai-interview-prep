import { useState } from 'react'
import { M } from '@core/ui/M'
import { Figure, Readout, Segmented, Slider } from '@core/viz/Figure'

const ALPHABETS = { '{a, b}': ['a', 'b'], '{0, 1}': ['0', '1'], '{a, b, c}': ['a', 'b', 'c'] } as const
type Key = keyof typeof ALPHABETS

export const words = (sigma: readonly string[], k: number): string[] =>
  k === 0 ? [''] : words(sigma, k - 1).flatMap((w) => sigma.map((s) => w + s))

export function StringsViz() {
  const [key, setKey] = useState<Key>('{a, b}')
  const [n, setN] = useState(3)
  const [w, setW] = useState('aab')
  const sigma = ALPHABETS[key]
  const show = (s: string) => s || 'ε'
  return (
    <Figure
      caption="Top: Σ* is infinite, but you can list it one length at a time. Bottom: build a string by clicking symbols and watch the operations update."
      controls={
        <>
          <Segmented options={Object.keys(ALPHABETS) as Key[]} value={key} onChange={(k) => (setKey(k), setW(''))} />
          <Slider label="n" value={n} onChange={setN} min={0} max={4} step={1} digits={0} />
          <Readout
            label={`|\\Sigma^{\\le ${n}}|`}
            value={Array.from({ length: n + 1 }, (_, k) => sigma.length ** k).reduce((a, b) => a + b)}
          />
        </>
      }
    >
      <div className="figure-stack">
        {Array.from({ length: n + 1 }, (_, k) => {
          const list = words(sigma, k)
          return (
            <div key={k} className="row" style={{ alignItems: 'flex-start' }}>
              <div style={{ width: 92, flex: 'none' }}>
                <M>{`\\Sigma^{${k}}`}</M> <small className="muted">({list.length})</small>
              </div>
              <div className="token-chips" style={{ flex: 1 }}>
                {list.slice(0, 27).map((s) => (
                  <span key={s} className="token" style={{ '--tc': s === w ? 'var(--active)' : undefined } as React.CSSProperties}>
                    {show(s)}
                  </span>
                ))}
                {list.length > 27 && <span className="muted">… {list.length - 27} more</span>}
              </div>
            </div>
          )
        })}
        <hr className="controls-divider" />
        <div className="row">
          <span className="field-label" style={{ margin: 0 }}>
            Build w
          </span>
          {sigma.map((s) => (
            <button key={s} className="token" onClick={() => setW(w + s)}>
              {s}
            </button>
          ))}
          <button className="button" onClick={() => setW(w.slice(0, -1))}>
            ⌫
          </button>
          <button className="button" onClick={() => setW('')}>
            clear
          </button>
        </div>
        <div className="split">
          <div className="figure-controls">
            <Readout label="w" value={show(w)} />
            <Readout label="|w|" value={w.length} />
            <Readout label="w^R" value={show([...w].reverse().join(''))} />
          </div>
          <div className="figure-controls">
            <Readout label="ww" value={show(w + w)} />
            <Readout label="w^0" value="ε" />
            <Readout label="|w^3| = 3|w|" value={w.length * 3} />
          </div>
        </div>
      </div>
    </Figure>
  )
}
