import { afterAll, describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { readCatalog } from '../build/catalog'
import { COURSES, COURSES_DIR } from '../src/courses'

const root = join(import.meta.dir, '..', '..', COURSES_DIR)
const catalog = readCatalog(
  root,
  COURSES.map((course) => course.id),
)

describe('course content', () => {
  test('every registered course has modules and lessons', () => {
    for (const course of COURSES) {
      expect(catalog[course.id].length).toBeGreaterThan(0)
      for (const module of catalog[course.id]) expect(module.lessons.length).toBeGreaterThan(0)
    }
  })

  test('lesson paths are unique', () => {
    const paths = Object.entries(catalog).flatMap(([course, modules]) =>
      modules.flatMap((module) => module.lessons.map((l) => `${course}${l.path}`)),
    )
    expect(new Set(paths).size).toBe(paths.length)
  })

  test('no scaffold placeholders are left', () => {
    const unfinished = Object.entries(catalog).flatMap(([course, modules]) =>
      modules.flatMap((module) =>
        module.lessons
          .filter((lesson) => /\bTODO\b/.test(readFileSync(join(root, course, 'src', 'content', lesson.file), 'utf8')))
          .map((lesson) => `${course}${lesson.path}`),
      ),
    )
    expect(unfinished).toEqual([])
  })

  test('lesson numbers follow module and file order', () => {
    for (const modules of Object.values(catalog)) {
      modules.forEach((module, index) => {
        expect(module.index).toBe(index)
        module.lessons.forEach((lesson, i) => expect(lesson.number).toBe(`${index}.${i + 1}`))
      })
    }
  })
})

describe('validation', () => {
  const dirs: string[] = []
  afterAll(() => dirs.forEach((dir) => rmSync(dir, { recursive: true, force: true })))

  function fixture(files: Record<string, string>) {
    const dir = mkdtempSync(join(tmpdir(), 'study-catalog-'))
    dirs.push(dir)
    for (const [path, content] of Object.entries(files)) {
      mkdirSync(dirname(join(dir, 'c', 'src', 'content', path)), { recursive: true })
      writeFileSync(join(dir, 'c', 'src', 'content', path), content)
    }
    return () => readCatalog(dir, ['c'])
  }

  const meta = `export const meta = { title: 'T', summary: 'S', goals: ['G'] }\n\n`
  const module = JSON.stringify({ title: 'M', blurb: 'B' })

  test('accepts a well-formed module', () => {
    const read = fixture({
      '0-intro/module.json': module,
      '0-intro/01-start.mdx': `${meta}<Question>\nQ?\n\n<Answer>\nA.\n</Answer>\n</Question>\n`,
    })
    const [entry] = read().c
    expect(entry.lessons[0].path).toBe('/learn/intro/start')
  })

  test.each([
    ['a missing module.json', { '0-intro/01-start.mdx': meta }, /module\.json/],
    ['a gap in module prefixes', { '1-intro/module.json': module, '1-intro/01-start.mdx': meta }, /expected prefix 0/],
    ['a badly named lesson', { '0-intro/module.json': module, '0-intro/start.mdx': meta }, /<nn>-<kebab-id>\.mdx/],
    [
      'missing goals',
      { '0-intro/module.json': module, '0-intro/01-start.mdx': `export const meta = { title: 'T', summary: 'S', goals: [] }\n` },
      /meta\.goals/,
    ],
    [
      'a question without an answer',
      { '0-intro/module.json': module, '0-intro/01-start.mdx': `${meta}<Question>\nQ?\n</Question>\n` },
      /no <Answer>/,
    ],
  ])('rejects %s', (_, files, message) => {
    expect(fixture(files as Record<string, string>)).toThrow(message)
  })
})
