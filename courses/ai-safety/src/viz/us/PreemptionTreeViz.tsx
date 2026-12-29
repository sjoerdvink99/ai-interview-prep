import { useState } from 'react'
import { ControlLabel, Divider, Figure, Readout, Segmented, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type LawId = 'sb53' | 'colorado' | 'sb243' | 'll144' | 'csam' | 'stateuse'

interface Law {
  name: string
  carve: boolean
  disclosure: boolean
  note: string
}

const LAWS: Record<LawId, Law> = {
  sb53: {
    name: 'California SB 53',
    carve: false,
    disclosure: true,
    note: 'Frontier-model transparency and incident reporting, aimed at a few national developers.',
  },
  colorado: {
    name: 'Colorado automated-decision law',
    carve: false,
    disclosure: true,
    note: 'Notices and consumer rights for automated decisions in hiring, lending and similar areas, from 2027.',
  },
  sb243: {
    name: 'California SB 243',
    carve: false,
    disclosure: true,
    note: 'Companion chatbot safeguards, some for minors. AI-specific, so a carve-out for general child-protection laws may not cover it.',
  },
  ll144: {
    name: 'NYC Local Law 144',
    carve: false,
    disclosure: false,
    note: 'Bias audits and candidate notices for automated hiring tools. A city law is treated like a state law here.',
  },
  csam: {
    name: 'State child-abuse imagery law',
    carve: true,
    disclosure: false,
    note: 'A general criminal law that also covers AI-generated images. The March 2026 recommendations would leave such laws alone.',
  },
  stateuse: {
    name: 'Rules for the state’s own AI use',
    carve: true,
    disclosure: false,
    note: 'How state agencies buy and use AI. Both EO 14365 and the March 2026 recommendations exclude this from preemption.',
  },
}

const SHORT: Record<LawId, string> = {
  sb53: 'SB 53',
  colorado: 'Colorado',
  sb243: 'SB 243',
  ll144: 'NYC LL144',
  csam: 'CSAM law',
  stateuse: 'state’s own use',
}

const W = 460
const ROW = 72
const TOP = 74
const NODE = { x: 10, w: 210, h: 50 }
const OUT = { x: 252, w: 198, h: 50 }

function Box({
  x,
  y,
  w,
  h,
  text,
  color,
  active,
  bold,
}: {
  x: number
  y: number
  w: number
  h: number
  text: string
  color: string
  active: boolean
  bold?: boolean
}) {
  return (
    <g opacity={active ? 1 : 0.4}>
      <rect x={x} y={y} width={w} height={h} rx={8} fill="none" stroke={active ? color : C.faint} strokeWidth={active ? 2.5 : 1.5} />
      <foreignObject x={x + 8} y={y + 4} width={w - 16} height={h - 8}>
        <div
          style={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            fontSize: 11.5,
            lineHeight: 1.25,
            color: active ? C.ink : C.muted,
            fontWeight: bold ? 600 : 400,
          }}
        >
          {text}
        </div>
      </foreignObject>
    </g>
  )
}

