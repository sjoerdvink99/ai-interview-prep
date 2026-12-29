import { useState } from 'react'
import { href } from '@core/router'
import { findLesson } from '../curriculum'
import { JURISDICTIONS, ROWS } from '../lib/jurisdictions'

export function ComparePage() {
  const [chosen, setChosen] = useState(['eu', 'us', 'california', 'china'])
  const toggle = (id: string) => setChosen(chosen.includes(id) ? chosen.filter((c) => c !== id) : [...chosen, id])
  const shown = JURISDICTIONS.filter((s) => chosen.includes(s.id))
  return (
    <div className="lesson wide">
      <header className="lesson-header">
        <p className="eyebrow">Reference</p>
        <h1>Compare jurisdictions</h1>
        <p className="lede">
          Every government regulating AI answers the same questions: which uses to ban, what to demand of high-stakes systems, what the most
          capable models owe the public, and who enforces it. Pick the jurisdictions you want side by side. Laws here change often: this
          table reflects late 2026.
        </p>
        <div className="chip-row compare-picker">
          {JURISDICTIONS.map((s) => (
            <button key={s.id} className="chip" aria-pressed={chosen.includes(s.id)} onClick={() => toggle(s.id)}>
              {s.name}
            </button>
          ))}
        </div>
      </header>
      {shown.length ? (
        <div className="glossary-scroll">
          <table className="glossary compare">
            <thead>
              <tr>
                <th aria-label="Topic" />
                {shown.map((s) => {
                  const [m, l] = s.lesson?.split('/') ?? []
                  const lesson = m ? findLesson(m, l) : undefined
                  return (
                    <th key={s.id}>
                      {s.name}
                      <small>{s.kind}</small>
                      {lesson && <a href={href(lesson.path)}>Lesson {lesson.number} →</a>}
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([id, label]) => (
                <tr key={id}>
                  <td className="glossary-term">{label}</td>
                  {shown.map((s) => (
                    <td key={s.id}>{s.rows[id]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="muted">Pick at least one jurisdiction.</p>
      )}
    </div>
  )
}
