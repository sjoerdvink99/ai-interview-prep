import { useState } from 'react'
import type { Vec } from '@core/lib/math'
import { ControlLabel, Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'

interface Benchmark {
  tests: string
  start: Vec
  startModel: string
  later?: Vec
  laterModel?: string
  human?: number
  humanLabel?: string
  color: string
}

const BENCHMARKS = {
  SuperGLUE: {
    tests: 'Understanding text',
    start: [2019.35, 69],
    startModel: 'BERT',
    later: [2019.8, 88.9],
    laterModel: 'T5',
    human: 89.8,
    humanLabel: 'human estimate',
    color: C.violet,
  },
  MMLU: {
    tests: 'Exam knowledge',
    start: [2020.7, 43.9],
    startModel: 'GPT-3',
    later: [2023.2, 86.4],
    laterModel: 'GPT-4',
    human: 89.8,
    humanLabel: 'expert estimate',
    color: C.blue,
  },
  GPQA: {
    tests: 'PhD-level science',
    start: [2023.9, 39],
    startModel: 'GPT-4',
    later: [2024.7, 77.3],
    laterModel: 'o1, on the Diamond subset',
    human: 65,
    humanLabel: 'experts',
    color: C.rose,
  },
  'SWE-bench': { tests: 'Fixing real software bugs', start: [2023.8, 1.96], startModel: 'Claude 2', color: C.orange },
  HLE: { tests: 'Expert questions in many fields', start: [2025.07, 9.1], startModel: 'o1', color: C.amber },
} satisfies Record<string, Benchmark>

type Name = keyof typeof BENCHMARKS

const NAMES = Object.keys(BENCHMARKS) as Name[]

export function HistoryViz() {
  const [selected, setSelected] = useState<Name>('MMLU')
  const current: Benchmark = BENCHMARKS[selected]
  return (
    <Figure
      caption="Each dot is a score reported in a paper or by the lab, in percent, placed at the date of the report. A line joins the first strong score to a later one. SWE-bench and HLE show only their score at release."
      controls={
        <>
          <ControlLabel>Benchmark</ControlLabel>
          <Segmented options={NAMES} value={selected} onChange={setSelected} />
          <Divider />
          <Readout label="Tests" value={current.tests} />
          <Readout label="At release" value={`${current.start[1]}% (${current.startModel})`} color={current.color} />
          {current.later && <Readout label="Later" value={`${current.later[1]}% (${current.laterModel})`} color={current.color} />}
          {current.later && <Readout label="Time between" value={`${Math.round((current.later[0] - current.start[0]) * 12)} months`} />}
          {current.human && <Readout label="People" value={`${current.human}% (${current.humanLabel})`} color={C.muted} />}
        </>
      }
    >
      <Plane x={[2018.6, 2026]} y={[-12, 106]} width={460} height={360} grid={false} axes={false}>
        {[0, 25, 50, 75, 100].map((score) => (
          <g key={score}>
            <Segment from={[2019, score]} to={[2025.9, score]} color="var(--grid)" width={1} dashed={false} />
            <Label at={[2018.95, score]} dy={4} anchor="end" color={C.muted} plain>
              {score}
            </Label>
          </g>
        ))}
        {[2019, 2020, 2021, 2022, 2023, 2024, 2025].map((year) => (
          <Label key={year} at={[year, -9]} color={C.muted} plain>
            {year}
          </Label>
        ))}
        {current.human && <Segment from={[2019, current.human]} to={[2025.9, current.human]} color={C.muted} />}
        {NAMES.map((name) => {
          const { start, later, color }: Benchmark = BENCHMARKS[name]
          return (
            <g key={name} opacity={name === selected ? 1 : 0.3} className="clickable" onClick={() => setSelected(name)}>
              {later && <Path points={[start, later]} color={color} />}
              <Dot at={start} color={color} r={6} />
              {later && <Dot at={later} color={color} r={6} />}
              <Label at={start} dy={start[1] < 12 ? -13 : 22} color={color}>
                {name}
              </Label>
            </g>
          )
        })}
      </Plane>
    </Figure>
  )
}
