import { useState } from 'react'
import { ControlLabel, Divider, Figure, Readout } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const SUPPLIERS = ['many', 'a few', 'one dominant', 'only one']

interface Stage {
  id: string
  name: string
  sub: string
  x: number
  y: number
  what: string
  who: string
  suppliers: number
  lead: string
  scarce: boolean
}

const STAGES: Stage[] = [
  {
    id: 'tools',
    name: 'EUV machines',
    sub: 'print the chips',
    x: 4,
    y: 14,
    what: 'Machines that print the smallest patterns on a chip with extreme ultraviolet light.',
    who: 'ASML in the Netherlands makes all of them.',
    suppliers: 3,
    lead: 'a year or more',
    scarce: false,
  },
  {
    id: 'materials',
    name: 'Materials',
    sub: 'silicon, metals',
    x: 126,
    y: 14,
    what: 'Very pure silicon, gases such as helium and neon, and metals such as copper, gallium and germanium.',
    who: 'China refines most of several small metals and began to control exports of gallium in 2023.',
    suppliers: 2,
    lead: 'months',
    scarce: false,
  },
  {
    id: 'foundry',
    name: 'Chip factory',
    sub: 'GPU dies',
    x: 4,
    y: 98,
    what: 'Turns silicon wafers into GPU dies in hundreds of steps.',
    who: 'TSMC in Taiwan makes most AI chips. Samsung and Intel follow at a distance.',
    suppliers: 2,
    lead: '3 to 5 months per wafer',
    scarce: true,
  },
  {
    id: 'memory',
    name: 'Memory',
    sub: 'HBM stacks',
    x: 248,
    y: 98,
    what: 'Memory chips stacked a dozen high, so they can feed the GPU fast enough.',
    who: 'SK hynix, Samsung and Micron. In 2026 there was not enough of it.',
    suppliers: 1,
    lead: 'many months',
    scarce: true,
  },
  {
    id: 'packaging',
    name: 'Packaging',
    sub: 'joins them',
    x: 126,
    y: 182,
    what: 'Puts GPU dies and memory side by side on one interposer.',
    who: 'Mostly TSMC, with partners adding capacity. It could not meet demand from 2023 to 2025.',
    suppliers: 2,
    lead: 'months to expand',
    scarce: true,
  },
  {
    id: 'assembly',
    name: 'Assembly',
    sub: 'servers, racks',
    x: 248,
    y: 182,
    what: 'Builds and tests boards, servers and whole racks.',
    who: 'Several contract manufacturers and server makers.',
    suppliers: 0,
    lead: 'weeks',
    scarce: false,
  },
  {
    id: 'power',
    name: 'Power gear',
    sub: 'transformers',
    x: 126,
    y: 266,
    what: 'Large transformers, switchgear and gas turbines that feed the site.',
    who: 'A handful of large manufacturers, with orders that stretch years ahead.',
    suppliers: 1,
    lead: 'several years',
    scarce: true,
  },
  {
    id: 'site',
    name: 'Data center',
    sub: 'and its grid',
    x: 248,
    y: 266,
    what: 'The building, the cooling and a grid connection that is large enough.',
    who: 'Many builders. Building takes 1 to 2 years. A grid connection takes 3 to 7 years in many regions.',
    suppliers: 0,
    lead: '1 to 7 years',
    scarce: true,
  },
]

const EDGES = [
  ['tools', 'foundry'],
  ['materials', 'foundry'],
  ['materials', 'memory'],
  ['foundry', 'packaging'],
  ['memory', 'packaging'],
  ['packaging', 'assembly'],
  ['assembly', 'site'],
  ['power', 'site'],
] as const

const WIDTH = 108
const HEIGHT = 46
const find = (id: string) => STAGES.find((s) => s.id === id)!

const line = (from: Stage, to: Stage) => {
  const [dx, dy] = [to.x - from.x, to.y - from.y]
  const [ax, ay] = [from.x + WIDTH / 2, from.y + HEIGHT / 2]
  const t = Math.min(dx ? WIDTH / 2 / Math.abs(dx) : Infinity, dy ? HEIGHT / 2 / Math.abs(dy) : Infinity)
  return { x1: ax + dx * t, y1: ay + dy * t, x2: ax + dx * (1 - t), y2: ay + dy * (1 - t) }
}

export function SupplyChainViz() {
  const [selected, setSelected] = useState('packaging')
  const stage = find(selected)

  return (
    <Figure
      caption="From raw material to a running rack. Rose boxes have recently limited how fast AI capacity could grow. Click a box."
      controls={
        <>
          <ControlLabel>{stage.name}</ControlLabel>
          <span>{stage.what}</span>
          <span>{stage.who}</span>
          <Divider />
          <Readout label="suppliers" value={SUPPLIERS[stage.suppliers]} />
          <Readout label="waiting time" value={stage.lead} />
          <Readout label="recently scarce" value={stage.scarce ? 'yes' : 'no'} color={stage.scarce ? C.rose : C.muted} />
        </>
      }
    >
      <svg viewBox="0 0 360 320">
        <defs>
          <marker id="supply-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0 0L10 5L0 10Z" fill={C.muted} />
          </marker>
        </defs>
        {EDGES.map(([from, to]) => (
          <line key={from + to} {...line(find(from), find(to))} stroke={C.muted} strokeWidth={1.5} markerEnd="url(#supply-arrow)" />
        ))}
        {STAGES.map((s) => {
          const active = s.id === selected
          return (
            <g
              key={s.id}
              className="clickable"
              role="button"
              tabIndex={0}
              aria-pressed={active}
              onClick={() => setSelected(s.id)}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' && e.key !== ' ') return
                e.preventDefault()
                setSelected(s.id)
              }}
            >
              <rect
                x={s.x}
                y={s.y}
                width={WIDTH}
                height={HEIGHT}
                rx={8}
                fill={active ? `color-mix(in srgb, ${C.violet} 18%, var(--surface))` : 'var(--surface)'}
                stroke={s.scarce ? C.rose : C.muted}
                strokeWidth={active ? 3 : 1.5}
              />
              <text className="viz-text" x={s.x + WIDTH / 2} y={s.y + 20} textAnchor="middle" fontWeight={700}>
                {s.name}
              </text>
              <text className="viz-text" x={s.x + WIDTH / 2} y={s.y + 36} textAnchor="middle">
                {s.sub}
              </text>
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
