import { useState } from 'react'
import { fmt } from '@core/lib/math'
import { GRID_CAPACITY_GW, gridDay } from '../../lib/resources'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Label, Path, Plane, Segment } from '@core/viz/Plane'

const TOP = 27
const HOURS = [
  { hour: 0, label: 'midnight' },
  { hour: 12, label: 'noon' },
  { hour: 18, label: '6 pm' },
]

type Point = [number, number]

const fill = (color: string, percent: number) => `color-mix(in srgb, ${color} ${percent}%, transparent)`
const band = (lower: Point[], upper: Point[]): Point[] => [...lower, ...[...upper].reverse()]

export function GridViz() {
  const [site, setSite] = useState(2.5)
  const [flexible, setFlexible] = useState(0)
  const { rows, hoursOverRigid, hoursOver, energyCut } = gridDay(site, flexible / 100)

  const line = (value: (row: (typeof rows)[number]) => number) => rows.map((r): Point => [r.hour, value(r)])
  const others = line((r) => r.others)
  const served = line((r) => r.others + r.served)

  return (
    <Figure
      caption="The same invented region over one hot day. Violet is the data center. Rose is demand that the region cannot supply."
      controls={
        <>
          <Slider label="data center (GW)" value={site} onChange={setSite} min={0} max={6} step={0.1} digits={1} color={C.violet} />
          <Slider label="largest cut it accepts (%)" value={flexible} onChange={setFlexible} min={0} max={60} step={1} digits={0} />
          <Divider />
          <Readout label="hours over, no cut" value={fmt(hoursOverRigid, 1)} color={C.rose} />
          <Readout label="hours over, with cut" value={fmt(hoursOver, 1)} color={hoursOver > 0 ? C.rose : C.aqua} />
          <Readout label="its energy given up" value={`${fmt(energyCut * 100, 1)}%`} color={C.violet} />
        </>
      }
    >
      <Plane x={[0, 24]} y={[-2.2, TOP]} width={360} height={270} grid={false} axes={false}>
        <Path
          points={band(
            line(() => 0),
            others,
          )}
          color={C.muted}
          width={1.5}
          fill={fill(C.muted, 20)}
          closed
        />
        <Path points={band(others, served)} color={C.violet} width={1.5} fill={fill(C.violet, 50)} closed />
        {flexible > 0 && (
          <Path
            points={band(
              served,
              line((r) => r.others + site),
            )}
            color={C.violet}
            width={1}
            fill={fill(C.violet, 8)}
            dashed
            closed
          />
        )}
        <Path
          points={band(
            line(() => GRID_CAPACITY_GW),
            line((r) => Math.max(GRID_CAPACITY_GW, r.others + r.served)),
          )}
          color="none"
          width={0}
          fill={fill(C.rose, 85)}
          closed
        />
        <Segment from={[0, GRID_CAPACITY_GW]} to={[24, GRID_CAPACITY_GW]} color={C.ink} width={2} dashed={false} />
        <Label at={[0.3, GRID_CAPACITY_GW]} dy={-8} anchor="start" plain>
          {`capacity ${GRID_CAPACITY_GW} GW`}
        </Label>
        {HOURS.map(({ hour, label }) => (
          <Label key={hour} at={[hour, 0]} dy={16} anchor={hour === 0 ? 'start' : 'middle'} color={C.muted} plain>
            {label}
          </Label>
        ))}
        <Label at={[12, 6]} color={C.muted} plain>
          everyone else in the region
        </Label>
      </Plane>
    </Figure>
  )
}
