import { useState } from 'react'
import { fmtEnergy, fmtPower } from '../../lib/facility'
import { CHAINS, followPower, type Chain } from '../../lib/tour'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const REDUNDANCY = { N: 1, 'N+1': 1.25, '2N': 2 }
type Redundancy = keyof typeof REDUNDANCY

const W = 360
const ROW = 42
const TOP = 24
const BAND_X = 118
const BAND_W = 150
const FOOT = 22

export function PowerChainViz() {
  const [chain, setChain] = useState<Chain>('modern AC')
  const [redundancy, setRedundancy] = useState<Redundancy>('2N')
  const [chipMW, setChipMW] = useState(100)
  const { efficiency, gridMW, itMW, lossMW, steps } = followPower(chain, chipMW)
  const firstIt = steps.findIndex((step) => step.it)
  const bottom = TOP + steps.length * ROW

  return (
    <Figure
      caption="Power flows from top to bottom. The amber band shrinks at each step, and the rose part is lost as heat. The dashed line separates the building from the computers."
      controls={
        <>
          <ControlLabel>Kind of chain</ControlLabel>
          <Segmented options={Object.keys(CHAINS) as Chain[]} value={chain} onChange={setChain} />
          <Slider
            label="power the chips need (MW)"
            value={chipMW}
            onChange={setChipMW}
            min={10}
            max={1000}
            step={10}
            digits={0}
            color={C.violet}
          />
          <Divider />
          <Readout label="drawn from the grid" value={fmtPower(gridMW * 1000)} color={C.amber} />
          <Readout label="lost as heat" value={fmtPower(lossMW * 1000)} color={C.rose} />
          <Readout label="lost in a year" value={fmtEnergy(lossMW * 1e6 * 8760)} />
          <Readout label="share that arrives" value={`${(efficiency * 100).toFixed(1)}%`} />
          <Divider />
          <ControlLabel>Spare equipment</ControlLabel>
          <Segmented options={Object.keys(REDUNDANCY) as Redundancy[]} value={redundancy} onChange={setRedundancy} />
          <Readout label="backup to buy" value={fmtPower(itMW * 1000 * REDUNDANCY[redundancy])} />
        </>
      }
    >
      <svg
        viewBox={`0 0 ${W} ${bottom + FOOT}`}
        role="img"
        aria-label={`Of ${fmtPower(gridMW * 1000)} from the grid, ${fmtPower(lossMW * 1000)} is lost`}
      >
        <text className="viz-text" x={BAND_X + BAND_W / 2} y={14} textAnchor="middle">
          from the grid
        </text>
        <text className="viz-text" x={W} y={14} textAnchor="end">
          lost here
        </text>
        {steps.map((step, i) => {
          const y = TOP + i * ROW
          const [before, after] = [step.before * BAND_W, step.after * BAND_W]
          return (
            <g key={step.name}>
              <text className="viz-text" x={0} y={y + 17} style={{ fill: C.ink }}>
                {step.name}
              </text>
              <text className="viz-text" x={0} y={y + 32}>
                {step.volts}
              </text>
              <rect x={BAND_X} y={y} width={after} height={ROW} fill={C.amber} opacity={0.75} />
              <rect x={BAND_X + after} y={y + 6} width={Math.max(1.5, before - after)} height={ROW - 12} fill={C.rose} />
              <text className="viz-text" x={W} y={y + 25} textAnchor="end">
                {fmtPower(gridMW * 1000 * (step.before - step.after))}
              </text>
            </g>
          )
        })}
        <line x1={0} x2={W} y1={TOP + firstIt * ROW} y2={TOP + firstIt * ROW} stroke={C.ink} strokeWidth={1.5} strokeDasharray="5 4" />
        <text className="viz-text" x={BAND_X + BAND_W / 2} y={bottom + 16} textAnchor="middle">
          to the chips
        </text>
      </svg>
    </Figure>
  )
}
