import { useState } from 'react'
import { fmt, range } from '@core/lib/math'
import { ControlLabel, Figure, Formula, Readout } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const N = 9
const K = 3
const M = N - K + 1
const CELL = 18
const KCELL = 24

const KERNELS = {
  'vertical edge': [-1, 0, 1, -1, 0, 1, -1, 0, 1],
  'horizontal edge': [-1, -1, -1, 0, 0, 0, 1, 1, 1],
  blur: Array(9).fill(1 / 9),
  sharpen: [0, -1, 0, -1, 5, -1, 0, -1, 0],
}

type Kernel = keyof typeof KERNELS

const START: number[] = range(N * N).map((k) => {
  const [r, c] = [Math.floor(k / N), k % N]
  return c >= 2 && c <= 5 && r >= 2 && r <= 6 ? 1 : 0
})

const fill = (v: number, max: number) =>
  v === 0
    ? 'var(--surface-2)'
    : `color-mix(in srgb, ${v > 0 ? 'var(--c1)' : 'var(--c2)'} ${Math.round(15 + 75 * Math.min(1, Math.abs(v) / (max || 1)))}%, var(--surface))`

export function ConvViz() {
  const [image, setImage] = useState(START)
  const [kernel, setKernel] = useState<Kernel>('vertical edge')
  const [focus, setFocus] = useState<[number, number]>([2, 1])
  const w = KERNELS[kernel]
  const out = range(M * M).map((k) => {
    const [r, c] = [Math.floor(k / M), k % M]
    return range(K * K).reduce((s, q) => s + w[q] * image[(r + Math.floor(q / K)) * N + c + (q % K)], 0)
  })
  const max = Math.max(...out.map(Math.abs))
  const [fr, fc] = focus
  const terms = range(K * K).map((q) => [w[q], image[(fr + Math.floor(q / K)) * N + fc + (q % K)]])
  const value = out[fr * M + fc]
  const digits = kernel === 'blur' ? 2 : 0
  const shown = terms.filter(([, x]) => x !== 0).map(([wq]) => fmt(wq, digits))
  const [ox, kx] = [0, N * CELL + 34]
  const oy = kx + K * KCELL + 34

  return (
    <Figure
      caption="Click pixels to draw (black = 1, empty = 0). Hover any cell of the feature map: its value is the dot product of the kernel with the 3×3 patch outlined in aqua. Blue outputs are positive, orange negative, gray zero. The same 9 weights are reused at every position."
      controls={
        <>
          <div className="chip-row">
            {(Object.keys(KERNELS) as Kernel[]).map((k) => (
              <button key={k} className="chip" aria-pressed={k === kernel} onClick={() => setKernel(k)}>
                {k}
              </button>
            ))}
          </div>
          <Formula>{'y_{ij} = \\sum_{u,v} w_{uv}\\, x_{i+u,\\,j+v}'}</Formula>
          <Readout
            label={`\\text{output } y_{${fr + 1},${fc + 1}}`}
            value={fmt(value, digits)}
            color={value > 0 ? C.blue : value < 0 ? C.orange : undefined}
          />
          <ControlLabel>Add the kernel weights that sit on lit pixels:</ControlLabel>
          <div className="formula" style={{ fontSize: 13 }}>
            {shown.length ? `${shown.join(' + ').replace(/\+ -/g, '− ')} = ${fmt(value, digits)}` : 'no lit pixels → 0'}
          </div>
          <button className="chip" onClick={() => setImage(Array(N * N).fill(0))}>
            Clear image
          </button>
        </>
      }
    >
      <svg viewBox={`0 0 ${oy + M * CELL} ${N * CELL + 28}`}>
        {image.map((v, k) => (
          <rect
            key={k}
            x={ox + (k % N) * CELL}
            y={Math.floor(k / N) * CELL}
            width={CELL - 1.5}
            height={CELL - 1.5}
            rx={2.5}
            fill={v ? 'var(--ink)' : 'var(--surface-2)'}
            className="clickable"
            onClick={() => setImage(image.map((p, i) => (i === k ? 1 - p : p)))}
          />
        ))}
        <rect
          x={ox + fc * CELL - 2}
          y={fr * CELL - 2}
          width={K * CELL + 2.5}
          height={K * CELL + 2.5}
          rx={4}
          fill="none"
          stroke={C.aqua}
          strokeWidth={2.5}
          pointerEvents="none"
        />
        {w.map((v, q) => (
          <g key={q}>
            <rect
              x={kx + (q % K) * KCELL}
              y={(N * CELL - K * KCELL) / 2 + Math.floor(q / K) * KCELL}
              width={KCELL - 2}
              height={KCELL - 2}
              rx={3}
              fill={fill(v, Math.max(...w.map(Math.abs)))}
            />
            <text
              x={kx + (q % K) * KCELL + KCELL / 2 - 1}
              y={(N * CELL - K * KCELL) / 2 + Math.floor(q / K) * KCELL + KCELL / 2 + 3}
              textAnchor="middle"
              fontSize={kernel === 'blur' ? 7.5 : 10}
              fill="var(--ink)"
            >
              {kernel === 'blur' ? '1/9' : v}
            </text>
          </g>
        ))}
        <text x={kx + (K * KCELL) / 2} y={(N * CELL - K * KCELL) / 2 - 8} textAnchor="middle" className="viz-text">
          kernel w
        </text>
        <text x={kx - 17} y={(N * CELL) / 2 + 5} textAnchor="middle" className="viz-text" fontSize={16}>
          ∗
        </text>
        <text x={oy - 17} y={(N * CELL) / 2 + 5} textAnchor="middle" className="viz-text" fontSize={16}>
          =
        </text>
        {out.map((v, k) => {
          const [r, c] = [Math.floor(k / M), k % M]
          const active = r === fr && c === fc
          return (
            <rect
              key={k}
              x={oy + c * CELL}
              y={CELL + r * CELL}
              width={CELL - 1.5}
              height={CELL - 1.5}
              rx={2.5}
              fill={fill(v, max)}
              stroke={active ? C.aqua : 'none'}
              strokeWidth={2}
              onPointerEnter={() => setFocus([r, c])}
              style={{ cursor: 'crosshair' }}
            />
          )
        })}
        <text x={ox + (N * CELL) / 2} y={N * CELL + 20} textAnchor="middle" className="viz-text">
          input x (9×9)
        </text>
        <text x={oy + (M * CELL) / 2} y={N * CELL + 20} textAnchor="middle" className="viz-text">
          feature map y (7×7)
        </text>
      </svg>
    </Figure>
  )
}
