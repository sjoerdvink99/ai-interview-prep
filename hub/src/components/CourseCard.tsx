import { Ring } from '@core/ui/Check'
import { courseHref, type Course } from '@core/courses'
import { lessonHref } from '../lib/catalog'
import type { CourseStatus } from '../lib/courseStatus'
import { accent } from '../lib/style'
import { CourseIcon } from './CourseIcon'

export function CourseCard({ course, status: { total, done, next } }: { course: Course; status: CourseStatus }) {
  return (
    <article className="course-card" style={accent(course.accent)}>
      <header>
        <a href={courseHref(course.id)} className="course-title">
          <CourseIcon course={course} />
          <h2>{course.title}</h2>
        </a>
        <Ring value={total ? done / total : 0} size={40} />
      </header>
      <p className="muted course-blurb">{course.blurb}</p>
      <footer>
        {next ? (
          <a className="next-lesson" href={lessonHref(course.id, next)}>
            <small>
              {done ? 'Next' : 'Start'} · {next.minutes} min
            </small>
            {next.number} {next.title}
          </a>
        ) : (
          <span className="next-lesson">
            <small>Finished</small>All lessons complete
          </span>
        )}
        <span className="course-count">
          {done}/{total}
        </span>
      </footer>
    </article>
  )
}
