import { useState } from 'react'
import { Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const FORMATS = [
  { name: 'FP32', e: 8, m: 23, max: 3.4e38 },
  { name: 'BF16', e: 8, m: 7, max: 3.39e38 },
  { name: 'FP16', e: 5, m: 10, max: 65504 },
  { name: 'FP8 E4M3', e: 4, m: 3, max: 448 },
  { name: 'FP8 E5M2', e: 5, m: 2, max: 57344 },
  { name: 'FP4 E2M1', e: 2, m: 1, max: 6 },
]

const W = 460
const NAME = 78
const BIT = 11.5
const ROW = 40

function round(x: number, e: number, m: number, max: number) {
  const bias = 2 ** (e - 1) - 1
  const exp = Math.max(Math.floor(Math.log2(x)), 1 - bias)
  const step = 2 ** (exp - m)
  const q = Math.round(x / step) * step
  return q > max ? Infinity : q
}

const show = (v: number) =>
  v === Infinity ? 'overflow' : v === 0 ? '0 (underflow)' : v >= 1e4 || v < 1e-3 ? v.toExponential(3) : String(Number(v.toPrecision(5)))

export function FormatsViz() {
  const [logX, setLogX] = useState(-0.52)
  const x = 10 ** logX
  const rows = FORMATS.map((f) => {
    const q = round(x, f.e, f.m, f.max)
    return { ...f, q, error: q === Infinity ? Infinity : Math.abs(q - x) / x }
  })
  const bits = (f: (typeof FORMATS)[number]) => [C.rose, ...Array(f.e).fill(C.blue), ...Array(f.m).fill(C.orange)]

  return (
    <Figure
      caption="Each row is one number format: one sign bit (rose), exponent bits (blue) that set the range, and mantissa bits (orange) that set the precision. Slide the value and see what each format actually stores. Formats with few exponent bits overflow or round to zero; formats with few mantissa bits round coarsely everywhere."
      controls={
        <>
          <Formula>{'x = (-1)^s \\cdot 2^{e - \\text{bias}} \\cdot 1.m'}</Formula>
          <Slider label="\log_{10} x" value={logX} onChange={setLogX} min={-9} max={6} step={0.01} digits={2} color={C.blue} />
          <Readout label="x" value={show(x)} />
          {rows.slice(1).map((r) => (
            <Readout
              key={r.name}
              label={`\\text{${r.name} error}`}
              value={r.error === Infinity ? '∞' : r.q === 0 ? '100%' : `${(r.error * 100).toPrecision(2)}%`}
              color={r.error > 0.1 ? C.rose : C.muted}
            />
          ))}
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${FORMATS.length * ROW + 4}`}>
        {rows.map((r, i) => {
          const y = i * ROW + 4
          return (
            <g key={r.name}>
              <text className="viz-word" x={0} y={y + 12} fill={C.ink}>
                {r.name}
              </text>
              <text className="viz-text" x={0} y={y + 27}>
                {`${1 + r.e + r.m} bits`}
              </text>
              {bits(r).map((color, b) => (
                <rect key={b} x={NAME + b * BIT} y={y} width={BIT - 2} height={14} rx={2} fill={color} />
              ))}
              <text className="bar-value" x={NAME} y={y + 30} style={r.q === Infinity || r.q === 0 ? { fill: C.rose } : undefined}>
                {show(r.q)}
              </text>
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
