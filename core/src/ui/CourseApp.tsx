import { useEffect, useState, type ComponentType } from 'react'
import type { Cheatsheet } from '../cheatsheet'
import type { BaseMeta, Lesson, Module } from '../curriculum'
import { useRoute } from '../router'
import { CheatsheetPage } from './CheatsheetPage'
import { Sidebar, type NavLink } from './Sidebar'

export interface ReferencePage extends NavLink {
  Page: ComponentType
}

interface CourseAppProps<M extends BaseMeta> {
  courseId: string
  modules: readonly Module<M>[]
  findCheatsheet: (moduleId: string) => Cheatsheet | undefined
  Home: ComponentType
  LessonPage: ComponentType<{ lesson: Lesson<M> }>
  references: readonly ReferencePage[]
}

type PageProps<M extends BaseMeta> = Omit<CourseAppProps<M>, 'courseId'> & { route: string }

function Page<M extends BaseMeta>({ route, modules, findCheatsheet, Home, LessonPage, references }: PageProps<M>) {
  const [, section, moduleId, lessonId] = route.split('/')
  const module = modules.find(({ id }) => id === moduleId)
  const lesson = section === 'learn' ? module?.lessons.find(({ id }) => id === lessonId) : undefined
  if (lesson) return <LessonPage key={lesson.path} lesson={lesson} />
  const sheet = module && section === 'cheatsheet' ? findCheatsheet(module.id) : undefined
  if (module && sheet) return <CheatsheetPage key={module.id} module={module} sheet={sheet} />
  const reference = references.find(({ path }) => path === route)
  return reference ? <reference.Page /> : <Home />
}

export function CourseApp<M extends BaseMeta>({ courseId, ...pages }: CourseAppProps<M>) {
  const route = useRoute()
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
    setMenuOpen(false)
  }, [route])

  return (
    <div className={`shell ${menuOpen ? 'menu-open' : ''}`}>
      <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
          <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>
      <Sidebar courseId={courseId} route={route} modules={pages.modules} links={pages.references} />
      <main>
        <Page route={route} {...pages} />
      </main>
    </div>
  )
}
