import { useMemo, useState } from 'react'
import type { Vec } from '@core/lib/math'
import { Chart } from '../Chart'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Path } from '@core/viz/Plane'
import { chanceEigenvalues, countFactors, factorEigenvalues } from './simulations'

const SHOWN = 8

export function FactorViz() {
  const [overlap, setOverlap] = useState(0)
  const values = useMemo(() => factorEigenvalues(overlap), [overlap])
  const kept = countFactors(values)
  const points = (list: readonly number[]) => list.slice(0, SHOWN).map((value, k): Vec => [k + 1, value])
  return (
    <Figure
      caption="Invented results for 300 models on 8 math and 8 language questions. Each blue dot is the strength of one factor in the data. The dashed line is the strength that pure noise reaches in a table of the same size."
      controls={
        <>
          <Slider label="Correlation between the skills" value={overlap} onChange={setOverlap} min={0} max={1} step={0.1} />
          <Divider />
          <Readout label="Factor 1" value={values[0].toFixed(2)} color={C.blue} />
          <Readout label="Factor 2" value={values[1].toFixed(2)} color={C.blue} />
          <Readout label="Factor 2 from noise" value={chanceEigenvalues[1].toFixed(2)} color={C.orange} />
          <Readout label="Factors to keep" value={kept} color={C.aqua} />
        </>
      }
    >
      <Chart
        x={{ range: [0.5, SHOWN + 0.5], ticks: [1, 2, 3, 4, 5, 6, 7, 8], label: 'Factor, from strongest to weakest' }}
        y={{ range: [0, 7], ticks: [0, 2, 4, 6], label: 'Strength (eigenvalue)' }}
      >
        <Path points={points(chanceEigenvalues)} color={C.orange} dashed />
        <Path points={points(values)} color={C.blue} width={1.5} />
        {points(values).map((point, k) => (
          <Dot key={k} at={point} color={k < kept ? C.aqua : C.blue} r={k < kept ? 7 : 4.5} />
        ))}
      </Chart>
    </Figure>
  )
}
