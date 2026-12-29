import { useState } from 'react'
import { linspace } from '@core/lib/math'
import { solarMatchedByHour, solarOutput } from '../../lib/resources'
import { ControlLabel, Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C, Label, Path, Plane } from '@core/viz/Plane'

type Rule = 'year' | 'hour'

const RULES: { value: Rule; label: string }[] = [
  { value: 'year', label: 'By the year' },
  { value: 'hour', label: 'By the hour' },
]
const HOURS = linspace(0, 24, 193)
const MATCHED = solarMatchedByHour()

const area = (value: (hour: number) => number): [number, number][] => [
  [0, 0],
  ...HOURS.map((h): [number, number] => [h, value(h)]),
  [24, 0],
]
const fill = (color: string, percent: number) => `color-mix(in srgb, ${color} ${percent}%, transparent)`

export function CleanMatchViz() {
  const [rule, setRule] = useState<Rule>('year')
  const covered = rule === 'year' ? 1 : MATCHED
  return (
    <Figure
      caption="Violet is a data center that runs flat all day. Amber is the solar power it bought, the same total amount of energy."
      controls={
        <>
          <ControlLabel>Count the match</ControlLabel>
          <Segmented options={RULES} value={rule} onChange={setRule} />
          <Divider />
          <Readout label="solar bought" value="100%" color={C.amber} />
          <Readout label="counted as clean" value={`${Math.round(covered * 100)}%`} color={C.aqua} />
          <Readout label="from other plants" value={`${Math.round((1 - covered) * 100)}%`} color={C.muted} />
        </>
      }
    >
      <Plane x={[0, 24]} y={[-0.35, 3.5]} width={360} height={220} grid={false} axes={false}>
        <Path points={area(solarOutput)} color={C.amber} fill={fill(C.amber, 22)} closed />
        <Path points={area(() => 1)} color={C.violet} width={2} fill={fill(rule === 'year' ? C.aqua : C.muted, 45)} closed />
        {rule === 'hour' && (
          <Path points={area((h) => Math.min(1, solarOutput(h)))} color="none" width={0} fill={fill(C.aqua, 75)} closed />
        )}
        <Label at={[12, 2.1]} plain>
          solar
        </Label>
        <Label at={[12, 0.42]} plain>
          {rule === 'year' ? 'all counted as clean' : 'covered by the sun'}
        </Label>
        {rule === 'hour' && (
          <>
            <Label at={[3, 0.42]} plain>
              not
            </Label>
            <Label at={[21, 0.42]} plain>
              not
            </Label>
          </>
        )}
        <Label at={[0, 0]} dy={16} anchor="start" color={C.muted} plain>
          midnight
        </Label>
        <Label at={[12, 0]} dy={16} color={C.muted} plain>
          noon
        </Label>
        <Label at={[24, 0]} dy={16} anchor="end" color={C.muted} plain>
          midnight
        </Label>
      </Plane>
    </Figure>
  )
}
