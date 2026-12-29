import { Check, Ring } from '@core/ui/Check'
import { CheatsheetLink } from '@core/ui/CheatsheetLink'
import { useCompletion } from '@core/hooks'
import { resetCourse } from '@core/progressStore'
import { href } from '@core/router'
import { COURSE, lessons, modules } from '../curriculum'
import { Timeline } from '../viz/Timeline'

export function Home() {
  const { isDone, share } = useCompletion()
  const next = lessons.find((l) => !isDone(l)) ?? lessons[0]
  const doneCount = lessons.filter(isDone).length
  return (
    <div className="home">
      <header className="hero">
        <p className="eyebrow">A visual course</p>
        <h1>How AI can go wrong, how we try to make it safe, and how the world is starting to regulate it.</h1>
        <p className="lede">
          From misuse and misalignment to evaluations, safeguards and company safety frameworks, then the laws themselves: the EU AI Act,
          American federal and state rules, China and the rest of the world, and what governing AI looks like inside an organisation. Every
          lesson has a figure you can play with, where things stand today, questions to check yourself, and goals to tick off.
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
      <section className="home-map">
        <header>
          <h2>A decade of AI safety and regulation</h2>
          <a className="link" href={href('/compare')}>
            Compare the EU, the U.S., China and others →
          </a>
        </header>
        <Timeline />
      </section>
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
