import { useState } from 'react'
import { href } from '@core/router'
import { lessons } from '../curriculum'

export function GlossaryPage() {
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const entries = lessons
    .flatMap((l) => (l.terms ?? []).map(([term, definition]) => ({ term, definition, lesson: l })))
    .filter((e) => !q || `${e.term} ${e.definition}`.toLowerCase().includes(q))
    .sort((a, b) => a.term.localeCompare(b.term, undefined, { sensitivity: 'base' }))
  const groups = [...new Set(entries.map((e) => e.term[0].toUpperCase()))]
  return (
    <div className="lesson">
      <header className="lesson-header">
        <p className="eyebrow">Reference</p>
        <h1>Glossary</h1>
        <p className="lede">Every technical word in the course, in plain language, with the lesson that introduces it.</p>
        <input className="search" placeholder="Search terms…" value={query} onChange={(e) => setQuery(e.target.value)} autoFocus />
      </header>
      {groups.map((g) => (
        <section key={g} className="notation-section">
          <h2>{g}</h2>
          <dl className="terms">
            {entries
              .filter((e) => e.term[0].toUpperCase() === g)
              .map((e) => (
                <div key={e.term + e.lesson.id}>
                  <dt>
                    {e.term} <a href={href(e.lesson.path)}>{e.lesson.number}</a>
                  </dt>
                  <dd>{e.definition}</dd>
                </div>
              ))}
          </dl>
        </section>
      ))}
    </div>
  )
}
