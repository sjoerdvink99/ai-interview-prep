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
        <h1>The math behind interpreting and steering neural networks, one picture at a time.</h1>
        <p className="lede">
          From reading notation to tracing circuits, erasing concepts and steering vision, language, diffusion and reinforcement-learning
          models. Every concept comes with a figure you can drag, the symbols written out in words, and goals to tick off.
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
