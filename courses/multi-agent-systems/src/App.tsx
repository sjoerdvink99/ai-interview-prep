import { CourseApp, type ReferencePage } from '@core/ui/CourseApp'
import { GlossaryPage } from '@core/ui/GlossaryPage'
import { NotationPage } from '@core/ui/NotationPage'
import { COURSE, findCheatsheet, modules } from './curriculum'
import { Home } from './pages/Home'
import { LessonPage } from './pages/LessonPage'

const references: ReferencePage[] = [
  { path: '/notation', label: 'Notation index', Page: () => <NotationPage modules={modules} /> },
  { path: '/glossary', label: 'Glossary', Page: () => <GlossaryPage modules={modules} /> },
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
