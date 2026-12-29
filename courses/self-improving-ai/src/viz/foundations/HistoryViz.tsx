import { useState } from 'react'
import { Choices, Detail } from '@core/viz/Choices'
import { Figure } from '@core/viz/Figure'

const EVENTS = [
  {
    value: '1950',
    name: 'The child machine',
    text: 'Turing suggests building a simple machine that can learn and then teaching it, as you would teach a child.',
    changes: 'Everything the machine learns',
    test: 'A teacher',
  },
  {
    value: '1959',
    name: 'Checkers',
    text: 'Samuel lets a program play checkers against a copy of itself and keeps the version that plays better.',
    changes: 'The way it scores a position',
    test: 'Winning games',
  },
  {
    value: '1965',
    name: 'The intelligence explosion',
    text: 'Good asks what happens when a machine can design a better machine, which can then design an even better one.',
    changes: 'The whole design',
    test: 'Not specified',
  },
  {
    value: '2003',
    name: 'The Gödel machine',
    text: 'Schmidhuber describes a program that rewrites itself only after it has proved that the rewrite helps.',
    changes: 'Any part of its code',
    test: 'A mathematical proof',
  },
  {
    value: '2017',
    name: 'AlphaGo Zero',
    text: 'A network plays Go against itself, starting from random moves, and becomes stronger than every earlier version.',
    changes: 'The weights of the network',
    test: 'Winning games',
  },
  {
    value: '2025',
    name: 'The Darwin Gödel Machine',
    text: 'A coding agent rewrites its own code. Each new version must do well on real programming tasks.',
    changes: 'The code around the model',
    test: 'A benchmark',
  },
] as const

type Year = (typeof EVENTS)[number]['value']

export function HistoryViz() {
  const [year, setYear] = useState<Year>('1950')
  const event = EVENTS.find(({ value }) => value === year)!
  return (
    <Figure
      caption="Six steps in the history of the idea. Watch the last line, because the test is what changes most."
      controls={
        <Choices options={EVENTS.map(({ value, name }) => ({ value, label: `${value} · ${name}` }))} value={year} onChange={setYear} />
      }
    >
      <Detail
        title={`${event.value}. ${event.name}`}
        text={event.text}
        facts={[
          ['What changes', event.changes],
          ['What decides if it is better', event.test],
        ]}
      />
    </Figure>
  )
}
