import { describe, expect, test } from 'bun:test'
import { join } from 'node:path'
import { renderToString } from 'katex'
import { readCatalog } from '../build/catalog'
import { LIMITS, type Cheatsheet } from '../src/cheatsheet'
import { COURSES, COURSES_DIR } from '../src/courses'

const root = join(import.meta.dir, '..', '..', COURSES_DIR)
const catalog = readCatalog(
  root,
  COURSES.map((course) => course.id),
)
const modules = Object.entries(catalog).flatMap(([course, entries]) =>
  entries.map((module) => [`${course}/${module.index}-${module.id}`, module] as const),
)

describe.each(modules)('cheatsheet of %s', (name, module) => {
  const load = async (): Promise<Cheatsheet> => {
    const [course, folder] = name.split('/')
    return (await import(join(root, course, 'src', 'content', folder, 'cheatsheet.ts'))).default
  }

  test('has one idea for every lesson', async () => {
    const { ideas } = await load()
    expect(Object.keys(ideas)).toEqual(module.lessons.map((lesson) => lesson.id))
  })

  test('stays within the limits', async () => {
    const { formulas, terms, numbers, rules } = await load()
    expect(formulas ?? terms ?? numbers).toBeDefined()
    for (const [key, entries] of Object.entries({ formulas, terms, numbers, rules })) {
      if (entries) expect(entries.length).toBeWithin(1, LIMITS[key as keyof typeof LIMITS] + 1)
    }
  })

  test('has no scaffold placeholders', async () => {
    expect(JSON.stringify(await load())).not.toMatch(/\bTODO\b/)
  })

  test('has valid formulas', async () => {
    const { formulas = [] } = await load()
    const parts = formulas.flatMap(([tex, gives]) => [tex, ...gives.split('$').filter((_, i) => i % 2)])
    for (const part of parts) expect(() => renderToString(part, { throwOnError: true, strict: false })).not.toThrow()
  })
})
