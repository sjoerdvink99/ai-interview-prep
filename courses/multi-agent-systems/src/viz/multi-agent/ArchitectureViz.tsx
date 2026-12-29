import { useState } from 'react'
import { fmt, range } from '@core/lib/math'
import { Bars } from '@core/viz/Bars'
import { Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type Arch = 'single' | 'orchestrator' | 'pipeline' | 'debate'

const ARCHS: { value: Arch; label: string }[] = [
  { value: 'single', label: 'Single' },
  { value: 'orchestrator', label: 'Workers' },
  { value: 'pipeline', label: 'Pipeline' },
  { value: 'debate', label: 'Debate' },
]

const ERR = 0.04
const HANDOFF_ERR = 0.04
const BRIEF = 1
const GROWTH = 0.2
const W = 460
const H = 170

function evaluate(arch: Arch, n: number, coupled: number) {
  if (arch === 'single') return { time: n, tokens: n + (GROWTH * n * (n - 1)) / 2, success: (1 - ERR) ** n }
  if (arch === 'orchestrator')
    return { time: 2 + coupled, tokens: 2 + n * (1 + BRIEF) + 0.5 * coupled, success: (1 - ERR) ** n * (1 - HANDOFF_ERR) ** coupled }
  if (arch === 'pipeline') return { time: n, tokens: n * (1 + BRIEF / 2), success: (1 - ERR) ** n * (1 - HANDOFF_ERR) ** (n - 1) }
  const vote = 3 * ERR ** 2 - 2 * ERR ** 3
  return { time: n + 1, tokens: 3 * (n + (GROWTH * n * (n - 1)) / 2) + 3, success: (1 - vote) ** n }
}

function Node({ x, y, label, color = C.aqua, r = 15 }: { x: number; y: number; label: string; color?: string; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={color} fillOpacity={0.18} stroke={color} strokeWidth={1.5} />
      <text className="viz-word" x={x} y={y + 4} textAnchor="middle" fill="var(--ink)">
        {label}
      </text>
    </g>
  )
}

const Edge = ({
  x1,
  y1,
  x2,
  y2,
  color = C.faint,
  dashed,
}: {
  x1: number
  y1: number
  x2: number
  y2: number
  color?: string
  dashed?: boolean
}) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={1.5} strokeDasharray={dashed ? '4 3' : undefined} />

function Diagram({ arch, n, coupled }: { arch: Arch; n: number; coupled: number }) {
  const xs = range(n).map((i) => 40 + ((W - 80) * i) / Math.max(1, n - 1))
  if (arch === 'single')
    return (
      <>
        <Node x={W / 2} y={40} label="agent" r={26} />
        {xs.map((x, i) => (
          <g key={i}>
            <Edge x1={W / 2} y1={66} x2={x} y2={128} />
            <rect x={x - 14} y={128} width={28} height={22} rx={5} fill={C.aqua} fillOpacity={0.12 + (0.5 * i) / n} />
            <text className="viz-text" x={x} y={143} textAnchor="middle">
              {i + 1}
            </text>
          </g>
        ))}
      </>
    )
  if (arch === 'orchestrator')
    return (
      <>
        {xs.map((x, i) => (
          <Edge key={i} x1={W / 2} y1={40} x2={x} y2={130} />
        ))}
        {xs.slice(1, coupled + 1).map((x, i) => (
          <path
            key={i}
            d={`M${xs[i]},${148} Q${(xs[i] + x) / 2},${168} ${x},${148}`}
            fill="none"
            stroke={C.violet}
            strokeWidth={1.5}
            strokeDasharray="4 3"
          />
        ))}
        <Node x={W / 2} y={34} label="orch" r={22} />
        {xs.map((x, i) => (
          <Node key={i} x={x} y={130} label={`w${i + 1}`} />
        ))}
      </>
    )
  if (arch === 'pipeline')
    return (
      <>
        {xs.slice(1).map((x, i) => (
          <Edge key={i} x1={xs[i]} y1={H / 2} x2={x} y2={H / 2} color={C.violet} />
        ))}
        {xs.map((x, i) => (
          <Node key={i} x={x} y={H / 2} label={`s${i + 1}`} />
        ))}
      </>
    )
  const agents = [
    [W / 2 - 110, 50],
    [W / 2, 30],
    [W / 2 + 110, 50],
  ]
  return (
    <>
      {agents.map(([x, y], i) => (
        <g key={i}>
          <Edge x1={x} y1={y} x2={agents[(i + 1) % 3][0]} y2={agents[(i + 1) % 3][1]} color={C.violet} dashed />
          <Edge x1={x} y1={y} x2={W / 2} y2={135} />
        </g>
      ))}
      {agents.map(([x, y], i) => (
        <Node key={i} x={x} y={y} label={`a${i + 1}`} />
      ))}
      <Node x={W / 2} y={135} label="judge" r={22} color={C.ink} />
    </>
  )
}

export function ArchitectureViz() {
  const [arch, setArch] = useState<Arch>('orchestrator')
  const [n, setN] = useState(6)
  const [coupling, setCoupling] = useState(0.2)

  const coupled = Math.round(coupling * (n - 1))
  const all = ARCHS.map((a) => evaluate(a.value, n, coupled))
  const current = all[ARCHS.findIndex((a) => a.value === arch)]
  const single = all[0]
  const index = ARCHS.findIndex((a) => a.value === arch)
  const labels = ARCHS.map((a) => a.label)

  return (
    <Figure
      caption="A task made of n subtasks, run four ways. Coupling is the share of subtasks that need the previous one's result (dashed violet arcs): they cannot run in parallel and every one is a handoff where information can be lost. Time and tokens are in units of one subtask; each subtask fails with 4% probability and each handoff with 4%."
      controls={
        <>
          <Segmented options={ARCHS} value={arch} onChange={setArch} />
          <Slider label="\text{subtasks } n" value={n} onChange={setN} min={2} max={8} step={1} digits={0} color={C.aqua} />
          <Slider
            label="\text{coupling } c"
            value={coupling}
            onChange={setCoupling}
            min={0}
            max={1}
            step={0.05}
            digits={2}
            color={C.violet}
          />
          <Divider />
          <Readout label="\text{wall-clock}" value={fmt(current.time, 1)} color={C.blue} />
          <Readout label="\text{tokens}" value={fmt(current.tokens, 1)} color={C.amber} />
          <Readout label="\text{tokens vs single}" value={`${fmt(current.tokens / single.tokens, 1)}×`} />
          <Readout label="P(\text{success})" value={fmt(current.success)} color={C.aqua} />
        </>
      }
    >
      <div className="figure-stack">
        <svg viewBox={`0 0 ${W} ${H}`}>
          <Diagram arch={arch} n={n} coupled={coupled} />
        </svg>
        <div className="panels">
          <Bars
            title="wall-clock"
            values={all.map((a) => a.time)}
            labels={labels}
            domain={[0, 10]}
            color={C.blue}
            highlight={index}
            digits={1}
            height={150}
            width={220}
          />
          <Bars
            title="tokens"
            values={all.map((a) => a.tokens)}
            labels={labels}
            domain={[0, 50]}
            color={C.amber}
            highlight={index}
            digits={0}
            height={150}
            width={220}
          />
        </div>
      </div>
    </Figure>
  )
}
