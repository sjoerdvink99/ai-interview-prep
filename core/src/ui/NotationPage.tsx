import { useState } from 'react'
import type { BaseMeta, Module, NotationEntry } from '../curriculum'
import { href } from '../router'
import { NotationTable } from './NotationTable'

type NotationModule = Module<BaseMeta & { notation?: NotationEntry[] }>

export function NotationPage({ modules }: { modules: readonly NotationModule[] }) {
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  return (
    <div className="lesson">
      <header className="lesson-header">
        <p className="eyebrow">Reference</p>
        <h1>Notation index</h1>
        <p className="lede">Every symbol in the curriculum, how to say it out loud, and where it is introduced.</p>
        <input
          className="search"
          placeholder="Search symbols, words or meanings…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
        />
      </header>
      {modules.map((m) => {
        const rows = m.lessons.flatMap((l) =>
          (l.notation ?? []).filter((row) => !q || row.join(' ').toLowerCase().includes(q)).map((row) => ({ row, lesson: l })),
        )
        if (!rows.length) return null
        return (
          <section key={m.id} className="notation-section">
            <h2>{m.title}</h2>
            <NotationTable
              entries={rows.map((r) => r.row)}
              source={(i) => <a href={href(rows[i].lesson.path)}>{rows[i].lesson.number}</a>}
            />
          </section>
        )
      })}
    </div>
  )
}
