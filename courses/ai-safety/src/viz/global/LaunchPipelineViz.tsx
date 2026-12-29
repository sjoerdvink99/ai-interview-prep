import { useState } from 'react'
import { ControlLabel, Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type Service = 'chatbot' | 'image' | 'frontier'
type Phase = 0 | 1 | 2
type Kind = 'gate' | 'notify' | 'developer' | 'label'

interface Step {
  id: string
  label: string
  phase: Phase
  kind: Kind
  for: Service[]
  detail: string
}

const ALL: Service[] = ['chatbot', 'image', 'frontier']

const LANES: { name: string; steps: Step[] }[] = [
  {
    name: 'China',
    steps: [
      {
        id: 'cn-data',
        label: 'data checks',
        phase: 0,
        kind: 'developer',
        for: ALL,
        detail:
          'The 2023 interim measures require lawful training data that respects intellectual property and personal information. National security standards add procedures for screening training data for illegal and harmful content.',
      },
      {
        id: 'cn-assess',
        label: 'self-assessment',
        phase: 0,
        kind: 'developer',
        for: ALL,
        detail:
          'Services with “public opinion attributes or social mobilisation capacity”, which in practice includes public chatbots and image generators, must carry out a security assessment. Under the national standard this includes testing with banks of questions the model should refuse and questions it should answer.',
      },
      {
        id: 'cn-algo',
        label: 'algorithm filing',
        phase: 0,
        kind: 'gate',
        for: ALL,
        detail:
          'The provider registers its algorithm in the Cyberspace Administration of China’s algorithm registry, created by the 2022 recommendation-algorithm rules and extended by the 2023 deep synthesis rules.',
      },
      {
        id: 'cn-file',
        label: 'gen-AI filing',
        phase: 0,
        kind: 'gate',
        for: ALL,
        detail:
          'Before launch, the assessment is submitted through the provincial cyberspace office to the CAC, which can test the service itself. Services in scope may be offered to the public only after filing, and the CAC publishes lists of them.',
      },
      {
        id: 'cn-label',
        label: 'AI labels',
        phase: 1,
        kind: 'label',
        for: ALL,
        detail:
          'Since 1 September 2025, AI-generated content must carry explicit labels people can see or hear where required, and implicit labels in metadata identifying the provider. Platforms that distribute content must check for them.',
      },
      {
        id: 'cn-users',
        label: 'real-name users',
        phase: 1,
        kind: 'developer',
        for: ALL,
        detail:
          'Providers verify users’ real identities, as China requires for most online services, and must run complaint and reporting channels.',
      },
      {
        id: 'cn-content',
        label: 'content controls',
        phase: 2,
        kind: 'developer',
        for: ALL,
        detail:
          'Outputs must not include prohibited content, such as content that endangers national security or contradicts “core socialist values”, or false and harmful information. Providers must stop and fix illegal output, report it, and keep filings up to date.',
      },
    ],
  },
  {
    name: 'EU',
    steps: [
      {
        id: 'eu-docs',
        label: 'model docs',
        phase: 0,
        kind: 'developer',
        for: ALL,
        detail:
          'The provider of the general-purpose model keeps technical documentation, informs downstream providers, adopts a copyright policy and publishes a training-content summary. No one approves these before release.',
      },
      {
        id: 'eu-notify',
        label: 'notify Commission',
        phase: 0,
        kind: 'notify',
        for: ['frontier'],
        detail:
          'A provider whose model meets the 10^25 FLOP threshold must notify the Commission within two weeks of meeting it or knowing it will. This is a notification, not an approval.',
      },
      {
        id: 'eu-risk',
        label: 'evaluate, mitigate',
        phase: 0,
        kind: 'developer',
        for: ['frontier'],
        detail:
          'Systemic-risk providers run adversarial evaluations, assess and mitigate systemic risks and secure the model, for example by following the Code of Practice and writing a model report.',
      },
      {
        id: 'eu-tell',
        label: 'tell users: AI',
        phase: 1,
        kind: 'label',
        for: ['chatbot', 'frontier'],
        detail: 'Article 50: people must be told they are interacting with an AI system unless it is obvious.',
      },
      {
        id: 'eu-mark',
        label: 'machine marks',
        phase: 1,
        kind: 'label',
        for: ALL,
        detail:
          'Article 50: synthetic audio, images, video and text must be marked in a machine-readable, detectable way where technically feasible; deployers must label deepfakes.',
      },
      {
        id: 'eu-incident',
        label: 'serious incidents',
        phase: 2,
        kind: 'developer',
        for: ['frontier'],
        detail:
          'Systemic-risk providers track serious incidents and report them to the AI Office, which can enforce these duties since August 2026.',
      },
    ],
  },
  {
    name: 'US',
    steps: [
      {
        id: 'us-none',
        label: 'no approval',
        phase: 0,
        kind: 'developer',
        for: ALL,
        detail:
          'No federal law requires approval, filing or testing before a generative AI service launches. Developers may test voluntarily with CAISSI, the testing center at NIST.',
      },
      {
        id: 'us-sb53',
        label: 'framework, report',
        phase: 0,
        kind: 'developer',
        for: ['frontier'],
        detail:
          'Under California’s SB 53, a large frontier developer must have published a frontier AI framework and must publish a transparency report when it releases a new frontier model. New York’s RAISE Act adds similar duties from 2027.',
      },
      {
        id: 'us-state',
        label: 'state disclosure',
        phase: 1,
        kind: 'label',
        for: ['chatbot', 'frontier'],
        detail:
          'Some states require telling users they are talking to AI in certain settings, for example Utah’s disclosure law and California’s rules for companion chatbots.',
      },
      {
        id: 'us-image',
        label: 'deepfake laws',
        phase: 2,
        kind: 'developer',
        for: ['image'],
        detail:
          'The federal TAKE IT DOWN Act and many state laws target non-consensual intimate deepfakes and some election deepfakes, mostly by punishing misuse and requiring removal rather than regulating the generator.',
      },
      {
        id: 'us-oes',
        label: 'incidents to OES',
        phase: 2,
        kind: 'developer',
        for: ['frontier'],
        detail:
          'Critical safety incidents go to California’s Office of Emergency Services within 15 days. If there is imminent risk of death or serious injury, the developer must tell an appropriate authority within 24 hours.',
      },
      {
        id: 'us-after',
        label: 'liability',
        phase: 2,
        kind: 'developer',
        for: ALL,
        detail:
          'Consumer protection (the FTC Act and state equivalents), civil rights and product liability law apply after the fact, through enforcement actions and lawsuits.',
      },
    ],
  },
]

const KIND_COLOR: Record<Kind, string> = { gate: C.blue, notify: C.blue, developer: C.amber, label: C.aqua }
const KIND_NAME: Record<Kind, string> = {
  gate: 'regulator must act',
  notify: 'notify regulator',
  developer: 'developer duty',
  label: 'label or disclose',
}

const W = 460
const LEFT = 52
const COLW = (W - LEFT) / 3
const HEAD = 26
const BOX = 30
const GAP = 6

export function LaunchPipelineViz() {
  const [service, setService] = useState<Service>('chatbot')
  const [pick, setPick] = useState('cn-file')

  const lanes = LANES.map((l) => {
    const steps = l.steps.filter((s) => s.for.includes(service))
    const rows = Math.max(1, ...([0, 1, 2] as Phase[]).map((p) => steps.filter((s) => s.phase === p).length))
    return { ...l, steps, rows }
  })
  const heights = lanes.map((l) => l.rows * (BOX + GAP) + 14)
  const tops = heights.map((_, i) => HEAD + heights.slice(0, i).reduce((a, b) => a + b, 0))
  const H = HEAD + heights.reduce((a, b) => a + b, 0)
  const all = lanes.flatMap((l) => l.steps)
  const step = all.find((s) => s.id === pick) ?? all[0]
  const gated = (i: number) => lanes[i].steps.some((s) => s.kind === 'gate')

  return (
    <Figure
      caption="What a company must do to launch a public generative AI service in each jurisdiction, before launch, at launch and after. Blue boxes need the regulator: a solid one means the regulator must act before the service can go live, a dashed one only a notification. Amber boxes are the developer's own duties; aqua boxes are labels and disclosures. Simplified, as of late 2026: the US row shows California and federal law, and other states add their own rules. Click a box for details."
      controls={
        <>
          <ControlLabel>Service</ControlLabel>
          <Segmented
            options={[
              { value: 'chatbot', label: 'chatbot' },
              { value: 'image', label: 'image tool' },
              { value: 'frontier', label: 'frontier model' },
            ]}
            value={service}
            onChange={setService}
          />
          <Divider />
          {lanes.map((l, i) => (
            <Readout
              key={l.name}
              label={`${l.name}: approval first?`}
              value={gated(i) ? 'yes' : 'no'}
              color={gated(i) ? C.blue : C.faint}
            />
          ))}
          <Divider />
          <ControlLabel>{step.label}</ControlLabel>
          <Readout label="kind" value={KIND_NAME[step.kind]} color={KIND_COLOR[step.kind]} />
          <p style={{ margin: 0, fontSize: 13, lineHeight: 1.45, color: C.muted }}>{step.detail}</p>
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        {['before launch', 'at launch', 'after launch'].map((p, j) => (
          <text key={p} className="viz-text" x={LEFT + COLW * (j + 0.5)} y={14} textAnchor="middle">
            {p}
          </text>
        ))}
        <line x1={LEFT + COLW} x2={LEFT + COLW} y1={HEAD - 6} y2={H} stroke={C.rose} strokeWidth={1.5} strokeDasharray="4 4" />
        {lanes.map((l, i) => (
          <g key={l.name}>
            <line x1={0} x2={W} y1={tops[i]} y2={tops[i]} stroke={C.faint} />
            <text className="viz-label" x={2} y={tops[i] + 22} fill={C.ink}>
              {l.name}
            </text>
            {l.steps.map((s) => {
              const k = l.steps.filter((t) => t.phase === s.phase).indexOf(s)
              const x = LEFT + COLW * s.phase + 4
              const y = tops[i] + 8 + k * (BOX + GAP)
              const color = KIND_COLOR[s.kind]
              const active = s.id === step.id
              return (
                <g key={s.id} className="clickable" onClick={() => setPick(s.id)}>
                  <rect
                    x={x}
                    y={y}
                    width={COLW - 8}
                    height={BOX}
                    rx={6}
                    fill={s.kind === 'gate' ? color : 'none'}
                    fillOpacity={s.kind === 'gate' ? 0.18 : 0}
                    stroke={color}
                    strokeWidth={active ? 3 : 1.5}
                    strokeDasharray={s.kind === 'notify' ? '4 3' : undefined}
                  />
                  <text
                    className="viz-text"
                    x={x + (COLW - 8) / 2}
                    y={y + BOX / 2 + 4}
                    textAnchor="middle"
                    fill={active ? C.ink : color}
                    fontWeight={active ? 600 : 400}
                  >
                    {s.label}
                  </text>
                </g>
              )
            })}
          </g>
        ))}
      </svg>
    </Figure>
  )
}
