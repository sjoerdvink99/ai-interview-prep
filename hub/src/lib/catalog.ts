import catalog from 'virtual:catalog'
import { flattenCatalog, type LessonEntry } from '@core/catalog'
import { courseHref } from '@core/courses'

const lessonsByCourse = flattenCatalog(catalog)

export const lessonsOf = (course: string) => lessonsByCourse[course] ?? []

export const lessonHref = (course: string, lesson: LessonEntry) => `${courseHref(course)}#${lesson.path}`
