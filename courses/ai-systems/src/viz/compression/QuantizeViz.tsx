import { useState } from 'react'
import { fmt, gaussianSampler, range } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Segmented, Slider, Toggle } from '@core/viz/Figure'
import { C, Dot, Path, Plane, Segment } from '@core/viz/Plane'

const N = 16
const sample = gaussianSampler(5)
const BASE = range(N).map(() => 0.7 * sample())
const SCHEMES = ['absmax', 'zero-point'] as const
const GROUPS = ['per-tensor', 'groups of 4'] as const

function quantizer(xs: number[], bits: number, scheme: (typeof SCHEMES)[number]) {
  if (scheme === 'absmax') {
    const qmax = 2 ** (bits - 1) - 1
    const s = Math.max(...xs.map(Math.abs)) / qmax || 1
    return {
      s,
      levels: range(2 * qmax + 1).map((k) => s * (k - qmax)),
      q: (x: number) => s * Math.max(-qmax, Math.min(qmax, Math.round(x / s))),
    }
  }
  const qmax = 2 ** bits - 1
  const [lo, hi] = [Math.min(...xs, 0), Math.max(...xs, 0)]
  const s = (hi - lo) / qmax || 1
  const z = Math.round(-lo / s)
  return {
    s,
    levels: range(qmax + 1).map((k) => s * (k - z)),
    q: (x: number) => s * (Math.max(0, Math.min(qmax, Math.round(x / s) + z)) - z),
  }
}

export function QuantizeViz() {
  const [bits, setBits] = useState(3)
  const [scheme, setScheme] = useState<(typeof SCHEMES)[number]>('absmax')
  const [grouping, setGrouping] = useState<(typeof GROUPS)[number]>('per-tensor')
  const [outlier, setOutlier] = useState(true)

  const xs = BASE.map((x, i) => (outlier && i === 5 ? 3.6 : x))
  const size = grouping === 'per-tensor' ? N : 4
  const groups = range(N / size).map((g) => {
    const idx = range(size).map((i) => g * size + i)
    return {
      idx,
      ...quantizer(
        idx.map((i) => xs[i]),
        bits,
        scheme,
      ),
    }
  })
  const quantized = groups.flatMap((g) => g.idx.map((i) => g.q(xs[i])))
  const errors = xs.map((x, i) => Math.abs(x - quantized[i]))
  const overhead = (scheme === 'absmax' ? 16 : 16 + bits) / size

  return (
    <Figure
      caption="Sixteen weights (grey) and their quantized values (orange). The horizontal lines are the values each group can represent. One scale has to cover the largest weight in its group, so a single outlier stretches the grid and every small weight in that group gets rounded harshly. Smaller groups confine the damage."
      controls={
        <>
          <Formula>{'\\hat{x} = s \\cdot \\mathrm{round}(x / s)'}</Formula>
          <Slider label="\text{bits } b" value={bits} onChange={setBits} min={2} max={8} step={1} digits={0} color={C.orange} />
          <Segmented options={SCHEMES} value={scheme} onChange={setScheme} />
          <Segmented options={GROUPS} value={grouping} onChange={setGrouping} />
          <Toggle label="Include an outlier weight" checked={outlier} onChange={setOutlier} />
          <Divider />
          <Readout label="\text{levels } 2^b" value={2 ** bits} />
          <Readout label="s \text{ (group 1)}" value={fmt(groups[0].s, 3)} />
          <Readout label="\text{mean } |x - \hat{x}|" value={fmt(errors.reduce((a, e) => a + e, 0) / N, 3)} color={C.rose} />
          <Readout label="\text{max } |x - \hat{x}|" value={fmt(Math.max(...errors), 3)} color={C.rose} />
          <Readout label="\text{bits per weight}" value={fmt(bits + overhead, 2)} color={C.orange} />
        </>
      }
    >
      <Plane x={[-0.6, N - 0.4]} y={[-4, 4]} width={460} height={260} grid={false}>
        {groups.map((g) =>
          g.levels.length <= 32
            ? g.levels.map((l) => (
                <Path
                  key={`${g.idx[0]}-${l}`}
                  points={[
                    [g.idx[0] - 0.45, l],
                    [g.idx[size - 1] + 0.45, l],
                  ]}
                  color={C.faint}
                  width={1}
                />
              ))
            : null,
        )}
        {xs.map((x, i) => (
          <g key={i}>
            <Segment from={[i, x]} to={[i, quantized[i]]} color={C.rose} width={2} dashed={false} />
            <Dot at={[i, x]} color={C.muted} r={4} />
            <Dot at={[i, quantized[i]]} color={C.orange} r={4.5} />
          </g>
        ))}
      </Plane>
    </Figure>
  )
}
