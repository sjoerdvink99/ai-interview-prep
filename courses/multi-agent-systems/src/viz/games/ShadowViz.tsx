import { useState } from 'react'
import { TIPPING_POINT, valueOfHiding, valueOfSharing } from '../../lib/games'
import { fmt, linspace } from '@core/lib/math'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'

const XS = linspace(0, 0.9, 60)
const curve = (value: (again: number) => number) => XS.map((again) => [again, value(again)] as [number, number])

export function ShadowViz() {
  const [again, setAgain] = useState(0.3)
  const [share, hide] = [valueOfSharing(again), valueOfHiding(again)]
  const same = Math.abs(share - hide) < 1e-9
  return (
    <Figure
      caption="The total points an agent can expect against a partner who holds a grudge. Sharing keeps the peace. Hiding once wins 5 points now and only 1 point in every round after that."
      controls={
        <>
          <Slider
            label="chance of another round"
            value={again}
            onChange={setAgain}
            min={0}
            max={0.9}
            step={0.05}
            digits={2}
            color={C.violet}
          />
          <Divider />
          <Readout label="keep sharing" value={fmt(share, 1)} color={C.aqua} />
          <Readout label="start hiding" value={fmt(hide, 1)} color={C.rose} />
          <Readout label="better choice" value={same ? 'equal' : share > hide ? 'share' : 'hide'} color={share >= hide ? C.aqua : C.rose} />
        </>
      }
    >
      <Plane x={[-0.05, 0.95]} y={[-3, 32]} width={360} height={250} grid={false} axes={false}>
        <Segment from={[0, 0]} to={[0.9, 0]} color={C.faint} dashed={false} />
        <Segment from={[TIPPING_POINT, 0]} to={[TIPPING_POINT, 28]} color={C.muted} />
        <Path points={curve(valueOfSharing)} color={C.aqua} />
        <Path points={curve(valueOfHiding)} color={C.rose} />
        <Dot at={[again, share]} color={C.aqua} r={6} />
        <Dot at={[again, hide]} color={C.rose} r={6} />
        <Label at={[0.74, 18]} anchor="end" color={C.aqua} plain>
          share
        </Label>
        <Label at={[0.86, 3.6]} anchor="end" color={C.rose} plain>
          hide
        </Label>
        <Label at={[TIPPING_POINT, 29]} color={C.muted} plain>
          tipping point
        </Label>
        {[0, 0.5, 0.9].map((tick) => (
          <Label key={tick} at={[tick, -2.6]} color={C.muted} plain>
            {tick}
          </Label>
        ))}
      </Plane>
    </Figure>
  )
}
