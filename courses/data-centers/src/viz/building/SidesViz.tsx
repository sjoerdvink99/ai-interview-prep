import { useState } from 'react'
import { Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const TOPICS = {
  jobs: {
    forNumber: '74,000 jobs',
    forText: 'Data centers support this many jobs a year in Virginia, mostly while they are being built.',
    againstNumber: 'about 50 jobs',
    againstText: 'This is what one typical building needs once it runs. About half are contractors.',
    ask: 'How many jobs are left five years after opening?',
  },
  taxes: {
    forNumber: '$1.3 billion',
    forText:
      'Loudoun County expects this from data centers in one budget year. It is 40% of the budget, and the tax rate for homes went down.',
    againstNumber: 'up to 80% off',
    againstText: 'El Paso gives Meta this discount on property tax for 15 years. Loudoun itself warns about leaning on one industry.',
    ask: 'What is left after the discounts, and for how many years?',
  },
  bills: {
    forNumber: 'lower prices',
    forText: 'From 2019 to 2025, US states with the fastest growing power use mostly saw average prices fall after inflation.',
    againstNumber: '$29.4 billion',
    againstText: 'The market monitor of the largest US grid says data centers added this much to what customers pay for reserve capacity.',
    ask: 'Who pays for the new lines and plants if the data center leaves?',
  },
  water: {
    forNumber: 'like an office',
    forText: 'Most data centers in Virginia use about the same water as a large office building, or less.',
    againstNumber: '9.5 million L',
    againstText:
      'This is the most that the El Paso site may use on one day, in a desert city. A few sites in Virginia also use far more than an office.',
    ask: 'How much on the hottest day, and is it drinking water?',
  },
  noise: {
    forNumber: '40 to 59 dB',
    forText: 'This was measured near homes in Virginia. It is typically under the local limits.',
    againstNumber: 'day and night',
    againstText: 'The hum never stops. That is what neighbors of at least 15 Virginia sites complained about.',
    ask: 'What does it sound like at 3 a.m. in the nearest bedroom?',
  },
} as const

type Topic = keyof typeof TOPICS

function Side({ title, number, text, color }: { title: string; number: string; text: string; color: string }) {
  return (
    <div className="panel" style={{ borderTop: `4px solid ${color}`, background: 'var(--surface-2)', borderRadius: 8, padding: 16 }}>
      <span className="control-label">{title}</span>
      <strong style={{ fontSize: 24, lineHeight: 1.2, color }}>{number}</strong>
      <p style={{ margin: 0, fontSize: 15, lineHeight: 1.55 }}>{text}</p>
    </div>
  )
}

export function SidesViz() {
  const [topic, setTopic] = useState<Topic>('jobs')
  const t = TOPICS[topic]
  return (
    <figure className="figure">
      <Segmented options={Object.keys(TOPICS) as Topic[]} value={topic} onChange={setTopic} />
      <div className="panels" style={{ margin: '16px 0' }} aria-live="polite">
        <Side title="The case for" number={t.forNumber} text={t.forText} color={C.aqua} />
        <Side title="The case against" number={t.againstNumber} text={t.againstText} color={C.orange} />
      </div>
      <p style={{ margin: 0 }}>
        <strong>A good question to ask.</strong> {t.ask}
      </p>
      <figcaption>
        Five topics from real public meetings, with the best number from each side. The sources are in the text below.
      </figcaption>
    </figure>
  )
}
