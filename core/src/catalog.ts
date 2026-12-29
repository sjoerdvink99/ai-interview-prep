export interface LessonEntry {
  id: string
  file: string
  path: string
  number: string
  moduleId: string
  title: string
  summary: string
  goals: string[]
  minutes: number
}

export interface ModuleEntry {
  id: string
  index: number
  title: string
  blurb: string
  lessons: LessonEntry[]
}

export type Catalog = Record<string, ModuleEntry[]>

export type LessonsByCourse = Record<string, LessonEntry[]>

export const flattenCatalog = (catalog: Catalog): LessonsByCourse =>
  Object.fromEntries(Object.entries(catalog).map(([course, modules]) => [course, modules.flatMap((module) => module.lessons)]))

export const lessonPath = (moduleId: string, lessonId: string) => `/learn/${moduleId}/${lessonId}`
