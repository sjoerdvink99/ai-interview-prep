import catalog from 'virtual:catalog/multi-agent-systems'
import { buildCheatsheets, type Cheatsheet } from '@core/cheatsheet'
import {
  buildCurriculum,
  type Lesson as CourseLesson,
  type LessonFile,
  type Module as CourseModule,
  type NotationEntry,
  type Term,
} from '@core/curriculum'

export interface LessonMeta {
  title: string
  summary: string
  goals: string[]
  notation?: NotationEntry[]
  terms?: Term[]
}

export type Lesson = CourseLesson<LessonMeta>

export type Module = CourseModule<LessonMeta>

export const COURSE = 'multi-agent-systems'

export const { modules, lessons, findLesson, lessonByPath, moduleById } = buildCurriculum(
  COURSE,
  catalog,
  import.meta.glob<LessonFile<LessonMeta>>('./content/*/*.mdx', { eager: true }),
)

export const findCheatsheet = buildCheatsheets(
  import.meta.glob<Cheatsheet>('./content/*/cheatsheet.ts', { eager: true, import: 'default' }),
)
