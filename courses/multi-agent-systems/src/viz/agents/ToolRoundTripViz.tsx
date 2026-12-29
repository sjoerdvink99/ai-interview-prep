import { useState } from 'react'
import { fmtCount } from '@core/lib/math'
import { Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const LANES = ['Model', 'Application', 'Tool server']
const X = [70, 230, 390]
const TOKENS_PER_TOOL = 150

const STEPS = [
  {
    from: 1,
    to: 0,
    title: 'Request: messages plus tool definitions',
    payload: [
      'tools: [{ name: "get_weather",',
      '  description: "Current weather for a city",',
      '  input_schema: { city: string, unit?: "C"|"F" } }]',
      'user: "Do I need an umbrella in Utrecht?"',
    ],
  },
  {
    from: 0,
    to: 1,
    title: 'Model replies with a tool call, not an answer',
    payload: ['stop_reason: tool_use', 'tool_call: { id: "call_1",', '  name: "get_weather",', '  arguments: { "city": "Utrecht" } }'],
  },
  {
    from: 1,
    to: 2,
    title: 'Application validates and executes the call',
    payload: [
      'validate arguments against input_schema',
      'check permissions for get_weather',
      'tools/call  get_weather  { city: "Utrecht" }',
    ],
  },
  {
    from: 2,
    to: 1,
    title: 'Tool returns a result',
    payload: ['{ "temp_c": 9, "rain_mm_next_3h": 4.2,', '  "summary": "light rain" }'],
  },
  {
    from: 1,
    to: 0,
    title: 'Result goes back as a new message',
    payload: ['tool_result: { id: "call_1",', '  content: "light rain, 4.2 mm next 3h" }', '(the whole conversation is sent again)'],
  },
  {
    from: 0,
    to: 1,
    title: 'Model writes the final answer',
    payload: ['stop_reason: end_turn', '"Yes: light rain is expected in the next', ' three hours, so bring an umbrella."'],
  },
]

const W = 460
const TOP = 40
const GAP = 30

export function ToolRoundTripViz() {
  const [step, setStep] = useState(0)
  const [tools, setTools] = useState(10)
  const current = STEPS[step]
  const arrowsBottom = TOP + 20 + STEPS.length * GAP
  const definitions = tools * TOKENS_PER_TOOL

  return (
    <Figure
      caption="One tool call is a round trip through your own code. The model never runs anything: it emits a structured request, the application validates and executes it, and the result is appended as a new message. Click a step to see what travels on that arrow. The slider shows the cost every request pays just to describe the tools, at an assumed 150 tokens each."
      controls={
        <>
          <Segmented options={STEPS.map((_, i) => String(i + 1))} value={String(step + 1)} onChange={(v) => setStep(Number(v) - 1)} />
          <Divider />
          <Slider label="\text{tools offered}" value={tools} onChange={setTools} min={1} max={100} step={1} digits={0} color={C.aqua} />
          <Readout label="\text{definition tokens / request}" value={fmtCount(definitions)} color={C.amber} />
          <Readout label="\text{model calls this task}" value={2} />
          <Readout label="\text{definition tokens / task}" value={fmtCount(2 * definitions)} color={C.amber} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${arrowsBottom + 30 + current.payload.length * 18}`}>
        {LANES.map((lane, i) => (
          <g key={lane}>
            <text className="viz-word" x={X[i]} y={16} textAnchor="middle" fill={i === 2 ? C.aqua : C.ink}>
              {lane}
            </text>
            <line x1={X[i]} x2={X[i]} y1={TOP - 12} y2={arrowsBottom - 10} stroke={C.faint} strokeDasharray="3 4" />
          </g>
        ))}
        {STEPS.map((s, i) => {
          const y = TOP + 10 + i * GAP
          const active = i === step
          const dir = Math.sign(X[s.to] - X[s.from])
          const tip = X[s.to] - dir * 6
          const color = active ? C.aqua : C.ink
          return (
            <g key={i} className="clickable" opacity={active ? 1 : 0.35} onClick={() => setStep(i)}>
              <rect x={0} y={y - 14} width={W} height={GAP - 4} fill="transparent" />
              <line x1={X[s.from] + dir * 6} x2={tip - dir * 8} y1={y} y2={y} stroke={color} strokeWidth={active ? 2.5 : 1.5} />
              <path d={`M${tip},${y} l${-dir * 9},-5 v10 Z`} fill={color} />
              <text className="viz-text" x={(X[s.from] + X[s.to]) / 2} y={y - 5} textAnchor="middle">
                {i + 1}
              </text>
            </g>
          )
        })}
        <text className="viz-word" x={0} y={arrowsBottom + 6} fill={C.aqua}>
          {`${step + 1}. ${current.title}`}
        </text>
        {current.payload.map((line, i) => (
          <text
            key={i}
            x={8}
            y={arrowsBottom + 28 + i * 18}
            fontFamily="var(--mono)"
            fontSize={12}
            fill={C.ink}
            style={{ whiteSpace: 'pre' }}
          >
            {line}
          </text>
        ))}
      </svg>
    </Figure>
  )
}
