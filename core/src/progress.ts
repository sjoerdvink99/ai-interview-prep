import { RENAMED_COURSES } from './courses.ts'

export interface LessonId {
  course: string
  path: string
}

export interface LessonRef extends LessonId {
  goals: readonly string[]
}

export interface LessonProgress {
  goals: number[]
  completedAt?: string
}

export interface Progress {
  version: 1
  lessons: Record<string, LessonProgress>
}

export type ProgressChange =
  { type: 'goals'; lesson: string; indices: number[]; total: number; done: boolean; at: string } | { type: 'reset'; course: string }

export const EMPTY_PROGRESS: Progress = { version: 1, lessons: {} }

const LESSON_KEY = /^[a-z0-9-]+:\/learn\/[a-z0-9-]+\/[a-z0-9-]+$/
const COURSE_ID = /^[a-z0-9-]+$/

export const lessonKey = ({ course, path }: LessonId) => `${course}:${path}`

const courseOf = (key: string) => key.slice(0, key.indexOf(':'))

export const hasGoal = (progress: Progress, lesson: LessonId, index: number) =>
  progress.lessons[lessonKey(lesson)]?.goals.includes(index) ?? false

export const isComplete = (progress: Progress, lesson: LessonId) => progress.lessons[lessonKey(lesson)]?.completedAt !== undefined

export function applyChange(progress: Progress, change: ProgressChange): Progress {
  if (change.type === 'reset') {
    const kept = Object.entries(progress.lessons).filter(([key]) => courseOf(key) !== change.course)
    return { ...progress, lessons: Object.fromEntries(kept) }
  }
  const { [change.lesson]: before, ...others } = progress.lessons
  const ticked = new Set(before?.goals)
  for (const index of change.indices) {
    if (change.done) ticked.add(index)
    else ticked.delete(index)
  }
  if (!ticked.size) return { ...progress, lessons: others }
  const goals = [...ticked].sort((a, b) => a - b)
  const complete = Array.from({ length: change.total }, (_, index) => index).every((index) => ticked.has(index))
  const lesson: LessonProgress = complete ? { goals, completedAt: before?.completedAt ?? change.at } : { goals }
  return { ...progress, lessons: { ...others, [change.lesson]: lesson } }
}

export const applyChanges = (progress: Progress, changes: readonly ProgressChange[]) => changes.reduce(applyChange, progress)

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

const isIndex = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 0

const isIndexList = (value: unknown): value is number[] => Array.isArray(value) && value.every(isIndex)

const isDate = (value: unknown): value is string => typeof value === 'string' && !Number.isNaN(Date.parse(value))

const isLessonProgress = (value: unknown): value is LessonProgress =>
  isRecord(value) && isIndexList(value.goals) && (value.completedAt === undefined || isDate(value.completedAt))

function isChange(value: unknown): value is ProgressChange {
  if (!isRecord(value)) return false
  if (value.type === 'reset') return typeof value.course === 'string' && COURSE_ID.test(value.course)
  if (value.type !== 'goals' || typeof value.lesson !== 'string' || !LESSON_KEY.test(value.lesson)) return false
  const { indices, total, done, at } = value
  return isIndex(total) && total > 0 && isIndexList(indices) && indices.every((i) => i < total) && typeof done === 'boolean' && isDate(at)
}

export function parseChanges(value: unknown): ProgressChange[] {
  if (!Array.isArray(value) || !value.length || !value.every(isChange)) throw new Error('This is not a valid progress change.')
  return value
}

export function parseProgress(value: unknown): Progress {
  if (!isRecord(value) || value.version !== 1 || !isRecord(value.lessons)) throw new Error('This is not a progress file.')
  for (const [key, lesson] of Object.entries(value.lessons)) {
    if (!LESSON_KEY.test(key) || !isLessonProgress(lesson)) throw new Error(`The entry "${key}" is not valid.`)
  }
  return value as unknown as Progress
}

export function renameCourses(progress: Progress, renames: Readonly<Record<string, string>> = RENAMED_COURSES): Progress {
  const isOld = (key: string) => Object.hasOwn(renames, courseOf(key))
  const entries = Object.entries(progress.lessons)
  if (!entries.some(([key]) => isOld(key))) return progress
  const moved = entries
    .filter(([key]) => isOld(key))
    .map(([key, lesson]) => [renames[courseOf(key)] + key.slice(courseOf(key).length), lesson])
  return { ...progress, lessons: Object.fromEntries([...moved, ...entries.filter(([key]) => !isOld(key))]) }
}
