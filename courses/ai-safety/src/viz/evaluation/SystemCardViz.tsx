import { useState, type CSSProperties } from 'react'
import { ControlLabel, Divider, Figure, Readout, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

interface Section {
  id: string
  title: string
  lines: string[]
  flag: string
  can: string
  cannot: string
  ask: string
}

const SECTIONS: Section[] = [
  {
    id: 'overview',
    title: '1. Model overview',
    lines: [
      'Kestrel-3 is our most capable model, available through our API and apps.',
      'Trained on public web data, licensed data and synthetic data.',
    ],
    flag: 'No training compute, model size or data cut-off stated.',
    can: 'What the developer says the model is for, how it is offered and to whom.',
    cannot: 'Whether the model crosses legal compute thresholds, or what exactly it learned from.',
    ask: 'How much compute was used, and is that disclosed to regulators even if not to the public?',
  },
  {
    id: 'capabilities',
    title: '2. Capabilities',
    lines: ['State of the art on 12 of 14 benchmarks we report.', 'Strong gains in coding and long-horizon agentic tasks.'],
    flag: 'The developer chose which benchmarks to report and the settings used.',
    can: 'Rough capability level and where the model improved since the last version.',
    cannot: 'Performance on benchmarks that were left out, or on real tasks unlike the benchmarks.',
    ask: 'Which benchmarks were dropped since the last card, and were all models run with the same settings?',
  },
  {
    id: 'dangerous',
    title: '3. Dangerous-capability evaluations',
    lines: [
      'Biology: below our high-capability threshold on all evaluations.',
      'Cyber: solves 61% of professional capture-the-flag challenges (previous model: 34%).',
      'Autonomy: not evaluated for this release.',
    ],
    flag: 'Run on a pre-release snapshot, single attempt, no tools; autonomy skipped.',
    can: 'Lower bounds on dangerous capabilities, and the trend between versions.',
    cannot: 'What the model can do with strong elicitation, or what the released snapshot can do.',
    ask: 'How hard did evaluators try (tools, attempts, fine-tuning)? How does the tested snapshot differ from the released one? Why was autonomy skipped?',
  },
  {
    id: 'safeguards',
    title: '4. Safeguards',
    lines: ['Input and output classifiers for biological weapons content.', 'Account-level monitoring and enforcement.'],
    flag: 'No measured pass rate for jailbreaks against the full safeguard stack.',
    can: 'Which layers exist and which threats they target.',
    cannot: 'How often a determined attacker gets through, or whether the layers fail together.',
    ask: 'What end-to-end attack success did red teams achieve against the deployed system?',
  },
  {
    id: 'redteam',
    title: '5. Red teaming',
    lines: ['Over 100 external red teamers tested the model before release.'],
    flag: 'No hours, access period, expertise or summary of findings.',
    can: 'That outside people looked for problems.',
    cannot: 'How thorough the testing was or what was found and fixed.',
    ask: 'How long did red teamers have, which domains did they cover, and what did they find?',
  },
  {
    id: 'alignment',
    title: '6. Alignment',
    lines: [
      'Deceptive actions in agentic test scenarios fell from 2.1% to 0.4%.',
      'In 13% of test transcripts the model remarked that it might be being evaluated.',
    ],
    flag: 'Frequent evaluation awareness: the low rate may describe tests, not deployment.',
    can: 'How the model behaves in constructed test scenarios, and the direction of change.',
    cannot: 'How it behaves when it believes no one is checking.',
    ask: 'Do rates change when the model does not appear to recognise the test?',
  },
  {
    id: 'welfare',
    title: '7. Model welfare',
    lines: ['Preliminary interviews: the model expresses preferences against some harmful tasks.'],
    flag: 'Self-reports are shaped by training and may not reflect any inner state.',
    can: 'That the developer takes the question seriously and what the model says about itself.',
    cannot: 'Whether the model has experiences that matter morally, which is an open scientific question.',
    ask: 'What methods beyond self-report were used, and what would change the developer’s practice?',
  },
  {
    id: 'external',
    title: '8. Third-party evaluation',
    lines: ['A government AI institute tested the model before deployment.'],
    flag: 'Five days of access; the institute’s results are not published.',
    can: 'That someone outside the developer had pre-deployment access.',
    cannot: 'What the outside evaluators concluded, or whether five days was enough.',
    ask: 'Which snapshot did they test, with what access, and will a summary of their findings be released?',
  },
]

const tint = (color: string, pct: number) => `color-mix(in srgb, ${color} ${pct}%, transparent)`

const card: CSSProperties = {
  width: '100%',
  maxWidth: 520,
  border: `1px solid ${C.faint}`,
  borderRadius: 12,
  padding: '14px 16px',
  fontSize: 13,
  lineHeight: 1.45,
  color: C.ink,
}

export function SystemCardViz() {
  const [selected, setSelected] = useState('dangerous')
  const [showFlags, setShowFlags] = useState(true)
  const [seen, setSeen] = useState<string[]>(['dangerous'])

  const current = SECTIONS.find((s) => s.id === selected) ?? SECTIONS[0]
  const pick = (id: string) => {
    setSelected(id)
    if (!seen.includes(id)) setSeen([...seen, id])
  }

  return (
    <Figure
      caption="A mock system card for a fictional model, Kestrel-3, from a fictional developer, Ashgrove Labs. Its wording is invented, but each weakness is one that real cards have been criticised for. Click a section to see what it can and cannot tell you and what to ask; switch on red flags to see the problem in each."
      controls={
        <>
          <Toggle label="show red flags" checked={showFlags} onChange={setShowFlags} />
          <Readout label="sections reviewed" value={`${seen.length} / ${SECTIONS.length}`} color={C.blue} />
          <Divider />
          <ControlLabel>{current.title}</ControlLabel>
          <div style={{ fontSize: 13, lineHeight: 1.5 }}>
            <p style={{ margin: '0 0 8px' }}>
              <strong style={{ color: C.aqua }}>Can tell you: </strong>
              {current.can}
            </p>
            <p style={{ margin: '0 0 8px' }}>
              <strong style={{ color: C.rose }}>Cannot tell you: </strong>
              {current.cannot}
            </p>
            <p style={{ margin: 0 }}>
              <strong style={{ color: C.blue }}>Ask: </strong>
              {current.ask}
            </p>
          </div>
        </>
      }
    >
      <div style={card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
          <strong style={{ fontSize: 16 }}>Kestrel-3 System Card</strong>
          <span style={{ fontSize: 11, letterSpacing: 0.6, color: C.amber, fontWeight: 600 }}>FICTIONAL EXAMPLE</span>
        </div>
        <div style={{ color: C.muted, fontSize: 12, marginBottom: 10 }}>Ashgrove Labs · version 1.0 · published on release day</div>
        {SECTIONS.map((s) => {
          const active = s.id === selected
          return (
            <button
              key={s.id}
              onClick={() => pick(s.id)}
              aria-pressed={active}
              style={{
                display: 'block',
                width: '100%',
                textAlign: 'left',
                padding: '7px 10px',
                marginBottom: 4,
                borderRadius: 8,
                borderLeft: `3px solid ${active ? C.blue : 'transparent'}`,
                background: active ? tint(C.blue, 8) : 'transparent',
              }}
            >
              <div style={{ fontWeight: 600, marginBottom: 2 }}>
                {s.title}
                {seen.includes(s.id) && <span style={{ color: C.muted, fontWeight: 400, fontSize: 11 }}> · reviewed</span>}
              </div>
              {s.lines.map((l) => (
                <div key={l} style={{ color: C.muted }}>
                  {l}
                </div>
              ))}
              {showFlags && (
                <div
                  style={{
                    marginTop: 4,
                    padding: '3px 8px',
                    borderRadius: 6,
                    background: tint(C.rose, 12),
                    color: C.rose,
                    fontSize: 12,
                    fontWeight: 560,
                  }}
                >
                  Red flag: {s.flag}
                </div>
              )}
            </button>
          )
        })}
      </div>
    </Figure>
  )
}
