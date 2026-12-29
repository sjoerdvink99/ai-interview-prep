import { useState } from 'react'
import { FACTORS, SITES, WORKLOADS, rankSites, type Scores } from '../../lib/tour'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type Workload = keyof typeof WORKLOADS

const W = 360
const LEFT = 104
const COLUMN = (W - LEFT) / SITES.length
const ROW = 28
const TOP = 40
const BARS = TOP + FACTORS.length * ROW + 10
const BAR_HEIGHT = 74

export function SiteViz() {
  const [workload, setWorkload] = useState<Workload>('training')
  const [weights, setWeights] = useState<Scores>(WORKLOADS.training)
  const { totals, best } = rankSites(weights)
  const center = (site: number) => LEFT + COLUMN * (site + 0.5)

  return (
    <Figure
      caption="Four invented places, scored from 1 to 5. A bigger dot is better, and rose is the worst score. The bars show the average with your weights."
      controls={
        <>
          <Segmented
            options={Object.keys(WORKLOADS) as Workload[]}
            value={workload}
            onChange={(next) => {
              setWorkload(next)
              setWeights(WORKLOADS[next])
            }}
          />
          <ControlLabel>How much does each point matter?</ControlLabel>
          {FACTORS.map(({ key, label }) => (
            <Slider
              key={key}
              label={label}
              value={weights[key]}
              onChange={(weight) => setWeights({ ...weights, [key]: weight })}
              min={0}
              max={5}
              step={1}
              digits={0}
              color={C.amber}
            />
          ))}
          <Divider />
          <Readout label="best place" value={SITES[best].name.join(' ')} color={C.aqua} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${BARS + BAR_HEIGHT + 4}`} role="img" aria-label={`The best place is ${SITES[best].name.join(' ')}`}>
        {SITES.map(({ name }, site) =>
          name.map((word, line) => (
            <text
              key={word}
              className="viz-text"
              x={center(site)}
              y={12 + line * 15}
              textAnchor="middle"
              style={{ fill: site === best ? C.ink : C.muted }}
            >
              {word}
            </text>
          )),
        )}
        {FACTORS.map(({ key, label }, i) => {
          const y = TOP + i * ROW + ROW / 2
          return (
            <g key={key} opacity={weights[key] === 0 ? 0.3 : 1}>
              <text className="viz-text" x={0} y={y + 4}>
                {label}
              </text>
              <line x1={LEFT} x2={W} y1={y} y2={y} stroke={C.faint} strokeDasharray="2 4" />
              {SITES.map(({ scores }, site) => (
                <circle
                  key={site}
                  cx={center(site)}
                  cy={y}
                  r={2 + scores[key] * 2}
                  fill={scores[key] === 1 ? C.rose : C.blue}
                  opacity={0.8}
                />
              ))}
            </g>
          )
        })}
        <text className="viz-text" x={0} y={BARS + BAR_HEIGHT - 6}>
          average
        </text>
        {totals.map((total, site) => {
          const height = (total / 5) * (BAR_HEIGHT - 16)
          return (
            <g key={site}>
              <rect
                x={center(site) - 20}
                y={BARS + BAR_HEIGHT - height}
                width={40}
                height={height}
                rx={3}
                fill={site === best ? C.aqua : C.muted}
                opacity={site === best ? 0.9 : 0.45}
              />
              <text className="viz-text" x={center(site)} y={BARS + BAR_HEIGHT - height - 4} textAnchor="middle">
                {total.toFixed(2)}
              </text>
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
