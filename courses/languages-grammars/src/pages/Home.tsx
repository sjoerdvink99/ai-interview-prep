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
        <p className="eyebrow">A visual curriculum</p>
        <h1>Languages, grammars and compilers, one picture at a time.</h1>
        <p className="lede">
          Seven modules take you from strings and automata to grammars, parsers, semantics and your own domain-specific language. Every
          concept comes with a figure you can run, the notation read aloud, and a lens on how formalisms shape representations between
          people and AI.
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
