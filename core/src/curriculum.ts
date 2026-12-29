import type { MDXContent } from 'mdx/types'
import type { ModuleEntry } from './catalog'

export type NotationEntry = [tex: string, readAs: string, meaning: string]

export type Term = [term: string, meaning: string, example?: string]

export interface BaseMeta {
  title: string
  summary: string
  goals: string[]
}

export interface LessonFile<M extends BaseMeta> {
  default: MDXContent
  meta: M
}

export type Lesson<M extends BaseMeta> = M & {
  id: string
  course: string
  moduleId: string
  number: string
  path: string
  minutes: number
  Content: MDXContent
}

export interface Module<M extends BaseMeta> {
  id: string
  index: number
  title: string
  blurb: string
  lessons: Lesson<M>[]
}

export function buildCurriculum<M extends BaseMeta>(course: string, catalog: readonly ModuleEntry[], files: Record<string, LessonFile<M>>) {
  const modules: Module<M>[] = catalog.map(({ lessons, ...module }) => ({
    ...module,
    lessons: lessons.map((entry) => {
      const file = files[`./content/${entry.file}`]
      if (!file) throw new Error(`${course}: no MDX module for ${entry.file}`)
      return {
        ...file.meta,
        id: entry.id,
        course,
        moduleId: module.id,
        number: entry.number,
        path: entry.path,
        minutes: entry.minutes,
        Content: file.default,
      }
    }),
  }))
  const lessons = modules.flatMap((module) => module.lessons)
  return {
    modules,
    lessons,
    findLesson: (moduleId: string, lessonId: string) => lessons.find((lesson) => lesson.moduleId === moduleId && lesson.id === lessonId),
    lessonByPath: (path: string) => lessons.find((lesson) => lesson.path === path),
    moduleById: (id: string) => modules.find((module) => module.id === id),
  }
}
