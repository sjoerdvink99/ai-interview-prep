import type { Cheatsheet } from '../cheatsheet'
import type { BaseMeta, Module } from '../curriculum'
import { href } from '../router'
import './cheatsheet.css'
import { M } from './M'

function MathText({ children }: { children: string }) {
  return children.split('$').map((part, i) => (i % 2 ? <M key={i}>{part}</M> : part))
}

export function CheatsheetPage({ module, sheet }: { module: Module<BaseMeta>; sheet: Cheatsheet }) {
  return (
    <article className="cheatsheet">
      <header>
        <p className="eyebrow">Module {module.index} · Cheatsheet</p>
        <h1>{module.title}</h1>
      </header>
      <section>
        <h2>Key ideas</h2>
        <dl>
          {module.lessons.map((lesson) => (
            <div key={lesson.id}>
              <dt>
                <a href={href(lesson.path)}>{lesson.title}</a>
              </dt>
              <dd>{sheet.ideas[lesson.id]}</dd>
            </div>
          ))}
        </dl>
      </section>
      {sheet.formulas && (
        <section>
          <h2>Formulas</h2>
          <dl className="cheatsheet-formulas">
            {sheet.formulas.map(([tex, gives]) => (
              <div key={tex}>
                <dt>
                  <M>{tex}</M>
                </dt>
                <dd>
                  <MathText>{gives}</MathText>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      {sheet.terms && (
        <section>
          <h2>Terms</h2>
          <dl>
            {sheet.terms.map(([term, meaning]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{meaning}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      {sheet.numbers && (
        <section>
          <h2>Numbers</h2>
          <dl className="cheatsheet-numbers">
            {sheet.numbers.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      <section>
        <h2>Rules of thumb</h2>
        <ul>
          {sheet.rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </section>
    </article>
  )
}
