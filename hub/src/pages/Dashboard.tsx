import { COURSES } from '@core/courses'
import { useProgress } from '@core/progressStore'
import { CourseCard } from '../components/CourseCard'
import { courseStatus } from '../lib/courseStatus'

export function Dashboard() {
  const progress = useProgress()
  const courses = COURSES.map((course) => ({ course, status: courseStatus(course, progress) }))
  const sum = (field: 'done' | 'total') => courses.reduce((total, { status }) => total + status[field], 0)
  return (
    <main className="hub">
      <header className="masthead">
        <h1>AI Interview Prep</h1>
        <p className="muted">
          {sum('done')} of {sum('total')} lessons complete
        </p>
      </header>
      <div className="course-grid">
        {courses.map(({ course, status }) => (
          <CourseCard key={course.id} course={course} status={status} />
        ))}
      </div>
      <footer className="hub-footer">
        <p className="muted">
          Your progress is saved in <code>progress.json</code> in the project folder. Copy that file to back it up.
        </p>
      </footer>
    </main>
  )
}
