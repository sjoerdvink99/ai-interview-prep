import { useState } from 'react'
import { ControlLabel, Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C, Label, Plane, Segment, useFrame } from '@core/viz/Plane'

type Maker = 'Congress' | 'President' | 'Agency' | 'Nobody'
type Undo = 'act of Congress' | 'new rulemaking' | 'next president' | 'at will'

interface Lever {
  id: string
  name: string
  bind: number
  reach: number
  maker: Maker
  undo: Undo
  binds: string
  example: string
}

const LEVERS: Lever[] = [
  {
    id: 'statute',
    name: 'new federal statute',
    bind: 9.3,
    reach: 9,
    maker: 'Congress',
    undo: 'act of Congress',
    binds: 'everyone in its scope, and it can override conflicting state law',
    example:
      'The TAKE IT DOWN Act (May 2025) makes publishing non-consensual intimate images, including AI-generated ones, a federal crime and requires platforms to remove them within 48 hours of a valid request.',
  },
  {
    id: 'existing',
    name: 'existing law applied to AI',
    bind: 8.2,
    reach: 7.6,
    maker: 'Congress',
    undo: 'act of Congress',
    binds: 'whoever the old statute already covered; agencies and courts decide how it applies to AI',
    example:
      'The FTC acts against deceptive AI claims under the FTC Act; anti-discrimination law covers hiring tools; the FDA reviews AI-enabled medical devices as it does other devices.',
  },
  {
    id: 'export',
    name: 'export controls',
    bind: 8.8,
    reach: 5.4,
    maker: 'Agency',
    undo: 'new rulemaking',
    binds: 'anyone exporting the controlled chips, tools or technology, including some foreign-made items built with US technology',
    example:
      'Commerce Department rules since October 2022 restrict advanced AI chips to China; in January 2026 H200-class sales moved to case-by-case licensing, and in November 2026 a rule restricted remote access from data centres abroad.',
  },
  {
    id: 'eo',
    name: 'executive order',
    bind: 5.2,
    reach: 3,
    maker: 'President',
    undo: 'next president',
    binds: 'federal agencies; private parties only through agency actions that some statute already authorises',
    example:
      'EO 14110 (2023) used the Defense Production Act to require reports from developers above 10^26 operations; it was revoked in January 2025.',
  },
  {
    id: 'omb',
    name: 'OMB rules for agency use',
    bind: 7.2,
    reach: 1.4,
    maker: 'President',
    undo: 'next president',
    binds: 'federal agencies only',
    example:
      'OMB memos M-25-21 and M-25-22 (April 2025) require chief AI officers, inventories and minimum risk practices for high-impact AI used or bought by agencies.',
  },
  {
    id: 'procure',
    name: 'procurement terms',
    bind: 6,
    reach: 3.9,
    maker: 'Agency',
    undo: 'next president',
    binds: 'companies that choose to sell to the government, through their contracts',
    example:
      'A July 2025 order requires language models bought by federal agencies to follow principles of truth-seeking and ideological neutrality.',
  },
  {
    id: 'funding',
    name: 'grant conditions',
    bind: 4,
    reach: 4.8,
    maker: 'President',
    undo: 'next president',
    binds: 'states and others that accept the money, within limits courts set on conditions',
    example:
      'EO 14365 (December 2025) directs agencies to consider withholding some broadband and discretionary grants from states with AI laws the administration calls onerous.',
  },
  {
    id: 'voluntary',
    name: 'voluntary standards and testing',
    bind: 1.4,
    reach: 7,
    maker: 'Nobody',
    undo: 'at will',
    binds: 'no one, unless a contract, a court or a state law later points to it',
    example:
      'The NIST AI Risk Management Framework (2023) and pre-deployment testing agreements between developers and CAISSI, the NIST testing center known as CAISI until autumn 2026.',
  },
]

const MAKER_COLOR: Record<Maker, string> = { Congress: C.blue, President: C.violet, Agency: C.aqua, Nobody: C.amber }
const UNDO_COLOR: Record<Undo, string> = {
  'act of Congress': C.blue,
  'new rulemaking': C.aqua,
  'next president': C.rose,
  'at will': C.amber,
}

