import { useState } from 'react'
import { linspace } from '@core/lib/math'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Label, Path, Plane, Segment } from '@core/viz/Plane'
import { cheapestThreshold, density, detector, MEAN_MEETING, MEAN_OTHER, totalCost } from '../../lib/errors'
import { percent } from '../parts'

const curve = (mean: number, from = 0, to = 1) => linspace(from, to, 60).map((x): [number, number] => [x, density(x, mean)])
const area = (mean: number, from: number, to: number): [number, number][] => [[from, 0], ...curve(mean, from, to), [to, 0]]

export function ErrorsViz() {
  const [threshold, setThreshold] = useState(0.5)
  const [missCost, setMissCost] = useState(1)
  const [alarmCost, setAlarmCost] = useState(1)
  const { misses, falseAlarms, accuracy } = detector(threshold)
  return (
    <Figure
      caption="An invented detector gives each email a score. Half of 100 emails ask for a meeting. The system speaks up for scores to the right of the line. The two colored areas are its errors."
      controls={
        <>
          <Slider
            label="speak up above"
            value={threshold}
            onChange={setThreshold}
            min={0.2}
            max={0.8}
            step={0.01}
            digits={2}
            color={C.ink}
          />
          <Slider
            label="cost of a missed meeting"
            value={missCost}
            onChange={setMissCost}
            min={1}
            max={10}
            step={1}
            digits={0}
            color={C.rose}
          />
          <Slider
            label="cost of a false alarm"
            value={alarmCost}
            onChange={setAlarmCost}
            min={1}
            max={10}
            step={1}
            digits={0}
            color={C.amber}
          />
          <Divider />
          <Readout label="missed meetings" value={misses.toFixed(0)} color={C.rose} />
          <Readout label="false alarms" value={falseAlarms.toFixed(0)} color={C.amber} />
          <Readout label="accuracy" value={percent(accuracy)} />
          <Readout label="total cost" value={totalCost(threshold, missCost, alarmCost).toFixed(0)} />
          <Readout label="cheapest line at" value={cheapestThreshold(missCost, alarmCost).toFixed(2)} color={C.aqua} />
        </>
      }
    >
      <Plane x={[0, 1]} y={[-0.16, 1.2]} width={360} height={250} grid={false} axes={false}>
        <Path points={area(MEAN_MEETING, 0, threshold)} color="none" fill={C.rose} fillOpacity={0.4} closed />
        <Path points={area(MEAN_OTHER, threshold, 1)} color="none" fill={C.amber} fillOpacity={0.45} closed />
        <Path points={curve(MEAN_OTHER)} color={C.muted} />
        <Path points={curve(MEAN_MEETING)} color={C.blue} />
        <Segment from={[0, 0]} to={[1, 0]} color="var(--faint)" dashed={false} />
        <Segment from={[threshold, 0]} to={[threshold, 1.15]} color={C.ink} width={2} />
        <Label at={[0.24, 1.06]} color={C.muted} plain>
          other email
        </Label>
        <Label at={[0.78, 1.06]} color={C.blue} plain>
          asks for a meeting
        </Label>
        <Label at={[0.1, -0.12]} color={C.muted} plain>
          low score
        </Label>
        <Label at={[0.9, -0.12]} color={C.muted} plain>
          high score
        </Label>
      </Plane>
    </Figure>
  )
}
