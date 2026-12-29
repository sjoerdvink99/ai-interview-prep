import { cheatsheetPath } from '../cheatsheet'
import { courseById } from '../courses'
import type { BaseMeta, Module } from '../curriculum'
import { useCompletion } from '../hooks'
import { href } from '../router'
import { Check } from './Check'
import { CheatsheetLink } from './CheatsheetLink'

export interface NavLink {
  path: string
  label: string
}

interface SidebarProps {
  courseId: string
  route: string
  modules: readonly Module<BaseMeta>[]
  links: readonly NavLink[]
}

const OVERVIEW: NavLink = { path: '/', label: 'Overview' }

export function Sidebar({ courseId, route, modules, links }: SidebarProps) {
  const { isDone, share } = useCompletion()
  const course = courseById(courseId)
  const percentage = `${Math.round(share(modules.flatMap((module) => module.lessons)) * 100)}%`
  return (
    <nav className="sidebar">
      <a className="home-link" href="/">
        ← All courses
      </a>
      <a className="brand" href={href('/')}>
        <svg width="22" height="22" viewBox="0 0 32 32" aria-hidden>
          <path d={course?.icon} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {course?.title}
      </a>
      <div className="overall">
        <div className="bar">
          <span style={{ width: percentage }} />
        </div>
        <small>{percentage} of the curriculum</small>
      </div>
      <div className="nav-links">
        {[OVERVIEW, ...links].map(({ path, label }) => (
          <a key={path} href={href(path)} className={route === path ? 'active' : ''}>
            {label}
          </a>
        ))}
      </div>
      {modules.map((module) => (
        <section key={module.id}>
          <h3>
            <span>{module.index}</span>
            {module.title}
          </h3>
          <ol>
            {module.lessons.map((lesson) => (
              <li key={lesson.id}>
                <a href={href(lesson.path)} className={route === lesson.path ? 'active' : ''}>
                  <Check done={isDone(lesson)} size={15} />
                  <span>{lesson.title}</span>
                </a>
              </li>
            ))}
            <li>
              <CheatsheetLink moduleId={module.id} size={15} active={route === cheatsheetPath(module.id)} />
            </li>
          </ol>
        </section>
      ))}
    </nav>
  )
}