export function PreemptionTreeViz() {
  const [law, setLaw] = useState<LawId>('sb53')
  const [statute, setStatute] = useState(false)
  const [agency, setAgency] = useState(false)
  const [lawsuit, setLawsuit] = useState(false)
  const [funding, setFunding] = useState(false)
  const L = LAWS[law]

  const tests = [
    {
      q: 'Does a federal statute expressly preempt this kind of law?',
      yes: statute && !L.carve,
      out: 'Preempted: the state law gives way, unless a court reads the statute more narrowly.',
      color: C.rose,
      verdict: 'preempted',
    },
    {
      q: 'Does it conflict with a federal agency rule?',
      yes: agency && L.disclosure,
      out: 'Contested: a rule preempts only if Congress gave the agency that power.',
      color: C.amber,
      verdict: 'contested',
    },
    {
      q: 'Is the law challenged in court?',
      yes: lawsuit,
      out: 'A court decides: e.g. burden on interstate commerce, free speech, existing federal law.',
      color: C.amber,
      verdict: 'in court',
    },
    {
      q: 'Is federal money tied to not enforcing it?',
      yes: funding && !L.carve,
      out: 'Law stands, but enforcing it may cost the state some federal grants.',
      color: C.violet,
      verdict: 'stands, with a price',
    },
  ]
  const stop = tests.findIndex((t) => t.yes)
  const reached = (i: number) => stop === -1 || i <= stop
  const verdict = stop === -1 ? 'stands' : tests[stop].verdict
  const H = TOP + ROW * tests.length + 60

  return (
    <Figure
      caption="How a state AI law can be displaced, step by step. Under the Supremacy Clause, valid federal law beats conflicting state law, but only Congress, or an agency using power Congress gave it, can make that federal law; a court has the last word. The executive order at the top cannot preempt anything itself: it directs agencies to pull the levers below. Pick a state law, switch federal actions on and follow the highlighted path. Outcomes are simplified, and real cases turn on the exact text of both laws."
      controls={
        <>
          <ControlLabel>State law</ControlLabel>
          <Segmented options={(Object.keys(LAWS) as LawId[]).map((k) => ({ value: k, label: SHORT[k] }))} value={law} onChange={setLaw} />
          <p style={{ margin: 0, fontSize: 13, lineHeight: 1.45, color: C.muted }}>
            <strong style={{ color: C.ink }}>{L.name}. </strong>
            {L.note}
          </p>
          <Divider />
          <ControlLabel>Federal actions</ControlLabel>
          <Toggle label="Congress passes a preemption statute with carve-outs" checked={statute} onChange={setStatute} />
          <Toggle label="an agency adopts a conflicting disclosure rule" checked={agency} onChange={setAgency} />
          <Toggle label="the Justice Department task force sues" checked={lawsuit} onChange={setLawsuit} />
          <Toggle label="grants conditioned on non-enforcement" checked={funding} onChange={setFunding} />
          <Divider />
          <Readout label="outcome" value={verdict} color={stop === -1 ? C.aqua : tests[stop].color} />
          <Readout label="carved out" value={L.carve ? 'yes' : 'no'} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <marker id="pt-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 Z" fill={C.muted} />
          </marker>
        </defs>
        <Box x={NODE.x} y={6} w={NODE.w} h={44} text="Executive order 14365 (Dec 2025)" color={C.violet} active bold />
        <Box x={OUT.x} y={6} w={OUT.w} h={44} text="Cannot preempt by itself: it directs the steps below." color={C.muted} active />
        <line x1={NODE.x + NODE.w} y1={28} x2={OUT.x - 4} y2={28} stroke={C.muted} strokeDasharray="4 4" markerEnd="url(#pt-arrow)" />
        <line x1={NODE.x + NODE.w / 2} y1={50} x2={NODE.x + NODE.w / 2} y2={TOP - 4} stroke={C.muted} markerEnd="url(#pt-arrow)" />
        {tests.map((t, i) => {
          const y = TOP + i * ROW
          const on = reached(i)
          const taken = i === stop
          return (
            <g key={t.q}>
              <Box x={NODE.x} y={y} w={NODE.w} h={NODE.h} text={t.q} color={C.blue} active={on} />
              <line
                x1={NODE.x + NODE.w}
                y1={y + NODE.h / 2}
                x2={OUT.x - 4}
                y2={y + NODE.h / 2}
                stroke={taken ? t.color : C.faint}
                strokeWidth={taken ? 2.5 : 1.5}
                markerEnd="url(#pt-arrow)"
              />
              <text
                className="viz-text"
                x={(NODE.x + NODE.w + OUT.x) / 2}
                y={y + NODE.h / 2 - 6}
                textAnchor="middle"
                fill={taken ? t.color : C.muted}
              >
                yes
              </text>
              <Box x={OUT.x} y={y} w={OUT.w} h={OUT.h} text={t.out} color={t.color} active={taken} />
              <line
                x1={NODE.x + NODE.w / 2}
                y1={y + NODE.h}
                x2={NODE.x + NODE.w / 2}
                y2={y + ROW - 4}
                stroke={on && !taken ? C.blue : C.faint}
                strokeWidth={on && !taken ? 2.5 : 1.5}
                markerEnd="url(#pt-arrow)"
              />
              <text className="viz-text" x={NODE.x + NODE.w / 2 + 8} y={y + NODE.h + 15} fill={on && !taken ? C.blue : C.muted}>
                no
              </text>
            </g>
          )
        })}
        <Box
          x={NODE.x}
          y={TOP + tests.length * ROW}
          w={NODE.w}
          h={44}
          text="The state law stands and can be enforced."
          color={C.aqua}
          active={stop === -1}
          bold
        />
      </svg>
    </Figure>
  )
}
