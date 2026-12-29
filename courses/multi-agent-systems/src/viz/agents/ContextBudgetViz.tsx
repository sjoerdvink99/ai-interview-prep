import { useState } from 'react'
import { fmtCount, range } from '@core/lib/math'
import { Divider, Figure, Readout, Slider, Toggle } from '@core/viz/Figure'
import { C, Label, Path, Plane, Segment } from '@core/viz/Plane'

const WINDOW = 200
const SYSTEM = 3
const SUMMARY = 5
const TURNS = 60

const PARTS = [
  { key: 'system', name: 'system prompt', color: C.muted },
  { key: 'tools', name: 'tool definitions', color: C.aqua },
  { key: 'summary', name: 'summary', color: C.violet },
  { key: 'history', name: 'history', color: C.blue },
] as const

type Snapshot = Record<(typeof PARTS)[number]['key'], number>

function simulate(perTurn: number, tools: number, compact: boolean, threshold: number) {
  const snaps: Snapshot[] = []
  let history = 0
  let summary = 0
  let compactions = 0
  for (let t = 0; t < TURNS; t++) {
    history += perTurn
    if (compact && SYSTEM + tools + summary + history > threshold * WINDOW) {
      summary = SUMMARY
      history = perTurn
      compactions++
    }
    const snap = { system: SYSTEM, tools, summary, history }
    if (SYSTEM + tools + summary + history > WINDOW) break
    snaps.push(snap)
  }
  return { snaps, compactions }
}

const total = (s: Snapshot) => s.system + s.tools + s.summary + s.history

export function ContextBudgetViz() {
  const [perTurn, setPerTurn] = useState(6)
  const [tools, setTools] = useState(15)
  const [compact, setCompact] = useState(false)
  const [threshold, setThreshold] = useState(0.7)
  const [turn, setTurn] = useState(20)

  const { snaps, compactions } = simulate(perTurn, tools, compact, threshold)
  const overflowed = snaps.length < TURNS
  const at = snaps[Math.min(turn, snaps.length) - 1]
  const billed = snaps.slice(0, turn).reduce((s, x) => s + total(x), 0)
  const points = snaps.map((s, i) => [i + 1, total(s)] as [number, number])

  let base = 0
  const stack = PARTS.map((p) => {
    const from = base
    base += at ? at[p.key] : 0
    return { ...p, from, to: base }
  })

  return (
    <Figure
      caption="The context window is a fixed budget of tokens. Every turn appends its messages and tool results, so the context grows until it no longer fits. With compaction on, the agent replaces old history with a short summary whenever it crosses the threshold: the curve becomes a sawtooth and the run never overflows. The bar on the right is what the model reads at the selected turn."
      controls={
        <>
          <Slider
            label="\text{tokens per turn (K)}"
            value={perTurn}
            onChange={setPerTurn}
            min={1}
            max={20}
            step={1}
            digits={0}
            color={C.blue}
          />
          <Slider
            label="\text{tool definitions (K)}"
            value={tools}
            onChange={setTools}
            min={0}
            max={60}
            step={1}
            digits={0}
            color={C.aqua}
          />
          <Toggle label="Compact history into a summary" checked={compact} onChange={setCompact} />
          {compact && (
            <Slider
              label="\text{compact at (share of window)}"
              value={threshold}
              onChange={setThreshold}
              min={0.4}
              max={0.95}
              step={0.05}
              digits={2}
              color={C.violet}
            />
          )}
          <Slider label="\text{inspect turn}" value={turn} onChange={setTurn} min={1} max={TURNS} step={1} digits={0} />
          <Divider />
          <Readout label="\text{turns that fit}" value={overflowed ? snaps.length : `${TURNS}+`} color={overflowed ? C.rose : undefined} />
          <Readout label="\text{context at this turn}" value={at && turn <= snaps.length ? `${fmtCount(total(at) * 1000)}` : 'overflow'} />
          {stack.map((p) => (
            <Readout key={p.key} label={`\\text{${p.name}}`} value={at ? `${at[p.key]}K` : '–'} color={p.color} />
          ))}
          <Readout label="\text{compactions}" value={compact ? compactions : '–'} color={C.violet} />
          <Readout label="\text{input billed so far}" value={fmtCount(billed * 1000)} color={C.amber} />
        </>
      }
    >
      <Plane x={[-2, 75]} y={[-14, 215]} width={460} height={320} grid={false} axes={false}>
        <Segment from={[0, 0]} to={[TURNS, 0]} color={C.faint} dashed={false} />
        <Segment from={[0, WINDOW]} to={[TURNS, WINDOW]} color={C.rose} />
        <Label at={[0, WINDOW]} dy={-6} anchor="start" color={C.rose} plain>
          200K window
        </Label>
        {compact && <Segment from={[0, threshold * WINDOW]} to={[TURNS, threshold * WINDOW]} color={C.violet} />}
        {range(7).map((k) => (
          <Label key={k} at={[k * 10, 0]} dy={16} color={C.muted} plain>
            {String(k * 10)}
          </Label>
        ))}
        <Label at={[TURNS / 2, -14]} dy={10} color={C.muted} plain>
          turn
        </Label>
        <Path points={points} color={C.blue} width={2.5} />
        {overflowed && (
          <Label at={[snaps.length, total(snaps[snaps.length - 1] ?? snaps[0])]} dy={-10} color={C.rose} plain>
            overflow
          </Label>
        )}
        <Segment from={[Math.min(turn, snaps.length), 0]} to={[Math.min(turn, snaps.length), WINDOW]} color={C.muted} />
        {stack.map((p) =>
          p.to > p.from ? (
            <Path
              key={p.key}
              points={[
                [68, p.from],
                [68, p.to],
              ]}
              color={p.color}
              width={16}
              strokeLinecap="butt"
            />
          ) : null,
        )}
      </Plane>
    </Figure>
  )
}
