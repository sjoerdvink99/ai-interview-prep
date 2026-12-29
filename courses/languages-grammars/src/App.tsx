import { CourseApp, type ReferencePage } from '@core/ui/CourseApp'
import { NotationPage } from '@core/ui/NotationPage'
import { COURSE, findCheatsheet, modules } from './curriculum'
import { GlossaryPage } from './pages/GlossaryPage'
import { Home } from './pages/Home'
import { LessonPage } from './pages/LessonPage'

const references: ReferencePage[] = [
  { path: '/notation', label: 'Notation index', Page: () => <NotationPage modules={modules} /> },
  { path: '/glossary', label: 'Glossary', Page: GlossaryPage },
]

export function App() {
  return (
    <CourseApp
      courseId={COURSE}
      modules={modules}
      findCheatsheet={findCheatsheet}
      Home={Home}
      LessonPage={LessonPage}
      references={references}
    />
  )
}
