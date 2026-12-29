import catalog from 'virtual:catalog/languages-grammars'
import { buildCheatsheets, type Cheatsheet } from '@core/cheatsheet'
import {
  buildCurriculum,
  type Lesson as CourseLesson,
  type LessonFile,
  type Module as CourseModule,
  type NotationEntry,
} from '@core/curriculum'

export type TermEntry = [term: string, definition: string]

export interface LessonMeta {
  title: string
  summary: string
  plain?: string
  goals: string[]
  notation?: NotationEntry[]
  terms?: TermEntry[]
}

export type Lesson = CourseLesson<LessonMeta>

export type Module = CourseModule<LessonMeta>

export const COURSE = 'languages-grammars'

export const { modules, lessons, findLesson, lessonByPath, moduleById } = buildCurriculum(
  COURSE,
  catalog,
  import.meta.glob<LessonFile<LessonMeta>>('./content/*/*.mdx', { eager: true }),
)

export const findCheatsheet = buildCheatsheets(
  import.meta.glob<Cheatsheet>('./content/*/cheatsheet.ts', { eager: true, import: 'default' }),
)
