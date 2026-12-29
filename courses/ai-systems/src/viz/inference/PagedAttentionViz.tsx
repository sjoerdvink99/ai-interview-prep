import { useState } from 'react'
import { range } from '@core/lib/math'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const LENGTHS = [180, 60, 300, 120, 90, 240, 40, 150, 200, 75]
const BLOCK = 16
const COLS = 16
const ROWS = 6
const POOL = COLS * ROWS
const CELL = 460 / COLS

type Mode = 'contiguous' | 'paged'
type Cell = { seq: number; used: boolean } | null

function allocate(mode: Mode, reserve: number) {
  const cells: Cell[] = range(POOL).map(() => null)
  const tables: number[][] = LENGTHS.map(() => [])
  if (mode === 'contiguous') {
    const span = Math.ceil(reserve / BLOCK)
    let next = 0
    LENGTHS.forEach((len, seq) => {
      if (len > reserve || next + span > POOL) return
      range(span).forEach((k) => {
        cells[next + k] = { seq, used: k < Math.ceil(len / BLOCK) }
        tables[seq].push(next + k)
      })
      next += span
    })
    return { cells, tables }
  }
  const need = LENGTHS.map((len) => Math.ceil(len / BLOCK))
  let next = 0
  for (let round = 0; round < Math.max(...need) && next < POOL; round++) {
    need.forEach((n, seq) => {
      if (round < n && next < POOL) {
        cells[next] = { seq, used: true }
        tables[seq].push(next++)
      }
    })
  }
  const complete = tables.map((t, seq) => t.length === need[seq])
  cells.forEach((c, i) => c && !complete[c.seq] && (cells[i] = null))
  return { cells, tables: tables.map((t, seq) => (complete[seq] ? t : [])) }
}

export function PagedAttentionViz() {
  const [mode, setMode] = useState<Mode>('contiguous')
  const [reserve, setReserve] = useState(512)
  const [selected, setSelected] = useState(2)

  const { cells, tables } = allocate(mode, reserve)
  const admitted = tables.filter((t) => t.length).length
  const stored = LENGTHS.reduce((s, len, i) => s + (tables[i].length ? len : 0), 0)
  const taken = cells.filter(Boolean).length * BLOCK
  const table = tables[selected]

  return (
    <Figure
      caption="A KV memory pool of 96 blocks, each holding 16 tokens. Ten requests between 40 and 300 tokens long arrive in order. Solid cells hold real tokens; pale cells are reserved but empty. Click a cell to select its sequence (blue) and read its block table: logical block → physical block."
      controls={
        <>
          <Segmented options={['contiguous', 'paged'] as const} value={mode} onChange={setMode} />
          {mode === 'contiguous' && (
            <Slider
              label="\text{reserved tokens per request}"
              value={reserve}
              onChange={setReserve}
              min={320}
              max={2048}
              step={64}
              digits={0}
              color={C.orange}
            />
          )}
          <Divider />
          <Readout label="\text{requests admitted}" value={`${admitted} / ${LENGTHS.length}`} color={C.orange} />
          <Readout label="\text{tokens stored}" value={stored} />
          <Readout label="\text{memory holding tokens}" value={`${taken ? Math.round((stored / taken) * 100) : 0}%`} />
          <Readout label="\text{wasted}" value={`${taken ? Math.round((1 - stored / taken) * 100) : 0}%`} color={C.rose} />
          <Divider />
          <ControlLabel>{`Block table of sequence ${selected + 1} (${LENGTHS[selected]} tokens)`}</ControlLabel>
          <p className="viz-text">{table.length ? table.map((p, l) => `${l}→${p}`).join('  ') : 'not admitted: waiting in the queue'}</p>
        </>
      }
    >
      <svg viewBox={`0 0 ${COLS * CELL} ${ROWS * CELL}`}>
        {cells.map((c, i) => {
          const [cx, cy] = [(i % COLS) * CELL, Math.floor(i / COLS) * CELL]
          const active = c?.seq === selected
          return (
            <rect
              key={i}
              className={c ? 'clickable' : undefined}
              x={cx + 1.5}
              y={cy + 1.5}
              width={CELL - 3}
              height={CELL - 3}
              rx={4}
              fill={c ? (active ? C.blue : C.orange) : C.faint}
              opacity={!c ? 0.35 : c.used ? (c.seq % 2 ? 0.65 : 0.95) : 0.2}
              onClick={() => c && setSelected(c.seq)}
            />
          )
        })}
      </svg>
    </Figure>
  )
}
