import type { ReactNode } from 'react'

const LABELS = {
  idea: 'Key idea',
  plain: 'In plain words',
  try: 'Try this',
  why: 'Why it matters today',
  now: 'Where things stand',
  compare: 'Compare',
  debate: 'The debate',
  think: 'Think it through',
  practice: 'In practice',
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
