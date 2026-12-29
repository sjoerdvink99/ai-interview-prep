import type { LessonEntry, LessonsByCourse } from './catalog'
import { courseById, RENAMED_COURSES } from './courses'
import { lessonKey, type ProgressChange } from './progress'

const IMPORTED = 'study.imported.v1'
const MIGRATED = 'study.migrated.v1'
const PROGRESS = 'study.progress.v2'

interface SavedProgress {
  goals?: Record<string, boolean>
  completed?: Record<string, number>
}

function readJson<T>(key: string, fallback: T): T {
  try {
    return (JSON.parse(localStorage.getItem(key) ?? 'null') as T | null) ?? fallback
  } catch {
    return fallback
  }
}

const idsOf = (course: string) => [
  course,
  ...Object.entries(RENAMED_COURSES)
    .filter(([, to]) => to === course)
    .map(([from]) => from),
]

export function browserProgress(lessons: LessonsByCourse): ProgressChange[] {
  const imported = readJson<string[]>(IMPORTED, [])
  const migrated = readJson<string[]>(MIGRATED, [])
  const { goals = {}, completed = {} } = readJson<SavedProgress>(PROGRESS, {})

  const changesOf = (course: string, entries: readonly LessonEntry[]) => {
    const ids = idsOf(course)
    const legacyKey = ids.some((id) => migrated.includes(id)) ? undefined : courseById(course)?.legacyKey
    const legacy = legacyKey ? readJson<Record<string, boolean>>(legacyKey, {}) : {}
    return entries.flatMap((lesson): ProgressChange[] => {
      const keys = ids.map((id) => lessonKey({ course: id, path: lesson.path }))
      const finished = keys.map((key) => completed[key]).find((time) => time !== undefined)
      const ticked = (index: number) =>
        finished !== undefined || keys.some((key) => goals[`${key}#${index}`]) || legacy[`${lesson.id}#${index}`]
      const indices = lesson.goals.flatMap((_, index) => (ticked(index) ? [index] : []))
      if (!indices.length) return []
      const at = new Date(finished ?? 0).toISOString()
      return [{ type: 'goals', lesson: keys[0], indices, total: lesson.goals.length, done: true, at }]
    })
  }

  return Object.entries(lessons)
    .filter(([course]) => !imported.includes(course))
    .flatMap(([course, entries]) => changesOf(course, entries))
}

export function markImported(courses: readonly string[]) {
  localStorage.setItem(IMPORTED, JSON.stringify([...new Set([...readJson<string[]>(IMPORTED, []), ...courses])]))
}
