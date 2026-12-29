import type { ReactNode } from 'react'

const LABELS = {
  idea: 'Key idea',
  example: 'Worked example',
  try: 'Try this',
  warn: 'Common mistake',
  research: 'For your research',
  plain: 'In short',
}

export function Callout({ type = 'idea', children }: { type?: keyof typeof LABELS; children: ReactNode }) {
  return (
    <aside className={`callout callout-${type}`}>
      <div className="callout-label">{LABELS[type]}</div>
      {children}
    </aside>
  )
}
