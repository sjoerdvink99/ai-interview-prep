import { useState } from 'react'
import { fmtCount } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const PREAMBLE = 2100
const MS_PER_OUTPUT_TOKEN = 15
const MODEL_OVERHEAD_S = 0.5

const TURNS = [
  { call: 'run_tests()', obs: '3 failed: test_parse_date, …', out: 60, obsTokens: 600, toolS: 8 },
  { call: 'read_file("src/dates.py")', obs: '142 lines of source', out: 50, obsTokens: 1800, toolS: 0.1 },
  { call: 'grep("strptime", "src/")', obs: '4 matches in 2 files', out: 60, obsTokens: 300, toolS: 0.3 },
  { call: 'edit_file("src/dates.py", …)', obs: 'applied 1 edit', out: 220, obsTokens: 40, toolS: 0.1 },
  { call: 'run_tests()', obs: '48 passed', out: 40, obsTokens: 150, toolS: 8 },
  { call: 'answer: format string fixed', obs: '', out: 120, obsTokens: 0, toolS: 0 },
]

const ROW = 25
const W = 460

export function AgentLoopViz() {
  const [shown, setShown] = useState(3)
  const [budget, setBudget] = useState(8)

  const limit = Math.min(budget, TURNS.length)
  const done = shown >= limit
  const visible = TURNS.slice(0, shown)
  const contexts = visible.map((_, i) => PREAMBLE + TURNS.slice(0, i).reduce((s, t) => s + t.out + t.obsTokens, 0))
  const billed = contexts.reduce((s, c) => s + c, 0)
  const seconds = visible.reduce((s, t) => s + MODEL_OVERHEAD_S + (t.out * MS_PER_OUTPUT_TOKEN) / 1000 + t.toolS, 0)
  const exhausted = done && budget < TURNS.length
  const rows = visible.flatMap((t, i) => [
    { lane: 'model', text: `${i + 1}  ${t.call}`, color: i === TURNS.length - 1 ? C.blue : C.ink },
    ...(t.obs ? [{ lane: 'tool', text: t.obs, color: C.aqua }] : []),
  ])
  const all = exhausted ? [...rows, { lane: 'stop', text: `step budget of ${budget} reached, task unfinished`, color: C.rose }] : rows
  const height = 40 + Math.max(all.length, 6) * ROW

  return (
    <Figure
      caption="A coding agent fixing a failing test. Each step the model reads the whole context and emits one tool call (black); the harness runs the tool and appends the observation (aqua). Step through it and watch the context the model must read grow every turn. Lower the step budget to see the loop stop before the work is done."
      controls={
        <>
          <Formula>{'c_{t+1} = c_t + o_t + r_t'}</Formula>
          <div className="segmented">
            <button onClick={() => setShown(Math.min(limit, shown + 1))} disabled={done}>
              Step
            </button>
            <button onClick={() => setShown(limit)}>Run</button>
            <button onClick={() => setShown(0)}>Reset</button>
          </div>
          <Slider
            label="\text{step budget}"
            value={budget}
            onChange={(v) => {
              setBudget(v)
              setShown(Math.min(shown, v))
            }}
            min={2}
            max={8}
            step={1}
            digits={0}
            color={C.rose}
          />
          <Divider />
          <Readout label="\text{steps}" value={shown} />
          <Readout label="c_t \text{ (context now)}" value={shown ? fmtCount(contexts[shown - 1]) : '–'} color={C.blue} />
          <Readout label="\textstyle\sum_t c_t \text{ (input billed)}" value={fmtCount(billed)} color={C.amber} />
          <Readout label="\text{wall clock}" value={`${seconds.toFixed(1)} s`} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${height}`}>
        <text className="viz-text" x={0} y={14}>
          Task: the test suite fails after a dependency bump. Fix it.
        </text>
        {all.map((r, i) => (
          <g key={i} transform={`translate(0 ${40 + i * ROW})`}>
            <rect x={r.lane === 'tool' ? 24 : 0} y={-15} width={4} height={20} rx={2} fill={r.color} />
            <text x={r.lane === 'tool' ? 36 : 12} y={0} fill={r.color} fontFamily="var(--mono)" fontSize={12.5}>
              {r.lane === 'tool' ? `← ${r.text}` : r.text}
            </text>
          </g>
        ))}
        {!shown && (
          <text className="viz-text" x={0} y={66}>
            Press Step to run one turn of the loop.
          </text>
        )}
      </svg>
    </Figure>
  )
}
