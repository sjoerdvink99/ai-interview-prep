import { useState } from 'react'
import { fmt } from '@core/lib/math'
import { Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const S = 360

export function BayesViz() {
  const [prior, setPrior] = useState(0.1)
  const [sens, setSens] = useState(0.9)
  const [fpr, setFpr] = useState(0.1)
  const tp = prior * sens
  const fp = (1 - prior) * fpr
  const posterior = tp / (tp + fp || 1)
  const split = prior * S

  return (
    <Figure
      caption="The square is everyone, with total area 1. Columns split people by whether they have the condition D; shaded regions test positive. Given a positive test, you are somewhere in the shaded area. The posterior is the fraction of it that is aqua."
      controls={
        <>
          <Slider label="P(D)\ \text{(prior)}" value={prior} onChange={setPrior} min={0.01} max={0.6} step={0.01} digits={2} />
          <Slider
            label="P(+ \mid D)\ \text{(hit rate)}"
            value={sens}
            onChange={setSens}
            min={0.5}
            max={1}
            step={0.01}
            digits={2}
            color={C.aqua}
          />
          <Slider
            label="P(+ \mid \neg D)\ \text{(false alarms)}"
            value={fpr}
            onChange={setFpr}
            min={0}
            max={0.4}
            step={0.01}
            digits={2}
            color={C.orange}
          />
          <Formula>{'P(D \\mid +) = \\frac{P(+ \\mid D)\\,P(D)}{P(+)}'}</Formula>
          <Readout label="\text{of 1000 people: true positives}" value={Math.round(tp * 1000)} color={C.aqua} />
          <Readout label="\text{of 1000 people: false positives}" value={Math.round(fp * 1000)} color={C.orange} />
          <Readout label="P(D \mid +)\ \text{(posterior)}" value={fmt(posterior, 3)} />
        </>
      }
    >
      <svg viewBox={`0 0 ${S} ${S + 96}`} style={{ maxWidth: 380 }}>
        <rect x={0} y={0} width={S} height={S} fill="var(--surface-2)" stroke={C.faint} />
        <rect x={0} y={0} width={split} height={sens * S} fill={C.aqua} />
        <rect x={split} y={0} width={S - split} height={fpr * S} fill={C.orange} />
        <line x1={split} x2={split} y1={0} y2={S} stroke="var(--surface)" strokeWidth={2} />
        <text className="viz-text" x={split / 2} y={S + 20} textAnchor="middle">
          D
        </text>
        <text className="viz-text" x={split + (S - split) / 2} y={S + 20} textAnchor="middle">
          not D
        </text>
        {fpr > 0.05 && (
          <text
            className="viz-text"
            x={split + (S - split) / 2}
            y={(fpr * S) / 2 + 4}
            textAnchor="middle"
            style={{ fill: 'var(--surface)' }}
          >
            false positives
          </text>
        )}
        {split > 70 && (
          <text className="viz-text" x={split / 2} y={(sens * S) / 2 + 4} textAnchor="middle" style={{ fill: 'var(--surface)' }}>
            true positives
          </text>
        )}
        <text className="viz-text" x={0} y={S + 52}>
          Among people who test positive
        </text>
        <rect x={0} y={S + 62} width={posterior * S} height={22} rx={4} fill={C.aqua} />
        <rect x={posterior * S + 2} y={S + 62} width={Math.max(0, (1 - posterior) * S - 2)} height={22} rx={4} fill={C.orange} />
        {posterior > 0.12 && (
          <text className="viz-text" x={(posterior * S) / 2} y={S + 77} textAnchor="middle" style={{ fill: 'var(--surface)' }}>
            {Math.round(posterior * 100)}% have D
          </text>
        )}
      </svg>
    </Figure>
  )
}
