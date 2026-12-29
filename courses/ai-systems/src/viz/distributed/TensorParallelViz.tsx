import { useState } from 'react'
import { H100, LINKS, MODELS, type Model } from '../../lib/hardware'
import { fmt, range } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const DEGREES = ['1', '2', '4', '8'] as const
const LINK_OPTIONS = ['NVLink', 'InfiniBand'] as const
const TOKENS = 4096
const W = 460

const layerParams = (m: Model) => 2 * m.dModel * m.heads * m.headDim + 2 * m.dModel * m.kvHeads * m.headDim + 3 * m.dModel * m.dFF

interface Box {
  x: number
  y: number
  w: number
  h: number
}

function Split({
  box,
  t,
  axis,
  selected,
  onSelect,
}: {
  box: Box
  t: number
  axis: 'cols' | 'rows'
  selected: number
  onSelect: (g: number) => void
}) {
  return (
    <g>
      {range(t).map((g) => {
        const part =
          axis === 'cols'
            ? { x: box.x + (box.w / t) * g, y: box.y, w: box.w / t, h: box.h }
            : { x: box.x, y: box.y + (box.h / t) * g, w: box.w, h: box.h / t }
        return (
          <rect
            key={g}
            className="clickable"
            x={part.x}
            y={part.y}
            width={part.w}
            height={part.h}
            fill={C.blue}
            opacity={g === selected ? 0.9 : 0.18}
            stroke="var(--surface)"
            strokeWidth={1.5}
            onClick={() => onSelect(g)}
          />
        )
      })}
    </g>
  )
}

function Whole({ box, label, color = C.blue, opacity = 0.9 }: { box: Box; label: string; color?: string; opacity?: number }) {
  return (
    <g>
      <rect x={box.x} y={box.y} width={box.w} height={box.h} fill={color} opacity={opacity} stroke="var(--surface)" strokeWidth={1.5} />
      <text className="viz-label" x={box.x + box.w / 2} y={box.y + box.h + 18} textAnchor="middle" fill={C.ink}>
        {label}
      </text>
    </g>
  )
}

function Caption({ box, children }: { box: Box; children: string }) {
  return (
    <text className="viz-label" x={box.x + box.w / 2} y={box.y + box.h + 18} textAnchor="middle" fill={C.ink}>
      {children}
    </text>
  )
}

function Op({ x, y, children }: { x: number; y: number; children: string }) {
  return (
    <text className="viz-word" x={x} y={y} textAnchor="middle" fill={C.muted}>
      {children}
    </text>
  )
}

