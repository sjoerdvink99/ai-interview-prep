import { useState } from 'react'
import { balancedGuard, thiefPayoffs } from '../../lib/games'
import { fmt } from '@core/lib/math'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'

export function MixViz() {
  const [guard, setGuard] = useState(0.8)
  const [prize, setPrize] = useState(1)
  const now = thiefPayoffs(guard, prize)
  const balance = balancedGuard(prize)
  const even = Math.abs(now.door - now.window) < 0.05
  const line = (way: 'door' | 'window') => [0, 1].map((share) => [share, thiefPayoffs(share, prize)[way]] as [number, number])

  return (
    <Figure
      caption="What the thief can expect from each way in, depending on how often the guard stands at the door. The thief takes the higher line. The guard is safest where the lines cross."
      controls={
        <>
          <Slider label="guard at the door" value={guard} onChange={setGuard} min={0} max={1} step={0.01} digits={2} color={C.blue} />
          <Slider label="prize behind the door" value={prize} onChange={setPrize} min={1} max={4} step={1} digits={0} color={C.amber} />
          <Divider />
          <Readout label="thief at the door" value={fmt(now.door)} color={C.orange} />
          <Readout label="thief at the window" value={fmt(now.window)} color={C.violet} />
          <Readout label="the thief picks" value={even ? 'either one' : now.door > now.window ? 'the door' : 'the window'} color={C.rose} />
          <Readout label="lines cross at" value={fmt(balance)} color={C.aqua} />
        </>
      }
    >
      <Plane x={[-0.06, 1.06]} y={[-1.6, 4.4]} width={360} height={260} grid={false} axes={false}>
        <Segment from={[0, 0]} to={[1, 0]} color={C.faint} dashed={false} />
        <Segment from={[balance, -1.2]} to={[balance, 4.2]} color={C.aqua} />
        <Path points={line('door')} color={C.orange} />
        <Path points={line('window')} color={C.violet} />
        <Dot at={[guard, now.door]} color={C.orange} r={6} />
        <Dot at={[guard, now.window]} color={C.violet} r={6} />
        <Label at={[0, prize]} dy={-10} anchor="start" color={C.orange} plain>
          door
        </Label>
        <Label at={[0, -1]} dy={18} anchor="start" color={C.violet} plain>
          window
        </Label>
        <Label at={[1, -1.5]} anchor="end" color={C.muted} plain>
          guard always at the door
        </Label>
      </Plane>
    </Figure>
  )
}
