import type { ReactNode } from 'react'

const LABELS = {
  idea: 'Key idea',
  plain: 'In plain words',
  try: 'Try this',
  example: 'Worked example',
  research: 'From the research',
  interview: 'In the interview',
  prod: 'In production',
  warn: 'Common mistake',
}

export function Callout({ type = 'idea', children }: { type?: keyof typeof LABELS; children: ReactNode }) {
  return (
    <aside className={`callout callout-${type}`}>
      <div className="callout-label">{LABELS[type]}</div>
      {children}
    </aside>
  )
}
