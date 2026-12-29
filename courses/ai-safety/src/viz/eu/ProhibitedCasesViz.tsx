import { useState } from 'react'
import { ControlLabel, Divider, Figure, Readout } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type Verdict = 'banned' | 'high' | 'allowed'

const VERDICTS: { id: Verdict; label: string; color: string }[] = [
  { id: 'banned', label: 'banned', color: C.rose },
  { id: 'high', label: 'allowed, but high-risk', color: C.orange },
  { id: 'allowed', label: 'allowed', color: C.aqua },
]

const CASES: { title: string; text: string; answer: Verdict; rule: string; why: string }[] = [
  {
    title: 'Civic trust score',
    text: 'A city scores residents on unpaid fines, social media posts and volunteering, and uses the score to rank them for social housing.',
    answer: 'banned',
    rule: 'Article 5: social scoring',
    why: 'Scoring people on social behaviour and treating them worse in an unrelated context is social scoring. The ban covers public and private actors alike.',
  },
  {
    title: 'Face search engine',
    text: 'A start-up scrapes billions of face photos from public websites to build a face search tool it sells to police forces.',
    answer: 'banned',
    rule: 'Article 5: untargeted face scraping',
    why: 'Building or expanding a face recognition database by untargeted scraping from the internet or CCTV is banned outright. The Dutch data protection authority fined Clearview AI €30.5 million for this kind of database in 2024, under GDPR.',
  },
  {
    title: 'Stress-meter for agents',
    text: 'Call-centre software infers from their voices whether employees are stressed or irritated, and feeds this into performance reviews.',
    answer: 'banned',
    rule: 'Article 5: emotion recognition at work',
    why: 'Inferring the emotions of workers or students is banned, except for medical or safety reasons. A performance review is neither.',
  },
  {
    title: 'Angry-caller routing',
    text: 'The same software infers the emotions of customers on the line and routes angry callers to senior staff.',
    answer: 'high',
    rule: 'Annex III biometrics; Article 50 notice',
    why: 'The ban covers only the workplace and education. Emotion recognition of customers is allowed but listed as high-risk, and people must be told it is being used.',
  },
  {
    title: 'Who will burgle?',
    text: 'Police software predicts which individuals will commit burglary, based only on their personality traits and family background.',
    answer: 'banned',
    rule: 'Article 5: predicting crime from profiling',
    why: 'Assessing a person’s risk of offending based solely on profiling or personality traits is banned. Tools that support a human assessment already based on objective facts about criminal activity are allowed but high-risk; predicting crime hotspots by place is not covered by the ban.',
  },
  {
    title: 'Finding a missing child',
    text: 'With prior authorisation from a judge, police run live face recognition at a train station to find a specific abducted child.',
    answer: 'high',
    rule: 'Article 5 exception; Annex III biometrics',
    why: 'Real-time remote biometric identification by police in public is banned, except for a few narrow purposes such as searching for specific victims of abduction, with prior authorisation, and only where national law allows it. Remote biometric identification is also high-risk.',
  },
  {
    title: 'Pressure on the lonely',
    text: 'A companion chatbot is designed to detect cognitive decline in elderly users and push them into expensive subscriptions.',
    answer: 'banned',
    rule: 'Article 5: exploiting vulnerabilities',
    why: 'Exploiting vulnerabilities due to age, disability or a specific social or economic situation, in a way that causes or is likely to cause significant harm, is banned.',
  },
  {
    title: 'Credit scoring',
    text: 'A bank uses a model to score the creditworthiness of people applying for a mortgage.',
    answer: 'high',
    rule: 'Annex III: essential services',
    why: 'Credit scoring of individuals is a listed high-risk use (fraud detection is excluded). The bank must also carry out a fundamental rights impact assessment.',
  },
  {
    title: 'Inferring orientation',
    text: 'An ad platform uses face photos to infer users’ sexual orientation and target ads accordingly.',
    answer: 'banned',
    rule: 'Article 5: biometric categorisation',
    why: 'Using biometric data to infer race, political opinions, trade union membership, religious or philosophical beliefs, sex life or sexual orientation is banned.',
  },
  {
    title: 'Adaptive game',
    text: 'A video game uses AI to adjust the difficulty to the player’s skill.',
    answer: 'allowed',
    rule: 'minimal risk',
    why: 'No specific AI Act duties. Most AI is like this. Consumer protection and data protection law still apply.',
  },
  {
    title: 'Nudify app',
    text: 'An app takes photos of real people and generates realistic nude images of them, without their consent.',
    answer: 'banned',
    rule: 'Article 5, added by the Omnibus',
    why: 'Since 2 December 2026, the Omnibus bans AI systems that generate non-consensual intimate imagery or child sexual abuse material, including general tools where such output is reasonably foreseeable and they lack reasonable safeguards. Before that date, other EU and national laws applied, but not the AI Act ban.',
  },
  {
    title: 'Exam proctoring',
    text: 'A university uses software that flags suspected cheating in webcam footage during online exams.',
    answer: 'high',
    rule: 'Annex III: education',
    why: 'Monitoring students for prohibited behaviour during tests is a listed high-risk use. If it inferred students’ emotions, it would be banned.',
  },
]

