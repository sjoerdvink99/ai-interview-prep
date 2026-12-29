import { useState } from 'react'
import { Detail } from '@core/viz/Choices'
import { Bars } from '@core/viz/Bars'
import { Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { contributions, FIELDS, PASS, POINTS, score, valueToPass, type Applicant, type Field } from '../../lib/loan'

const NAMES: Record<Field, string> = { income: 'income', debt: 'debt', years: 'years in job' }
const UNITS: Record<Field, (v: number) => string> = {
  income: (v) => `${Math.ceil(v)} thousand`,
  debt: (v) => `${Math.floor(v)} thousand`,
  years: (v) => `${Math.ceil(v)} years`,
}
type Kind = 'reasons' | 'change' | 'rules'

export function LoanViz() {
  const [applicant, setApplicant] = useState<Applicant>({ income: 45, debt: 14, years: 3 })
  const [kind, setKind] = useState<Kind>('reasons')
  const total = score(applicant)
  const approved = total >= PASS
  const set = (field: Field) => (value: number) => setApplicant({ ...applicant, [field]: value })
  return (
    <Figure
      caption="An invented loan model with three facts about a person. You need 50 points. The three explanations describe the same decision."
      controls={
        <>
          <Slider
            label="income, in thousands"
            value={applicant.income}
            onChange={set('income')}
            min={20}
            max={80}
            step={1}
            digits={0}
            color={C.blue}
          />
          <Slider
            label="debt, in thousands"
            value={applicant.debt}
            onChange={set('debt')}
            min={0}
            max={30}
            step={1}
            digits={0}
            color={C.rose}
          />
          <Slider
            label="years in job"
            value={applicant.years}
            onChange={set('years')}
            min={0}
            max={15}
            step={1}
            digits={0}
            color={C.violet}
          />
          <Divider />
          <Readout label="points" value={total} />
          <Readout label="decision" value={approved ? 'yes' : 'no'} color={approved ? C.aqua : C.rose} />
        </>
      }
    >
      <div className="figure-stack">
        <Segmented
          options={[
            { value: 'reasons', label: 'Reasons' },
            { value: 'change', label: 'What to change' },
            { value: 'rules', label: 'All rules' },
          ]}
          value={kind}
          onChange={setKind}
        />
        {kind === 'reasons' && (
          <Bars
            title="Points compared with an average person"
            values={contributions(applicant)}
            labels={FIELDS.map((field) => NAMES[field])}
            domain={[-45, 45]}
            digits={0}
            width={350}
            height={250}
            color={(i) => (contributions(applicant)[i] < 0 ? C.rose : C.aqua)}
          />
        )}
        {kind === 'change' &&
          (approved ? (
            <Detail title="Nothing to change" text="This person already gets the loan." />
          ) : (
            <Detail
              title="You would get the loan if one of these were true"
              text="Each line changes one fact and keeps the other two."
              facts={FIELDS.map((field) => {
                const value = valueToPass(applicant, field)!
                return [
                  NAMES[field],
                  value < 0 ? 'Not possible with this alone' : `${UNITS[field](value)} instead of ${applicant[field]}`,
                ] as const
              })}
            />
          ))}
        {kind === 'rules' && (
          <Detail
            title="How every decision is made"
            text="Start with 15 points. The answer is yes at 50 points or more."
            facts={FIELDS.map((field) => [
              NAMES[field],
              `${POINTS[field] > 0 ? 'plus' : 'minus'} ${Math.abs(POINTS[field])} for each ${field === 'years' ? 'year' : 'thousand'}`,
            ])}
          />
        )}
      </div>
    </Figure>
  )
}
