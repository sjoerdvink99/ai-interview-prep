import { Checkpoint } from '@core/ui/Checkpoint'
import { Answer, Question } from '@core/ui/Question'
import { href } from '@core/router'
import { Breakdown } from '@core/ui/Breakdown'
import { Callout } from '../components/Callout'
import { M } from '@core/ui/M'
import { NotationTable } from '@core/ui/NotationTable'
import { TermTable } from '@core/ui/TermTable'
import { lessons, modules, type Lesson } from '../curriculum'

const components = { Answer, Breakdown, Callout, M, Question }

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
        <div className="outcomes">
          <h2>After this lesson you can</h2>
          <ul>
            {lesson.goals.map((goal) => (
              <li key={goal}>{goal}</li>
            ))}
          </ul>
        </div>
      </header>
      <div className="prose">
        <lesson.Content components={components} />
      </div>
      {lesson.terms && (
        <section className="glossary-section">
          <h2>Words from this lesson</h2>
          <TermTable entries={lesson.terms} />
        </section>
      )}
      {lesson.notation && (
        <section className="notation-section">
          <h2>Symbols from this lesson</h2>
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
