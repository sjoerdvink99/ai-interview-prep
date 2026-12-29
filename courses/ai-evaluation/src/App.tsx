import { CourseApp, type ReferencePage } from '@core/ui/CourseApp'
import { GlossaryPage } from '@core/ui/GlossaryPage'
import { COURSE, findCheatsheet, modules } from './curriculum'
import { Home } from './pages/Home'
import { LessonPage } from './pages/LessonPage'

const references: ReferencePage[] = [{ path: '/glossary', label: 'Glossary', Page: () => <GlossaryPage modules={modules} /> }]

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
