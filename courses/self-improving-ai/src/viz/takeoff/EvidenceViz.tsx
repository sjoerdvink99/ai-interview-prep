import { useState } from 'react'
import { Bars } from '@core/viz/Bars'
import { Choices, Detail } from '@core/viz/Choices'
import { Figure } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const CLAIMS = [
  {
    value: 'product',
    label: 'The final system is better',
    bar: 'new tasks',
    share: 60,
    title: 'Test on tasks that did not guide the search',
    text: '60% of the 90 studies did this. Without it, part of the gain can be luck.',
  },
  {
    value: 'repeat',
    label: 'The method works again',
    bar: 'reruns',
    share: 22,
    title: 'Run the whole loop at least twice',
    text: '22% of the 90 studies report this. One good run may be an exception.',
  },
  {
    value: 'improver',
    label: 'The improver got better',
    bar: 'same start',
    share: 15,
    title: 'Compare the old and new improver from the same start with the same budget',
    text: 'Only 4 of the 26 studies that make this claim did the comparison, which is 15%.',
  },
] as const

type Claim = (typeof CLAIMS)[number]['value']

export function EvidenceViz() {
  const [claim, setClaim] = useState<Claim>('product')
  const index = CLAIMS.findIndex(({ value }) => value === claim)
  return (
    <Figure
      caption="Three claims about self-improvement, the test that each one needs, and the percentage of studies that did it. Data from Chen et al. (2026)."
      controls={
        <>
          <Choices options={CLAIMS} value={claim} onChange={setClaim} />
          <Detail title={CLAIMS[index].title} text={CLAIMS[index].text} />
        </>
      }
    >
      <Bars
        values={CLAIMS.map(({ share }) => share)}
        labels={CLAIMS.map(({ bar }) => bar)}
        domain={[0, 100]}
        digits={0}
        highlight={index}
        color={C.violet}
        width={360}
        height={260}
      />
    </Figure>
  )
}
