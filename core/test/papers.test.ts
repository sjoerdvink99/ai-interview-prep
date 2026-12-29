import { describe, expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Glob } from 'bun'
import { COURSES, COURSES_DIR } from '../src/courses'
import type { Papers } from '../src/papers'

const root = join(import.meta.dir, '..', '..', COURSES_DIR)
const courses = COURSES.map(({ id }) => id).filter((id) => existsSync(join(root, id, 'src', 'papers.ts')))

describe.each(courses)('papers of %s', (course) => {
  const src = join(root, course, 'src')
  const cited = new Set(
    [...new Glob('content/*/*.mdx').scanSync(src)].flatMap((file) => {
      const list = readFileSync(join(src, file), 'utf8').match(/^ {2}papers: \[([^\]]*)\]/m)?.[1] ?? ''
      return [...list.matchAll(/'([^']+)'/g)].map(([, id]) => id)
    }),
  )
  const load = async (): Promise<{ PAPERS: Papers; START_HERE: string[] }> => import(join(src, 'papers.ts'))

  test('every cited paper is in the registry, and every paper is cited', async () => {
    const { PAPERS } = await load()
    expect([...cited].sort()).toEqual(Object.keys(PAPERS).sort())
  })

  test('every paper has its own link', async () => {
    const urls = Object.values((await load()).PAPERS).map(({ url }) => url)
    expect(urls.filter((url) => !url.startsWith('https://'))).toEqual([])
    expect(new Set(urls).size).toBe(urls.length)
  })

  test('the papers to start with exist', async () => {
    const { PAPERS, START_HERE } = await load()
    expect(START_HERE.filter((id) => !(id in PAPERS))).toEqual([])
  })
})
