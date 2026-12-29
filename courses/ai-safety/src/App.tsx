import { CourseApp, type ReferencePage } from '@core/ui/CourseApp'
import { GlossaryPage } from '@core/ui/GlossaryPage'
import { COURSE, findCheatsheet, modules } from './curriculum'
import { ComparePage } from './pages/ComparePage'
import { Home } from './pages/Home'
import { LessonPage } from './pages/LessonPage'
import { TimelinePage } from './pages/TimelinePage'

const references: ReferencePage[] = [
  { path: '/timeline', label: 'Timeline', Page: TimelinePage },
  { path: '/compare', label: 'Compare jurisdictions', Page: ComparePage },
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