const W = 460

export function ProhibitedCasesViz() {
  const [i, setI] = useState(0)
  const [picks, setPicks] = useState<(Verdict | null)[]>(CASES.map(() => null))
  const c = CASES[i]
  const pick = picks[i]
  const answered = picks.filter((p) => p !== null).length
  const right = picks.filter((p, k) => p === CASES[k].answer).length
  const truth = VERDICTS.find((v) => v.id === c.answer)!
  const choose = (v: Verdict) => setPicks(picks.map((p, k) => (k === i ? v : p)))
  const go = (d: number) => setI((i + d + CASES.length) % CASES.length)

  return (
    <Figure
      caption="Twelve short cases. For each, decide whether the AI Act bans it, allows it as a high-risk use with strict duties, or simply allows it, then read the reasoning. Real cases turn on details the cards leave out, such as whether harm is significant or whether national law authorises police use; the Commission’s February 2025 guidelines on prohibited practices give many more examples."
      controls={
        <>
          <ControlLabel>Cases</ControlLabel>
          <div className="chip-row">
            {CASES.map((k, n) => {
              const p = picks[n]
              const color = p === null ? C.blue : p === k.answer ? C.aqua : C.rose
              return (
                <button
                  key={k.title}
                  className="chip"
                  aria-pressed={n === i}
                  style={{ '--accent': color } as React.CSSProperties}
                  onClick={() => setI(n)}
                >
                  {p === null ? n + 1 : p === k.answer ? `${n + 1} ✓` : `${n + 1} ✗`}
                </button>
              )
            })}
          </div>
          <div className="chip-row">
            <button className="chip" onClick={() => go(-1)}>
              ← previous
            </button>
            <button className="chip" onClick={() => go(1)}>
              next →
            </button>
            <button className="chip" onClick={() => setPicks(CASES.map(() => null))}>
              reset
            </button>
          </div>
          <Divider />
          <Readout label="answered" value={`${answered} / ${CASES.length}`} />
          <Readout label="correct" value={`${right} / ${answered}`} color={C.aqua} />
          <Readout label="banned in set" value={`${CASES.filter((k) => k.answer === 'banned').length}`} color={C.rose} />
        </>
      }
    >
      <div style={{ width: '100%', maxWidth: W, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ border: `1.5px solid ${pick ? truth.color : C.faint}`, borderRadius: 12, padding: '16px 18px' }}>
          <div style={{ fontSize: 12, color: C.muted, marginBottom: 4 }}>
            case {i + 1} of {CASES.length}
          </div>
          <div style={{ fontSize: 17, fontWeight: 600, color: C.ink, marginBottom: 8 }}>{c.title}</div>
          <div style={{ fontSize: 15, lineHeight: 1.5, color: C.ink }}>{c.text}</div>
        </div>
        <div className="chip-row">
          {VERDICTS.map((v) => (
            <button
              key={v.id}
              className="chip"
              aria-pressed={pick === v.id}
              style={{ '--accent': v.color } as React.CSSProperties}
              onClick={() => choose(v.id)}
            >
              {v.label}
            </button>
          ))}
        </div>
        {pick && (
          <div style={{ fontSize: 14, lineHeight: 1.55, color: C.ink }}>
            <div style={{ fontWeight: 600, color: truth.color, marginBottom: 4 }}>
              {pick === c.answer ? 'Right: ' : 'Not quite: '}
              {truth.label} ({c.rule})
            </div>
            {c.why}
          </div>
        )}
      </div>
    </Figure>
  )
}
