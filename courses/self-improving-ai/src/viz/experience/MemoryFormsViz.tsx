import { useState } from 'react'
import { Figure, Readout, Segmented } from '@core/viz/Figure'

const FORMS = {
  log: {
    label: 'Full log',
    body: '1. open shop.example\n2. type "red shoes size 9" in search\n3. click result 1, page is slow, wait\n4. size 9 is sold out, go back\n5. click result 3\n6. choose size 9, add to cart\n7. open cart, pay with saved card',
    helps: 'Buying the same shoes again',
  },
  workflow: {
    label: 'Routine',
    body: 'To buy {item} in {size}:\n1. search for {item}\n2. open a result and check that {size} is in stock\n3. add to cart\n4. pay with saved card',
    helps: 'Buying anything in this shop',
  },
  insight: {
    label: 'Advice',
    body: 'Check that something is available before you spend steps on it.',
    helps: 'Shops, bookings and many other tasks',
  },
} as const

type Form = keyof typeof FORMS

export function MemoryFormsViz() {
  const [form, setForm] = useState<Form>('log')
  const { body, helps } = FORMS[form]
  return (
    <Figure
      caption="One invented shopping task, stored in three forms."
      controls={
        <>
          <Segmented
            options={(Object.keys(FORMS) as Form[]).map((value) => ({ value, label: FORMS[value].label }))}
            value={form}
            onChange={setForm}
          />
          <Readout label="words to read" value={body.split(/\s+/).length} />
          <p className="note">
            <strong>Helps with</strong> {helps.charAt(0).toLowerCase() + helps.slice(1)}.
          </p>
        </>
      }
    >
      <pre className="code-box">{body}</pre>
    </Figure>
  )
}
