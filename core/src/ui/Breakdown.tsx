import { M } from './M'

export function Breakdown({ tex, parts }: { tex: string; parts: [symbol: string, meaning: string][] }) {
  return (
    <div className="breakdown">
      <M block>{tex}</M>
      <dl>
        {parts.map(([symbol, meaning]) => (
          <div key={symbol}>
            <dt>
              <M>{symbol}</M>
            </dt>
            <dd>{meaning}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
