import { Checkpoint } from '@core/ui/Checkpoint'
import { Answer, Question } from '@core/ui/Question'
import { href } from '@core/router'
import { Callout } from '../components/Callout'
import { M } from '@core/ui/M'
import { NotationTable } from '@core/ui/NotationTable'
import { lessons, modules, type Lesson } from '../curriculum'

const components = { Callout, Question, Answer, M }

export function LessonPage({ lesson }: { lesson: Lesson }) {
  const module = modules.find((m) => m.id === lesson.moduleId)!
  const index = lessons.indexOf(lesson)
  const prev = lessons[index - 1]
  const next = lessons[index + 1]
  return (
    <article className="lesson">
      <header className="lesson-header">
        <p className="eyebrow">
          Module {module.index} · {module.title} · Lesson {lesson.number}
        </p>
        <h1>{lesson.title}</h1>
        <p className="lede">{lesson.summary}</p>
        {lesson.plain && (
          <aside className="plain">
            <div className="callout-label">In plain words</div>
            <p>{lesson.plain}</p>
          </aside>
        )}
      </header>
      <div className="prose">
        <lesson.Content components={components} />
      </div>
      {lesson.terms && (
        <section className="notation-section">
          <h2>Key terms</h2>
          <dl className="terms">
            {lesson.terms.map(([t, d]) => (
              <div key={t}>
                <dt>{t}</dt>
                <dd>{d}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      {lesson.notation && (
        <section className="notation-section">
          <h2>Notation reference</h2>
          <NotationTable entries={lesson.notation} />
        </section>
      )}
      <Checkpoint lesson={lesson} hint="Tick each goal once you could explain it to someone else." />
      <nav className="pager">
        {prev ? (
          <a href={href(prev.path)}>
            <small>Previous</small>
            {prev.number} {prev.title}
          </a>
        ) : (
          <span />
        )}
        {next && (
          <a href={href(next.path)} className="next">
            <small>Next</small>
            {next.number} {next.title}
          </a>
        )}
      </nav>
    </article>
  )
}
