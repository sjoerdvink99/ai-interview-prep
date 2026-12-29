import { CourseApp, type ReferencePage } from '@core/ui/CourseApp'
import { GlossaryPage } from '@core/ui/GlossaryPage'
import { PapersPage } from '@core/ui/PapersPage'
import { COURSE, findCheatsheet, modules } from './curriculum'
import { Home } from './pages/Home'
import { LessonPage } from './pages/LessonPage'
import { PAPERS, START_HERE } from './papers'

const references: ReferencePage[] = [
  { path: '/papers', label: 'Core papers', Page: () => <PapersPage papers={PAPERS} modules={modules} startHere={START_HERE} /> },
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
