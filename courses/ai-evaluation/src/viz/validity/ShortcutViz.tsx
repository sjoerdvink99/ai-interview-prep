import { useState } from 'react'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { classify } from './logic'

type Rule = 'byPlace' | 'byShape'

const CELL = 108

const starPath = (x: number, y: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5
    const radius = i % 2 ? r * 0.45 : r
    return `${i ? 'L' : 'M'}${x + radius * Math.cos(angle)},${y + radius * Math.sin(angle)}`
  }).join('') + 'Z'

export function ShortcutViz() {
  const [rule, setRule] = useState<Rule>('byPlace')
  const [moved, setMoved] = useState(0)
  const images = classify(moved)
  const share = (key: Rule) => `${Math.round((images.filter((image) => image[key]).length / images.length) * 100)}%`
  return (
    <Figure
      caption="During training, stars were always at the top right or bottom left and moons were in the other two corners. An orange frame marks a wrong answer. The idea comes from Geirhos and colleagues. These 16 images and both models are invented."
      controls={
        <>
          <ControlLabel>What did the model learn?</ControlLabel>
          <Segmented
            options={[
              { value: 'byPlace', label: 'Look at the place' },
              { value: 'byShape', label: 'Look at the shape' },
            ]}
            value={rule}
            onChange={setRule}
          />
          <Slider label="Images with the shape moved" value={moved} onChange={setMoved} min={0} max={8} step={1} digits={0} />
          <Divider />
          <Readout label="Place model" value={share('byPlace')} color={C.orange} />
          <Readout label="Shape model" value={share('byShape')} color={C.aqua} />
        </>
      }
    >
      <svg viewBox="0 0 440 440">
        {images.map((image, i) => {
          const [x, y] = [(i % 4) * 110 + 1, Math.floor(i / 4) * 110 + 1]
          const rightSide = Math.floor(i / 2) % 2 === 0
          const onStarDiagonal = image.star === image.usual
          const topSide = onStarDiagonal === rightSide
          const [cx, cy] = [x + (rightSide ? 78 : 30), y + (topSide ? 30 : 78)]
          return (
            <g key={i}>
              <rect
                x={x}
                y={y}
                width={CELL}
                height={CELL}
                rx={10}
                fill="var(--surface-2)"
                stroke={image[rule] ? C.faint : C.orange}
                strokeWidth={image[rule] ? 1 : 3}
              />
              {image.star ? (
                <path d={starPath(cx, cy, 19)} fill={C.amber} />
              ) : (
                <path d={`M${cx + 4},${cy - 17} a17,17 0 1 0 12,24 a14,14 0 0 1 -12,-24 Z`} fill={C.violet} />
              )}
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
