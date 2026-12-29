import type { Course } from '@core/courses'

export function CourseIcon({ course, size = 22 }: { course: Course; size?: number }) {
  return (
    <svg className="course-icon" width={size} height={size} viewBox="0 0 32 32" style={{ color: course.accent }} aria-hidden>
      <path d={course.icon} />
    </svg>
  )
}
