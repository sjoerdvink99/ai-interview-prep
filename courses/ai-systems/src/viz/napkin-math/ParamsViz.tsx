import { useState } from 'react'
import { fmtCount } from '@core/lib/math'
import { MODELS } from '../../lib/hardware'
import { Divider, Figure, Formula, Readout, Segmented, Slider, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const W = 460
const H = 150

export function ParamsViz() {
  const [preset, setPreset] = useState('8B')
  const base = MODELS.find((m) => m.name === preset)!
  const [logD, setLogD] = useState(Math.log2(base.dModel))
  const [layers, setLayers] = useState(base.layers)
  const [kvHeads, setKvHeads] = useState(base.kvHeads)
  const [tied, setTied] = useState(false)

  const choose = (name: string) => {
    const m = MODELS.find((x) => x.name === name)!
    setPreset(name)
    setLogD(Math.log2(m.dModel))
    setLayers(m.layers)
    setKvHeads(m.kvHeads)
  }

  const d = 2 ** logD
  const headDim = 128
  const heads = d / headDim
  const kv = Math.min(kvHeads, heads)
  const dFF = Math.round((3.5 * d) / 256) * 256
  const attention = layers * (2 * d * d + 2 * d * kv * headDim)
  const mlp = layers * 3 * d * dFF
  const embed = base.vocab * d * (tied ? 1 : 2)
  const total = attention + mlp + embed
  const parts = [
    { name: 'attention', value: attention, color: C.blue },
    { name: 'MLP', value: mlp, color: C.violet },
    { name: 'embeddings', value: embed, color: C.muted },
  ]
  const offsets = parts.map((_, i) => parts.slice(0, i).reduce((s, p) => s + p.value, 0))

  return (
    <Figure
      caption="The bar is one model’s parameter count, split into attention, MLP and embedding matrices. Pick a preset, then change the width, depth and number of key/value heads. Width enters squared, depth linearly, and the vocabulary only matters for small models."
      controls={
        <>
          <Formula>{'N \\approx L\\,(2d^2 + 2d\\,d_{kv} + 3d\\,d_{ff}) + 2Vd'}</Formula>
          <Segmented options={MODELS.map((m) => m.name)} value={preset} onChange={choose} />
          <Slider label="\log_2 d" value={logD} onChange={setLogD} min={10} max={14} step={1} digits={0} color={C.blue} />
          <Slider label="L \text{ (layers)}" value={layers} onChange={setLayers} min={4} max={128} step={4} digits={0} color={C.blue} />
          <Slider
            label="h_{kv} \text{ (KV heads)}"
            value={kvHeads}
            onChange={setKvHeads}
            min={1}
            max={64}
            step={1}
            digits={0}
            color={C.blue}
          />
          <Toggle label="Tie input and output embeddings" checked={tied} onChange={setTied} />
          <Divider />
          <Readout label="d,\ d_{ff}" value={`${d}, ${dFF}`} />
          <Readout label="12 L d^2" value={fmtCount(12 * layers * d * d)} color={C.muted} />
          <Readout label="N" value={fmtCount(total)} color={C.ink} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        {parts.map((p, i) => {
          const x = (offsets[i] / total) * W
          const w = (p.value / total) * W
          return (
            <g key={p.name}>
              <rect x={x} y={30} width={Math.max(0, w - 2)} height={44} rx={5} fill={p.color} />
              {w > 60 && (
                <>
                  <text className="viz-word" x={x + 8} y={100} fill={p.color}>
                    {p.name}
                  </text>
                  <text className="bar-value" x={x + 8} y={118}>
                    {fmtCount(p.value)} · {Math.round((p.value / total) * 100)}%
                  </text>
                </>
              )}
            </g>
          )
        })}
        <text className="viz-text" x={0} y={16}>
          {`${fmtCount(total)} parameters · ${layers} layers × ${fmtCount((attention + mlp) / layers)} per layer`}
        </text>
      </svg>
    </Figure>
  )
}
