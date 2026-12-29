import type { BaseMeta, Module } from './curriculum'

export interface Paper {
  authors: string
  year: number
  title: string
  venue: string
  url: string
  point: string
}

export type Papers<Id extends string = string> = Readonly<Record<Id, Paper>>

export type PaperModule<Id extends string = string> = Module<BaseMeta & { papers: Id[] }>

export function papersByModule<Id extends string>(modules: readonly PaperModule<Id>[]) {
  const seen = new Set<Id>()
  return modules.map((module) => ({
    module,
    entries: module.lessons.flatMap((lesson) =>
      lesson.papers.flatMap((id) => {
        if (seen.has(id)) return []
        seen.add(id)
        return [{ id, lesson }]
      }),
    ),
  }))
}
