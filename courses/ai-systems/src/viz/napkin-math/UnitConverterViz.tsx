import { useState } from 'react'
import { conversionSteps, convert, findUnit, formatNumber, QUANTITIES } from '../../lib/units'
import { Figure, Segmented } from '@core/viz/Figure'

const TABS = QUANTITIES.map(({ id, label }) => ({ value: id, label }))

export function UnitConverterViz() {
  const [quantity, setQuantity] = useState(QUANTITIES[0])
  const [text, setText] = useState(String(quantity.example.value))
  const [from, setFrom] = useState(quantity.example.from)
  const [to, setTo] = useState(quantity.example.to)

  const value = Number(text)
  const valid = text.trim() !== '' && Number.isFinite(value) && value >= 0
  const steps = valid ? conversionSteps(quantity, value, from, to) : []

  const choose = (id: string) => {
    const next = QUANTITIES.find((q) => q.id === id) ?? quantity
    setQuantity(next)
    setText(String(next.example.value))
    setFrom(next.example.from)
    setTo(next.example.to)
  }

  return (
    <Figure caption="Pick a quantity, type a number and choose its unit. The list shows the same amount in every unit. Click a row to see the steps that lead there.">
      <div className="figure-stack">
        <Segmented options={TABS} value={quantity.id} onChange={choose} />
        <div className="converter-input">
          <input
            type="number"
            min={0}
            step="any"
            inputMode="decimal"
            aria-label="Amount"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <select aria-label="Unit" value={from} onChange={(e) => setFrom(e.target.value)}>
            {quantity.units.map((u) => (
              <option key={u.symbol} value={u.symbol}>
                {u.symbol} ({u.name})
              </option>
            ))}
          </select>
        </div>
        {valid ? (
          <div className="converter-result">
            <div className="converter-units">
              {quantity.units.map((u) => (
                <button key={u.symbol} aria-pressed={u.symbol === to} onClick={() => setTo(u.symbol)}>
                  <span>{u.name}</span>
                  <output>
                    {formatNumber(convert(quantity, value, from, u.symbol))} {u.symbol}
                  </output>
                </button>
              ))}
            </div>
            <div className="converter-steps" aria-live="polite">
              <p className="control-label">
                From {from} to {to}
              </p>
              <ol>
                <li>
                  <span>Start with {findUnit(quantity, from).name}</span>
                  <strong>
                    {formatNumber(value)} {from}
                  </strong>
                </li>
                {steps.map((s) => (
                  <li key={s.symbol}>
                    <span>
                      {s.rule}, so {s.operation}
                    </span>
                    <strong>
                      {formatNumber(s.value)} {s.symbol}
                    </strong>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        ) : (
          <p className="control-label">Type a number of zero or more.</p>
        )}
      </div>
    </Figure>
  )
}
