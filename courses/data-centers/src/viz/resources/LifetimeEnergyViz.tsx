import { useState } from 'react'
import { fmtEnergy } from '../../lib/facility'
import { fmt } from '@core/lib/math'
import { breakEvenDays } from '../../lib/resources'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'

const MONTHS = 36
const DAYS_PER_MONTH = 365 / 12

const ANSWERS = [
  { value: '1e6', label: '1M' },
  { value: '1e7', label: '10M' },
  { value: '1e8', label: '100M' },
  { value: '1e9', label: '1B' },
]

export function LifetimeEnergyViz() {
  const [training, setTraining] = useState(30)
  const [answers, setAnswers] = useState('1e8')
  const [whPerAnswer, setWhPerAnswer] = useState(0.3)
  const [months, setMonths] = useState(18)

  const perDay = (Number(answers) * whPerAnswer) / 1e9
  const use = (m: number) => perDay * DAYS_PER_MONTH * m
  const days = breakEvenDays(training, Number(answers), whPerAnswer)
  const crossing = days / DAYS_PER_MONTH
  const top = training * 1.7
  const end = Math.min(MONTHS, top / use(1))
  const share = use(months) / (use(months) + training)

  return (
    <Figure
      caption="Blue is the energy of training, paid once. Amber is the energy of all answers so far."
      controls={
        <>
          <Slider label="training (GWh)" value={training} onChange={setTraining} min={1} max={200} step={1} digits={0} color={C.blue} />
          <ControlLabel>Answers per day</ControlLabel>
          <Segmented options={ANSWERS} value={answers} onChange={setAnswers} />
          <Slider
            label="energy per answer (Wh)"
            value={whPerAnswer}
            onChange={setWhPerAnswer}
            min={0.05}
            max={5}
            step={0.05}
            digits={2}
            color={C.amber}
          />
          <Slider label="months in use" value={months} onChange={setMonths} min={1} max={MONTHS} step={1} digits={0} />
          <Divider />
          <Readout label="use per day" value={fmtEnergy(perDay * 1e9)} color={C.amber} />
          <Readout
            label="catches up after"
            value={days < 1500 ? `${Math.round(days).toLocaleString('en-US')} days` : `${fmt(days / 365, days < 3650 ? 1 : 0)} years`}
          />
          <Readout label="share of use so far" value={`${Math.round(share * 100)}%`} color={C.amber} />
        </>
      }
    >
      <Plane x={[0, MONTHS]} y={[-top * 0.14, top]} width={360} height={270} grid={false} axes={false}>
        <Segment from={[0, 0]} to={[MONTHS, 0]} color={C.faint} dashed={false} />
        {[0, 12, 24, 36].map((m) => (
          <Label key={m} at={[m, 0]} dy={16} anchor={m === 0 ? 'start' : m === MONTHS ? 'end' : 'middle'} color={C.muted} plain>
            {m === 0 ? 'release' : `${m / 12} year${m === 12 ? '' : 's'}`}
          </Label>
        ))}
        <Segment from={[0, training]} to={[MONTHS, training]} color={C.blue} width={2.5} dashed={false} />
        <Path
          points={[
            [0, 0],
            [end, use(end)],
          ]}
          color={C.amber}
          width={3}
        />
        {crossing <= MONTHS && <Segment from={[crossing, 0]} to={[crossing, training]} color={C.ink} />}
        {crossing <= MONTHS && <Dot at={[crossing, training]} color={C.ink} r={5} />}
        <Dot at={[months, Math.min(top * 0.97, use(months))]} color={C.amber} r={7} />
        <Label at={[0.4, training]} dy={-8} anchor="start" color={C.blue} plain>
          {`training ${training} GWh`}
        </Label>
      </Plane>
    </Figure>
  )
}
