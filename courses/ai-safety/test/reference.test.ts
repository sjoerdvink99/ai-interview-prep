import { expect, test } from 'bun:test'
import { join } from 'node:path'
import { Glob } from 'bun'
import { eventKey, EVENTS, formatDate, toYear } from '../src/lib/events'
import { JURISDICTIONS, ROWS } from '../src/lib/jurisdictions'

const content = join(import.meta.dir, '../src/content')
const lessons = new Set(
  [...new Glob('*/*.mdx').scanSync(content)].map((file) =>
    file.replace(/^\d+-/, '').replace(/\/\d+-|\.mdx$/g, (part) => (part[0] === '/' ? '/' : '')),
  ),
)

test('events are unique, dated and in order', () => {
  expect(new Set(EVENTS.map(eventKey)).size).toBe(EVENTS.length)
  for (const { date } of EVENTS) expect(date).toMatch(/^\d{4}(-(0[1-9]|1[0-2])(-\d{2})?)?$/)
  const years = EVENTS.map(({ date }) => toYear(date))
  expect(years).toEqual(years.toSorted((a, b) => a - b))
  expect(formatDate('2024-08')).toBe('Aug 2024')
})

test('events and jurisdictions link to existing lessons', () => {
  const linked = [...EVENTS, ...JURISDICTIONS].flatMap(({ lesson }) => lesson ?? [])
  expect(linked.filter((lesson) => !lessons.has(lesson))).toEqual([])
})

test('every jurisdiction fills in every row', () => {
  for (const { name, rows } of JURISDICTIONS) expect(Object.keys(rows).toSorted(), name).toEqual(ROWS.map(([id]) => id).toSorted())
})
