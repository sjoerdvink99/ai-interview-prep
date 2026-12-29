import { useState } from 'react'
import { papersByModule, type PaperModule, type Papers } from '../papers'
import { href } from '../router'
import { Toggle } from '../viz/Figure'
import { PaperList } from './PaperList'

interface PapersPageProps<Id extends string> {
  papers: Papers<Id>
  modules: readonly PaperModule<Id>[]
  startHere: readonly Id[]
}

export function PapersPage<Id extends string>({ papers, modules, startHere }: PapersPageProps<Id>) {
  const [query, setQuery] = useState('')
  const [startOnly, setStartOnly] = useState(false)
  const q = query.trim().toLowerCase()
  const matches = (id: Id) => (!startOnly || startHere.includes(id)) && Object.values(papers[id]).join(' ').toLowerCase().includes(q)
  const sections = papersByModule(modules)
    .map(({ module, entries }) => ({
      module,
      lessons: new Map(entries.filter(({ id }) => matches(id)).map(({ id, lesson }) => [id, lesson])),
    }))
    .filter(({ lessons }) => lessons.size)
  return (
    <div className="lesson">
      <header className="lesson-header">
        <p className="eyebrow">Reference</p>
        <h1>Core papers</h1>
        <p className="lede">
          The {Object.keys(papers).length} papers and books this course is built on, with one sentence on what each one gives you. Short on
          time? Start with the {startHere.length} that everybody in the field knows.
        </p>
        <input
          className="search"
          aria-label="Search papers"
          placeholder="Search titles, authors or findings…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="papers-filter">
          <Toggle label={`Show only the ${startHere.length} to start with`} checked={startOnly} onChange={setStartOnly} />
        </div>
      </header>
      {sections.map(({ module, lessons }) => (
        <section key={module.id} className="papers-section">
          <h2>{module.title}</h2>
          <PaperList
            papers={papers}
            ids={[...lessons.keys()]}
            source={(id) => <a href={href(lessons.get(id)!.path)}>Lesson {lessons.get(id)!.number}</a>}
          />
        </section>
      ))}
      {!sections.length && <p className="muted">No paper matches your search.</p>}
    </div>
  )
}
