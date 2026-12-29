import { Check, Ring } from '@core/ui/Check'
import { CheatsheetLink } from '@core/ui/CheatsheetLink'
import { useCompletion } from '@core/hooks'
import { resetCourse } from '@core/progressStore'
import { href } from '@core/router'
import { COURSE, lessons, modules } from '../curriculum'

export function Home() {
  const { isDone, share } = useCompletion()
  const next = lessons.find((l) => !isDone(l)) ?? lessons[0]
  const doneCount = lessons.filter(isDone).length
  return (
    <div className="home">
      <header className="hero">
        <p className="eyebrow">A visual course</p>
        <h1>How can AI make itself better?</h1>
        <p className="lede">
          An AI proposes a change, tests it, keeps what works and starts again. This course explains that loop, from fixing one answer to
          agents that rewrite their own code, and shows where it breaks. It follows the core papers of the field, from 1950 to today. Every
          lesson has a figure to play with. The <a href={href('/papers')}>core papers</a> page links to all of them.
        </p>
        <div className="hero-actions">
          <a className="button primary" href={href(next.path)}>
            {doneCount ? 'Continue' : 'Start'}: {next.number} {next.title}
          </a>
          <span className="muted">
            {doneCount} of {lessons.length} lessons complete
          </span>
        </div>
      </header>
      <div className="module-grid">
        {modules.map((m) => (
          <section key={m.id} className="module-card">
            <header>
              <div>
                <p className="eyebrow">Module {m.index}</p>
                <h2>{m.title}</h2>
              </div>
              <Ring value={share(m.lessons)} />
            </header>
            <p className="muted">{m.blurb}</p>
            <ol>
              {m.lessons.map((l) => (
                <li key={l.id}>
                  <a href={href(l.path)}>
                    <Check done={isDone(l)} size={16} />
                    <span className="lesson-number">{l.number}</span>
                    <span>{l.title}</span>
                  </a>
                </li>
              ))}
              <li>
                <CheatsheetLink moduleId={m.id} size={16} />
              </li>
            </ol>
          </section>
        ))}
      </div>
      {doneCount > 0 && (
        <footer className="home-footer">
          <button className="link" onClick={() => confirm('Reset all progress for this course?') && resetCourse(COURSE)}>
            Reset progress
          </button>
        </footer>
      )}
    </div>
  )
}
