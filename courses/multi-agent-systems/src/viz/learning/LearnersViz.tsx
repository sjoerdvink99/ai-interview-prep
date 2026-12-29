import { useMemo, useState } from 'react'
import { reachesGood, trainPair } from '../../lib/learning'
import { range } from '@core/lib/math'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Label, Path, Plane, Segment } from '@core/viz/Plane'
import { Text } from '@core/viz/drawing'

const RUNS = 40
const ROUNDS = 400

export function LearnersViz() {
  const [cost, setCost] = useState(0)
  const [explore, setExplore] = useState(0.1)
  const [run, setRun] = useState(0)
  const outcomes = useMemo(() => range(RUNS).map((i) => reachesGood(cost, explore, i + 1, ROUNDS)), [cost, explore])
  const history = useMemo(() => trainPair(cost, explore, run + 1, ROUNDS), [cost, explore, run])
  const line = (key: 'good' | 'safe') => history.map((snapshot, i) => [i, snapshot[key]] as [number, number])

  return (
    <Figure
      caption="Top: what agent 1 believes each choice is worth, over 400 rounds of one run. Bottom: 40 runs that differ only in luck. A green square ended on the joint plan and a gray one on the safe choice."
      controls={
        <>
          <Slider label="cost of missing each other" value={cost} onChange={setCost} min={0} max={10} step={1} digits={0} color={C.rose} />
          <Slider
            label="share of random tries"
            value={explore}
            onChange={setExplore}
            min={0.05}
            max={0.3}
            step={0.05}
            digits={2}
            color={C.violet}
          />
          <Divider />
          <Readout label="runs that end well" value={`${outcomes.filter(Boolean).length} of ${RUNS}`} color={C.aqua} />
          <Readout label="shown run" value={run + 1} />
          <p style={{ margin: 0 }}>Click a square to see that run.</p>
        </>
      }
    >
      <div className="figure-stack">
        <Plane x={[-20, 400]} y={[-11, 12]} width={360} height={190} grid={false} axes={false}>
          <Segment from={[0, 0]} to={[400, 0]} color={C.faint} dashed={false} />
          <Path points={line('good')} color={C.aqua} />
          <Path points={line('safe')} color={C.muted} />
          <Label at={[398, 10.7]} anchor="end" color={C.aqua} plain>
            joint plan
          </Label>
          <Label at={[398, 3.6]} anchor="end" color={C.muted} plain>
            safe choice
          </Label>
          <Label at={[0, 0]} dy={14} anchor="start" color={C.muted} plain>
            0
          </Label>
        </Plane>
        <svg viewBox="0 0 360 94" role="group" aria-label="Outcomes of forty runs">
          <Text x={0} y={10} anchor="start">
            40 runs
          </Text>
          {outcomes.map((good, i) => (
            <rect
              key={i}
              x={(i % 20) * 18 + 1}
              y={18 + Math.floor(i / 20) * 36}
              width={16}
              height={32}
              rx={4}
              fill={good ? C.aqua : C.faint}
              stroke={i === run ? C.ink : 'none'}
              strokeWidth={2}
              style={{ cursor: 'pointer' }}
              role="button"
              tabIndex={0}
              aria-label={`Run ${i + 1}, ${good ? 'joint plan' : 'safe choice'}`}
              onClick={() => setRun(i)}
              onKeyDown={(e) => e.key === 'Enter' && setRun(i)}
            />
          ))}
        </svg>
      </div>
    </Figure>
  )
}
