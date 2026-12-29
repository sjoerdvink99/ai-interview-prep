import { useState } from 'react'
import { BOARDS, moduleLoads, type Layout } from '../../lib/redundancy'
import { Divider, Figure, Readout, Segmented, Slider, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Cross, Label, Rack } from './parts'

const LAYOUTS = ['N', 'N+1', '2N'] as const
const W = 360
const MODULE = { width: 26, height: 46 }
const TOP = 26
const BOARD_Y = 104

export function SparesViz() {
  const [layout, setLayout] = useState<Layout>('N+1')
  const [broken, setBroken] = useState(0)
  const [boardFails, setBoardFails] = useState(false)
  const boards = BOARDS[layout]
  const { on, loads } = moduleLoads(layout, broken, boardFails)
  const width = W / boards.length

  return (
    <Figure
      caption="The servers need four battery modules. The amber fill shows how hard each module works. A switchboard is the metal cabinet that collects the power of the modules above it."
      controls={
        <>
          <Segmented options={LAYOUTS} value={layout} onChange={setLayout} />
          <Slider label="broken modules" value={broken} onChange={setBroken} min={0} max={4} step={1} digits={0} color={C.rose} />
          <Toggle label="the first switchboard fails" checked={boardFails} onChange={setBoardFails} />
          <Divider />
          <Readout label="modules bought" value={boards.reduce((sum, modules) => sum + modules, 0)} color={C.amber} />
          <Readout label="servers" value={on ? 'on' : 'off'} color={on ? C.aqua : C.rose} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} 222`} role="img" aria-label={`${layout} with ${broken} broken modules. The servers are ${on ? 'on' : 'off'}`}>
        {boards.map((modules, board) => {
          const center = width * (board + 0.5)
          const left = center - (modules * 34) / 2 + 4
          const dead = board === 0 && boardFails
          const load = loads[board]
          return (
            <g key={board}>
              <Label x={center} y={14}>
                {boards.length > 1 ? `side ${'AB'[board]}, ` : ''}
                {dead ? 'dead' : load > 0 ? `${Math.round(load * 100)}% load` : 'no load'}
              </Label>
              {Array.from({ length: modules }, (_, i) => {
                const isBroken = board === 0 && i < broken
                const x = left + i * 34
                const fill = isBroken ? 0 : load * MODULE.height
                return (
                  <g key={i}>
                    <line
                      x1={x + 13}
                      x2={x + 13}
                      y1={TOP + MODULE.height}
                      y2={BOARD_Y}
                      stroke={load > 0 && !isBroken ? C.amber : C.faint}
                      strokeWidth={2.5}
                    />
                    <rect x={x} y={TOP} {...MODULE} rx={3} fill="var(--surface-2)" />
                    <rect x={x} y={TOP + MODULE.height - fill} width={MODULE.width} height={fill} rx={3} fill={C.amber} opacity={0.7} />
                    <rect x={x} y={TOP} {...MODULE} rx={3} fill="none" stroke={isBroken ? C.rose : C.muted} strokeWidth={1.5} />
                    {isBroken && <Cross x={x + 13} y={TOP + 23} size={6} />}
                  </g>
                )
              })}
              <rect
                x={center - modules * 17 + 2}
                y={BOARD_Y}
                width={modules * 34 - 4}
                height={24}
                rx={4}
                fill="var(--surface-2)"
                stroke={dead ? C.rose : C.ink}
                strokeWidth={1.5}
              />
              {dead ? (
                <Cross x={center} y={BOARD_Y + 12} size={6} />
              ) : (
                <Label x={center} y={BOARD_Y + 16}>
                  switchboard
                </Label>
              )}
              <path
                d={`M${center} ${BOARD_Y + 24}V${144 + board * 6}H${boards.length > 1 ? 172 + board * 16 : 180}V160`}
                fill="none"
                stroke={load > 0 ? C.amber : C.faint}
                strokeWidth={3}
              />
            </g>
          )
        })}
        {Array.from({ length: 6 }, (_, i) => (
          <Rack key={i} x={102 + i * 26} y={160} width={24} height={44} on={on} />
        ))}
        <Label x={180} y={219} color={on ? C.aqua : C.rose}>
          servers {on ? 'on' : 'off'}
        </Label>
      </svg>
    </Figure>
  )
}
