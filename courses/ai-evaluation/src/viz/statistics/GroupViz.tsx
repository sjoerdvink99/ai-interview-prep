import { useState } from 'react'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { groupedAnswers, groupedError, GROUPED } from './model'

const SIZES = ['1', '5', '10', '20'] as const
const CELL = 21

export function GroupViz() {
  const [size, setSize] = useState<(typeof SIZES)[number]>('10')
  const [similarity, setSimilarity] = useState(0.5)
  const groups = groupedAnswers(Number(size), similarity)
  const { naive, clustered, effective } = groupedError(Number(size), similarity)
  const perRow = 20 / Number(size)
  return (
    <Figure
      caption="An invented test with 200 questions. Each square is one question, green when right and orange when wrong. Questions about the same passage touch each other. The error bars are computed for a true accuracy of 70%."
      controls={
        <>
          <ControlLabel>Questions per passage</ControlLabel>
          <Segmented options={SIZES} value={size} onChange={setSize} />
          <Slider label="Similarity within a passage" value={similarity} onChange={setSimilarity} min={0} max={1} step={0.1} />
          <Divider />
          <Readout label="Margin if you ignore groups" value={`± ${(196 * naive).toFixed(1)}`} color={C.muted} />
          <Readout label="Margin with groups" value={`± ${(196 * clustered).toFixed(1)}`} color={C.blue} />
          <Readout label="Worth this many separate questions" value={`${Math.round(effective)} of ${GROUPED.questions}`} />
        </>
      }
    >
      <svg viewBox="0 0 460 250">
        {groups.map((group, g) =>
          group.map((right, i) => (
            <rect
              key={`${g}-${i}`}
              x={(g % perRow) * (Number(size) * CELL + (Number(size) === 1 ? 2 : (460 - 20 * CELL) / perRow)) + i * CELL}
              y={Math.floor(g / perRow) * 25}
              width={CELL - 1}
              height={18}
              fill={right ? C.aqua : C.orange}
              fillOpacity={right ? 0.55 : 0.9}
            />
          )),
        )}
      </svg>
    </Figure>
  )
}
