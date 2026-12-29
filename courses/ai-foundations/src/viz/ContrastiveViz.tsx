import { useState } from 'react'
import { fmt, fromAngle, softmax, type Vec } from '@core/lib/math'
import { Figure, Readout, Slider } from '@core/viz/Figure'
import { Arrow, C, Path, Plane } from '@core/viz/Plane'

const PAIRS = [
  { image: '🐶', caption: 'a dog', target: 40, imageStart: 200, textStart: 300 },
  { image: '🚗', caption: 'a car', target: 130, imageStart: 20, textStart: 215 },
  { image: '🌳', caption: 'a tree', target: 220, imageStart: 330, textStart: 60 },
  { image: '🍕', caption: 'a pizza', target: 310, imageStart: 110, textStart: 160 },
]
const SHARPNESS = 5
const CELL = 58

const toward = (start: number, target: number, t: number) => {
  const gap = ((target - start + 540) % 360) - 180
  return ((start + gap * t) * Math.PI) / 180
}

export function ContrastiveViz() {
  const [progress, setProgress] = useState(0)
  const t = progress / 100
  const images = PAIRS.map((p) => fromAngle(toward(p.imageStart, p.target - 6, t)))
  const texts = PAIRS.map((p) => fromAngle(toward(p.textStart, p.target + 6, t)))
  const similarity = images.map((a) => texts.map((b) => a[0] * b[0] + a[1] * b[1]))
  const matches = similarity.map((row, i) => softmax(row.map((s) => s * SHARPNESS))[i])
  const loss = -matches.reduce((sum, p) => sum + Math.log(p), 0) / PAIRS.length

  return (
    <Figure
      caption="Left: four images (blue) and four captions (orange) as arrows in one shared space. Right: the similarity of every image with every caption. Slide the training from start to end. The matching pairs, on the diagonal, find each other. The positions are a hand-made toy."
      controls={
        <>
          <Slider label="\text{training (\%)}" value={progress} onChange={setProgress} min={0} max={100} step={1} digits={0} />
          <Readout label="\text{right caption gets}" value={fmt(matches.reduce((s, p) => s + p, 0) / PAIRS.length)} color={C.blue} />
          <Readout label="\text{loss}" value={fmt(loss)} />
        </>
      }
    >
      <div className="panels">
        <Plane x={[-1.4, 1.4]} y={[-1.4, 1.4]} width={260} grid={false} axes={false}>
          <Path points={Array.from({ length: 73 }, (_, i): Vec => fromAngle((i * Math.PI) / 36))} color={C.faint} width={1} dashed />
          {PAIRS.map((pair, i) => (
            <g key={pair.caption}>
              <Arrow to={images[i]} color={C.blue} label={pair.image} width={2} />
              <Arrow to={[texts[i][0] * 0.8, texts[i][1] * 0.8]} color={C.orange} width={2} />
            </g>
          ))}
        </Plane>
        <svg viewBox={`0 0 ${34 + CELL * 4} ${28 + CELL * 4}`}>
          {PAIRS.map((pair, i) => (
            <g key={pair.caption}>
              <text x={34 + CELL * (i + 0.5)} y={16} textAnchor="middle" fontSize={11} fill={C.orange}>
                {pair.caption}
              </text>
              <text x={14} y={28 + CELL * (i + 0.5) + 6} textAnchor="middle" fontSize={18}>
                {pair.image}
              </text>
              {similarity[i].map((value, j) => (
                <g key={j}>
                  <rect
                    x={34 + CELL * j}
                    y={28 + CELL * i}
                    width={CELL - 3}
                    height={CELL - 3}
                    rx={6}
                    fill={`color-mix(in srgb, var(--c1) ${Math.round(Math.max(0, value) * 75)}%, var(--surface-2))`}
                    stroke={i === j ? C.blue : 'none'}
                    strokeWidth={2}
                  />
                  <text x={34 + CELL * (j + 0.5) - 1} y={28 + CELL * (i + 0.5) + 3} textAnchor="middle" className="bar-value">
                    {fmt(value, 1)}
                  </text>
                </g>
              ))}
            </g>
          ))}
        </svg>
      </div>
    </Figure>
  )
}
