import type { LessonEntry } from '@core/catalog'
import type { Course } from '@core/courses'
import { isComplete, type Progress } from '@core/progress'
import { lessonsOf } from './catalog'

export interface CourseStatus {
  total: number
  done: number
  next: LessonEntry | undefined
}

export function courseStatus(course: Course, progress: Progress): CourseStatus {
  const lessons = lessonsOf(course.id)
  const open = lessons.filter((lesson) => !isComplete(progress, { course: course.id, path: lesson.path }))
  return { total: lessons.length, done: lessons.length - open.length, next: open[0] }
}
