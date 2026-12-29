import { useState } from 'react'
import type { BaseMeta, Module, Term } from '../curriculum'
import { href } from '../router'
import { TermTable } from './TermTable'

type GlossaryModule = Module<BaseMeta & { terms?: Term[] }>

export function GlossaryPage({ modules }: { modules: readonly GlossaryModule[] }) {
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  return (
    <div className="lesson">
      <header className="lesson-header">
        <p className="eyebrow">Reference</p>
        <h1>Glossary</h1>
        <p className="lede">Every term on the site, what it means in plain words, an example, and where it is introduced.</p>
        <input
          className="search"
          placeholder="Search terms, meanings or examples…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
        />
      </header>
      {modules.map((m) => {
        const rows = m.lessons.flatMap((l) =>
          (l.terms ?? []).filter((row) => !q || row.join(' ').toLowerCase().includes(q)).map((row) => ({ row, lesson: l })),
        )
        if (!rows.length) return null
        return (
          <section key={m.id} className="glossary-section">
            <h2>{m.title}</h2>
            <TermTable entries={rows.map((r) => r.row)} source={(i) => <a href={href(rows[i].lesson.path)}>{rows[i].lesson.number}</a>} />
          </section>
        )
      })}
    </div>
  )
}
