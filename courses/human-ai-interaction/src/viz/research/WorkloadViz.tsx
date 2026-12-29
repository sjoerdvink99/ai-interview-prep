import { useState } from 'react'
import { Bars } from '@core/viz/Bars'
import { Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { SCALES, workload, type Scale } from '../../lib/studies'

const QUESTIONS: Record<Scale, string> = {
  mental: 'How much did you have to think?',
  physical: 'How much physical work was it?',
  time: 'How rushed did you feel?',
  result: 'How well did you do? Low means well.',
  effort: 'How hard did you have to work?',
  stress: 'How annoyed or stressed were you?',
}

const START: Record<'without' | 'with', Record<Scale, number>> = {
  without: { mental: 60, physical: 10, time: 55, result: 35, effort: 65, stress: 35 },
  with: { mental: 65, physical: 10, time: 25, result: 40, effort: 35, stress: 50 },
}

export function WorkloadViz() {
  const [scores, setScores] = useState(START)
  const [version, setVersion] = useState<'without' | 'with'>('without')
  const [scale, setScale] = useState<Scale>('mental')
  const change = (key: Scale, value: number) =>
    setScores({ ...scores, [version]: { ...scores[version], [key]: Math.round(value / 5) * 5 } })
  return (
    <Figure
      caption="The six questions of NASA-TLX, each from 0 to 100. The answers are invented. We use the simple average, a common short form."
      controls={
        <>
          <Segmented
            options={[
              { value: 'without', label: 'Without AI' },
              { value: 'with', label: 'With AI' },
            ]}
            value={version}
            onChange={setVersion}
          />
          <Segmented options={SCALES} value={scale} onChange={setScale} />
          <Slider
            label={QUESTIONS[scale]}
            value={scores[version][scale]}
            onChange={(value) => change(scale, value)}
            min={0}
            max={100}
            step={5}
            digits={0}
            color={C.orange}
          />
          <Divider />
          <Readout label="average without AI" value={workload(scores.without).toFixed(0)} />
          <Readout label="average with AI" value={workload(scores.with).toFixed(0)} color={C.blue} />
        </>
      }
    >
      <Bars
        values={SCALES.map((key) => scores[version][key])}
        labels={[...SCALES]}
        domain={[0, 100]}
        digits={0}
        width={360}
        height={280}
        color={(i) => (SCALES[i] === scale ? C.orange : C.blue)}
        onChange={(i, value) => {
          setScale(SCALES[i])
          change(SCALES[i], value)
        }}
      />
    </Figure>
  )
}
