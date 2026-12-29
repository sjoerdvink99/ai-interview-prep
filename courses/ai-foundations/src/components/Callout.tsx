import type { ReactNode } from 'react'

const LABELS = {
  idea: 'Key idea',
  plain: 'In plain words',
  try: 'Try this',
  example: 'Worked example',
  real: 'In real models',
  note: 'Note',
  warn: 'Common pitfall',
}

export function Callout({ type = 'idea', children }: { type?: keyof typeof LABELS; children: ReactNode }) {
  return (
    <aside className={`callout callout-${type}`}>
      <div className="callout-label">{LABELS[type]}</div>
      {children}
    </aside>
  )
}
