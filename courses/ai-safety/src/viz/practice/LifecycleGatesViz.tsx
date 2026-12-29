import { useState } from 'react'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type Attr = 'personal' | 'decisions' | 'vendor' | 'highRisk' | 'customer' | 'agent'
type Project = 'credit' | 'cv' | 'chatbot' | 'agent'
type Line = 1 | 2 | 3

const STAGES = ['idea', 'data', 'build', 'test', 'deploy', 'run', 'retire']

const ATTRS: { key: Attr; label: string }[] = [
  { key: 'personal', label: 'uses personal data' },
  { key: 'decisions', label: 'informs decisions about people' },
  { key: 'vendor', label: 'bought from a vendor or built on a third-party model' },
  { key: 'highRisk', label: 'high-risk use under the EU AI Act' },
  { key: 'customer', label: 'customers interact with it directly' },
  { key: 'agent', label: 'takes actions with tools or credentials' },
]

const PRESETS: Record<Project, Record<Attr, boolean>> = {
  credit: { personal: true, decisions: true, vendor: false, highRisk: true, customer: false, agent: false },
  cv: { personal: true, decisions: true, vendor: true, highRisk: true, customer: false, agent: false },
  chatbot: { personal: true, decisions: false, vendor: true, highRisk: false, customer: true, agent: false },
  agent: { personal: false, decisions: false, vendor: true, highRisk: false, customer: false, agent: true },
}

const PROJECTS: { value: Project; label: string }[] = [
  { value: 'credit', label: 'credit model' },
  { value: 'cv', label: 'CV screener' },
  { value: 'chatbot', label: 'support bot' },
  { value: 'agent', label: 'coding agent' },
]

const REVIEWS: { name: string; stage: number; line: Line; when: (a: Record<Attr, boolean>) => boolean }[] = [
  { name: 'inventory entry and triage', stage: 0, line: 2, when: () => true },
  { name: 'privacy review / DPIA', stage: 1, line: 2, when: (a) => a.personal },
  { name: 'vendor risk review', stage: 2, line: 2, when: (a) => a.vendor },
  { name: 'security and permissions', stage: 2, line: 2, when: (a) => a.agent },
  { name: 'independent validation', stage: 3, line: 2, when: (a) => a.decisions },
  { name: 'bias and impact assessment', stage: 3, line: 2, when: (a) => a.decisions },
  { name: 'AI Act documentation', stage: 3, line: 1, when: (a) => a.highRisk && !a.vendor },
  { name: 'committee go-live approval', stage: 4, line: 2, when: (a) => a.decisions || a.agent || a.customer },
  { name: 'tell users it is AI', stage: 4, line: 1, when: (a) => a.customer },
  { name: 'human review and appeals', stage: 4, line: 1, when: (a) => a.decisions },
  { name: 'action logs and kill switch', stage: 4, line: 1, when: (a) => a.agent },
  { name: 'performance monitoring', stage: 5, line: 1, when: () => true },
  { name: 'periodic bias re-audit', stage: 5, line: 2, when: (a) => a.decisions },
  { name: 'internal audit sample', stage: 5, line: 3, when: (a) => a.highRisk },
  { name: 'retirement and data deletion', stage: 6, line: 1, when: (a) => a.personal },
]

const LINE_COLOR: Record<Line, string> = { 1: C.amber, 2: C.aqua, 3: C.violet }
const LINE_NAME: Record<Line, string> = {
  1: 'first line: the team',
  2: 'second line: risk, privacy, legal',
  3: 'third line: internal audit',
}

const W = 460
const LEFT = 176
const COLW = (W - LEFT) / STAGES.length
const TOP = 34
const ROW = 18
const H = TOP + REVIEWS.length * ROW + 30

export function LifecycleGatesViz() {
  const [project, setProject] = useState<Project>('credit')
  const [attrs, setAttrs] = useState<Record<Attr, boolean>>(PRESETS.credit)
  const [stage, setStage] = useState(3)

  const pick = (p: Project) => {
    setProject(p)
    setAttrs(PRESETS[p])
  }
  const active = REVIEWS.filter((r) => r.when(attrs))
  const done = active.filter((r) => r.stage < stage)
  const here = active.filter((r) => r.stage === stage)
  const cx = (s: number) => LEFT + COLW * (s + 0.5)

  const fromPointer = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = e.currentTarget
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse())
    const s = Math.floor((p.x - LEFT) / COLW)
    if (s >= 0 && s < STAGES.length) setStage(s)
  }

  return (
    <Figure
      caption="Tidewell’s AI lifecycle. Columns are stages a project passes through; rows are reviews. A circle means this project triggers that review at that gate, coloured by who owns it in the three lines model. Click or drag across the columns to move the project: filled circles are gates already passed, the highlighted column is the gate it is at now. Which reviews a project triggers depends only on a few facts about it, set by the triage at the start. The mapping is a simplified example, not a legal checklist."
      controls={
        <>
          <ControlLabel>Pick a project</ControlLabel>
          <Segmented options={PROJECTS} value={project} onChange={pick} />
          <ControlLabel>Triage answers</ControlLabel>
          {ATTRS.map((a) => (
            <Toggle key={a.key} label={a.label} checked={attrs[a.key]} onChange={(v) => setAttrs({ ...attrs, [a.key]: v })} />
          ))}
          <Slider label="stage" value={stage} onChange={setStage} min={0} max={STAGES.length - 1} step={1} digits={0} color={C.blue} />
          <Divider />
          <Readout label="at gate" value={STAGES[stage]} color={C.blue} />
          <Readout label="reviews triggered" value={active.length} />
          <Readout label="passed so far" value={done.length} />
          <Readout label="needed to pass this gate" value={here.length ? here.map((r) => r.name).join('; ') : 'nothing extra'} />
          {([1, 2, 3] as Line[]).map((l) => (
            <Readout key={l} label={`\\text{${LINE_NAME[l]}}`} value={active.filter((r) => r.line === l).length} color={LINE_COLOR[l]} />
          ))}
        </>
      }
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        style={{ touchAction: 'none', cursor: 'ew-resize' }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          fromPointer(e)
        }}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && fromPointer(e)}
      >
        <rect x={LEFT + COLW * stage + 2} y={4} width={COLW - 4} height={H - 8} rx={6} fill={C.blue} opacity={0.12} stroke={C.blue} />
        {STAGES.map((s, i) => (
          <text key={s} className="viz-text" x={cx(i)} y={22} textAnchor="middle" fill={i === stage ? C.blue : C.muted}>
            {s}
          </text>
        ))}
        {REVIEWS.map((r, i) => {
          const y = TOP + i * ROW + ROW / 2
          const on = r.when(attrs)
          const color = LINE_COLOR[r.line]
          const passed = r.stage < stage
          return (
            <g key={r.name} opacity={on ? 1 : 0.3}>
              <text className="viz-text" x={0} y={y + 4} fill={on ? C.ink : C.muted}>
                {r.name}
              </text>
              <line x1={LEFT} x2={W} y1={y} y2={y} stroke={C.faint} strokeDasharray="2 4" />
              {on ? (
                <circle cx={cx(r.stage)} cy={y} r={6} fill={passed ? color : 'var(--surface)'} stroke={color} strokeWidth={2} />
              ) : (
                <circle cx={cx(r.stage)} cy={y} r={2} fill={C.faint} />
              )}
            </g>
          )
        })}
        <text className="viz-text" x={LEFT} y={H - 8} fill={C.muted}>
          project →
        </text>
        <circle cx={cx(stage)} cy={H - 12} r={7} fill={C.blue} />
      </svg>
    </Figure>
  )
}
