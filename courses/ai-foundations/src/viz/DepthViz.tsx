import { useState } from 'react'
import { clamp, range } from '@core/lib/math'
import { gradientSizes } from '../lib/training'
import { Figure, Readout, Segmented, Slider, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const [W, H, LEFT, TOP, BOTTOM] = [460, 290, 54, 24, 40]
const DECADES = 10
const scaleY = (value: number) => TOP + ((1 - clamp(Math.log10(value), -DECADES, 1)) / (DECADES + 1)) * (H - TOP - BOTTOM)

const describe = (value: number) =>
  value >= 0.01
    ? value.toFixed(2)
    : value.toExponential(0).replace(/e-(\d+)/, (_, digits: string) => ` × 10⁻${[...digits].map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]).join('')}`)

export function DepthViz() {
  const [depth, setDepth] = useState(12)
  const [activation, setActivation] = useState<'sigmoid' | 'relu'>('sigmoid')
  const [skip, setSkip] = useState(false)
  const sizes = gradientSizes({ depth, activation, skip })
  const slot = (W - LEFT) / depth

  return (
    <Figure
      caption="Each bar is one layer of a small random network, 24 neurons wide. Its height is the size of the learning signal that reaches that layer, compared with the signal at the output. The scale is logarithmic, so every line down is 100 times smaller."
      controls={
        <>
          <Slider label="\text{layers}" value={depth} onChange={setDepth} min={2} max={30} step={1} digits={0} />
          <Segmented options={['sigmoid', 'relu'] as const} value={activation} onChange={setActivation} />
          <Toggle label="Add skip connections" checked={skip} onChange={setSkip} />
          <Readout label="\text{signal at layer 1}" value={describe(sizes[0])} color={C.blue} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        {range(6).map((i) => {
          const value = 10 ** (-2 * i)
          return (
            <g key={i}>
              <line x1={LEFT} x2={W} y1={scaleY(value)} y2={scaleY(value)} stroke="var(--grid)" />
              <text x={LEFT - 8} y={scaleY(value) + 4} textAnchor="end" className="viz-text">
                {i ? (
                  <>
                    10<tspan dy={-4} fontSize={9}>{`−${2 * i}`}</tspan>
                  </>
                ) : (
                  '1'
                )}
              </text>
            </g>
          )
        })}
        {sizes.map((size, i) => (
          <rect
            key={i}
            x={LEFT + slot * (i + 0.15)}
            width={slot * 0.7}
            y={scaleY(size)}
            height={Math.max(2, H - BOTTOM - scaleY(size))}
            rx={Math.min(4, slot * 0.2)}
            fill={C.blue}
          />
        ))}
        <text x={LEFT + 2} y={H - 18} className="viz-text">
          first layer
        </text>
        <text x={W} y={H - 18} textAnchor="end" className="viz-text">
          last layer
        </text>
        <text x={(W + LEFT) / 2} y={H - 18} textAnchor="middle" className="viz-text" style={{ fill: C.orange }}>
          ← the signal travels this way
        </text>
      </svg>
    </Figure>
  )
}
