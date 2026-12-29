import { useState, type ReactNode } from 'react'

export function Question({ children }: { children: ReactNode }) {
  return <div className="question">{children}</div>
}

export function Answer({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return open ? (
    <div className="answer">{children}</div>
  ) : (
    <button className="reveal" onClick={() => setOpen(true)}>
      Show answer
    </button>
  )
}