const REACH = [
  { y: 1.4, label: 'federal agencies' },
  { y: 4.3, label: 'contractors, states' },
  { y: 6.3, label: 'sectors, exporters' },
  { y: 8.6, label: 'everyone' },
]

export function FederalLeversViz() {
  const [mode, setMode] = useState<'maker' | 'undo'>('maker')
  const [pick, setPick] = useState('eo')
  const lever = LEVERS.find((l) => l.id === pick)!
  const colorOf = (l: Lever) => (mode === 'maker' ? MAKER_COLOR[l.maker] : UNDO_COLOR[l.undo])
  const legend = mode === 'maker' ? Object.entries(MAKER_COLOR) : Object.entries(UNDO_COLOR)

  return (
    <Figure
      caption="Each point is a way the federal government can shape AI. Across: how binding it is on the people it reaches, from voluntary to enforceable in court. Up: how far it reaches, from the government's own agencies to everyone in the country. Colour shows who makes the lever or, switched, what it takes to undo it. Positions are a schematic judgement, not a measurement. Click a point for details."
      controls={
        <>
          <ControlLabel>Colour by</ControlLabel>
          <Segmented
            options={[
              { value: 'maker', label: 'who makes it' },
              { value: 'undo', label: 'what undoes it' },
            ]}
            value={mode}
            onChange={setMode}
          />
          {legend.map(([k, c]) => (
            <Readout key={k} label={k === 'Nobody' ? 'voluntary' : k} value="" color={c} />
          ))}
          <Divider />
          <ControlLabel>{lever.name}</ControlLabel>
          <Readout label="made by" value={lever.maker === 'Nobody' ? 'NIST, industry' : lever.maker} color={MAKER_COLOR[lever.maker]} />
          <Readout label="undone by" value={lever.undo} color={UNDO_COLOR[lever.undo]} />
          <p style={{ margin: 0, fontSize: 13, lineHeight: 1.45, color: C.muted }}>
            <strong style={{ color: C.ink }}>Binds: </strong>
            {lever.binds}.
          </p>
          <p style={{ margin: 0, fontSize: 13, lineHeight: 1.45, color: C.muted }}>
            <strong style={{ color: C.ink }}>Example: </strong>
            {lever.example}
          </p>
        </>
      }
    >
      <Plane x={[0, 10]} y={[0, 10]} width={460} height={360} grid={false}>
        <Segment from={[0, 0]} to={[10, 0]} color={C.faint} dashed={false} />
        <Segment from={[0, 0]} to={[0, 10]} color={C.faint} dashed={false} />
        <Label at={[0.2, 0]} dy={-6} anchor="start" color={C.muted} plain>
          voluntary
        </Label>
        <Label at={[9.8, 0]} dy={-6} anchor="end" color={C.muted} plain>
          {'enforceable →'}
        </Label>
        {REACH.map((r) => (
          <g key={r.label}>
            <Segment from={[0, r.y]} to={[10, r.y]} color={C.faint} />
            <Label at={[0.2, r.y]} dy={-4} anchor="start" color={C.muted} plain>
              {r.label}
            </Label>
          </g>
        ))}
        {LEVERS.map((l) => (
          <LeverDot key={l.id} lever={l} color={colorOf(l)} active={l.id === pick} onPick={() => setPick(l.id)} />
        ))}
      </Plane>
    </Figure>
  )
}

function LeverDot({ lever, color, active, onPick }: { lever: Lever; color: string; active: boolean; onPick: () => void }) {
  const { sx, sy } = useFrame()
  const right = lever.bind > 7
  const [x, y] = [sx(lever.bind), sy(lever.reach)]
  return (
    <g className="clickable" onClick={onPick}>
      <circle cx={x} cy={y} r={18} fill="transparent" />
      {active && <circle cx={x} cy={y} r={12} fill="none" stroke={color} strokeWidth={2} />}
      <circle cx={x} cy={y} r={active ? 7.5 : 6} fill={color} className="dot" />
      <text className="viz-label" x={x + (right ? -12 : 12)} y={y - 9} textAnchor={right ? 'end' : 'start'} fill={active ? C.ink : color}>
        {lever.name}
      </text>
    </g>
  )
}
