import { useState } from 'react'
import { range, seeded } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const THREADS = 32
const SECTORS = 32
const WORDS = 8
const W = 460
const CELL = W / SECTORS
const MODES = ['stride 1', 'stride 2', 'stride 4', 'stride 8', 'random'] as const
type Mode = (typeof MODES)[number]

const rand = seeded(11)
const RANDOM = range(THREADS).map(() => Math.floor(rand() * SECTORS * WORDS))

const addressOf = (mode: Mode, t: number) => (mode === 'random' ? RANDOM[t] : t * Number(mode.split(' ')[1]))

export function CoalescingViz() {
  const [mode, setMode] = useState<Mode>('stride 1')
  const words = range(THREADS).map((t) => addressOf(mode, t))
  const touched = new Set(words.map((w) => Math.floor(w / WORDS)))
  const fetched = touched.size * 32
  const wx = (w: number) => (w / WORDS) * CELL + CELL / (2 * WORDS)

  return (
    <Figure
      caption="Top: the 32 threads of one warp, each loading one 4-byte float. Bottom: memory, cut into 32-byte sectors, the smallest unit the memory system moves. Orange sectors are fetched. Neighboring threads reading neighboring addresses share sectors; strided or scattered reads drag in bytes nobody asked for."
      controls={
        <>
          <Formula>{'\\text{efficiency} = \\frac{\\text{bytes used}}{\\text{bytes fetched}}'}</Formula>
          <Segmented options={MODES} value={mode} onChange={setMode} />
          <Divider />
          <Readout label="\text{sectors fetched}" value={touched.size} color={C.orange} />
          <Readout label="\text{bytes fetched}" value={fetched} />
          <Readout label="\text{bytes used}" value={THREADS * 4} />
          <Readout label="\text{efficiency}" value={`${Math.round(((THREADS * 4) / fetched) * 100)}%`} color={C.blue} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} 200`}>
        <text className="viz-text" x={0} y={12}>
          warp (32 threads)
        </text>
        {range(THREADS).map((t) => (
          <rect key={t} x={t * CELL + 2} y={20} width={CELL - 4} height={CELL - 4} rx={3} fill={C.blue} />
        ))}
        {words.map((w, t) => (
          <line
            key={t}
            x1={t * CELL + CELL / 2}
            y1={20 + CELL - 4}
            x2={wx(w)}
            y2={150}
            stroke={C.blue}
            strokeOpacity={0.45}
            strokeWidth={1.2}
          />
        ))}
        {range(SECTORS).map((s) => (
          <rect
            key={s}
            x={s * CELL + 1}
            y={150}
            width={CELL - 2}
            height={22}
            rx={3}
            fill={touched.has(s) ? C.orange : 'none'}
            fillOpacity={touched.has(s) ? 0.85 : 1}
            stroke={touched.has(s) ? C.orange : C.faint}
          />
        ))}
        <text className="viz-text" x={0} y={192}>
          memory: 32 sectors of 32 bytes (8 floats each)
        </text>
      </svg>
    </Figure>
  )
}