export function TensorParallelViz() {
  const [degree, setDegree] = useState<(typeof DEGREES)[number]>('4')
  const [modelName, setModel] = useState('70B')
  const [link, setLink] = useState<(typeof LINK_OPTIONS)[number]>('NVLink')
  const [rawSelected, setSelected] = useState(0)
  const t = Number(degree)
  const selected = Math.min(rawSelected, t - 1)
  const model = MODELS.find((m) => m.name === modelName)!

  const bandwidth = (link === 'NVLink' ? H100.nvlinkGBs / 2 : LINKS.infiniband) * 1e9
  const compute = (2 * layerParams(model) * TOKENS) / (t * H100.bf16TFLOPs * 1e12)
  const comm = t === 1 ? 0 : (2 * ((2 * (t - 1)) / t) * TOKENS * model.dModel * 2) / bandwidth
  const ratio = comm / compute

  const X = { x: 8, y: 30, w: 36, h: 70 }
  const A = { x: 80, y: 30, w: 140, h: 70 }
  const Y1 = { x: 270, y: 30, w: 140, h: 70 }
  const Y2 = { x: 8, y: 160, w: 140, h: 70 }
  const B = { x: 180, y: 145, w: 36, h: 100 }
  const Z = { x: 250, y: 160, w: 36, h: 70 }
  const S = { x: 400, y: 160, w: 36, h: 70 }
  const barTop = 290
  const barScale = 300 / Math.max(compute, comm)

  return (
    <Figure
      caption="The MLP of one transformer layer split across t GPUs. Top: A is split by columns, so each GPU computes its own slice of the hidden layer and applies the activation with no communication. Bottom: B is split by rows, so each GPU produces a full-size but partial output, and one all-reduce (violet) sums them. Click any slice to follow one GPU. The bars compare one layer’s forward matmul time with its two all-reduces (attention and MLP), for 4096 tokens at H100 peak."
      controls={
        <>
          <Formula>{'Z = \\sum_{g} \\sigma(XA_g)\\,B_g'}</Formula>
          <Segmented options={DEGREES.map((d) => ({ value: d, label: `t = ${d}` }))} value={degree} onChange={setDegree} />
          <Segmented options={MODELS.map((m) => m.name)} value={modelName} onChange={setModel} />
          <Segmented options={LINK_OPTIONS} value={link} onChange={setLink} />
          <Divider />
          <Readout label="\text{weights per GPU per layer}" value={`${fmt((2 * layerParams(model)) / t / 1e6, 0)} MB`} />
          <Readout label="t_{\text{compute}}" value={`${fmt(compute * 1e3, 2)} ms`} color={C.blue} />
          <Readout label="t_{\text{all-reduce}}" value={`${fmt(comm * 1e3, 2)} ms`} color={C.violet} />
          <Readout label="\text{comm / compute}" value={`${Math.round(ratio * 100)}%`} color={ratio > 1 ? C.rose : C.ink} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${barTop + 60}`}>
        <text className="viz-text" x={0} y={12}>
          column-parallel: no communication
        </text>
        <Whole box={X} label="X" />
        <Op x={62} y={70}>
          ×
        </Op>
        <Split box={A} t={t} axis="cols" selected={selected} onSelect={setSelected} />
        <Caption box={A}>A</Caption>
        <Op x={245} y={70}>
          σ →
        </Op>
        <Split box={Y1} t={t} axis="cols" selected={selected} onSelect={setSelected} />
        <Caption box={Y1}>Y</Caption>
        <text className="viz-text" x={0} y={138}>
          row-parallel: one all-reduce
        </text>
        <Split box={Y2} t={t} axis="cols" selected={selected} onSelect={setSelected} />
        <Caption box={Y2}>Y</Caption>
        <Op x={164} y={200}>
          ×
        </Op>
        <Split box={B} t={t} axis="rows" selected={selected} onSelect={setSelected} />
        <Caption box={B}>B</Caption>
        <Op x={233} y={200}>
          =
        </Op>
        {range(t)
          .reverse()
          .map((g) => (
            <rect
              key={g}
              x={Z.x + g * 6}
              y={Z.y - g * 6}
              width={Z.w}
              height={Z.h}
              fill={C.blue}
              opacity={g === selected ? 0.9 : 0.25}
              stroke="var(--surface)"
              strokeWidth={1.5}
            />
          ))}
        <Caption box={Z}>{t > 1 ? `Z₁ … Z${'₀₁₂₃₄₅₆₇₈₉'[t]}` : 'Z'}</Caption>
        {t > 1 && (
          <>
            <line x1={Z.x + Z.w + 6 * t + 6} x2={S.x - 10} y1={Z.y + Z.h / 2} y2={Z.y + Z.h / 2} stroke={C.violet} strokeWidth={3} />
            <path d={`M${S.x - 4},${Z.y + Z.h / 2} l-10,-6 v12 Z`} fill={C.violet} />
            <Op x={(Z.x + Z.w + S.x) / 2 + 3 * t} y={Z.y + Z.h / 2 - 10}>
              all-reduce
            </Op>
            <Whole box={S} label="Z" />
          </>
        )}
        {[
          { name: 'compute', value: compute, color: C.blue },
          { name: 'all-reduce', value: comm, color: C.violet },
        ].map((b, i) => (
          <g key={b.name}>
            <text className="bar-label" x={0} y={barTop + i * 26 + 13}>
              {b.name}
            </text>
            <rect x={80} y={barTop + i * 26} width={Math.max(b.value * barScale, 1)} height={18} rx={3} fill={b.color} />
            <text className="bar-value" x={86 + b.value * barScale} y={barTop + i * 26 + 13}>
              {`${fmt(b.value * 1e3, 2)} ms`}
            </text>
          </g>
        ))}
      </svg>
    </Figure>
  )
}
