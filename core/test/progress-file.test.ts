import { afterAll, beforeEach, describe, expect, test } from 'bun:test'
import { existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { handleProgress } from '../build/progressFile'
import type { Progress } from '../src/progress'

let folder = ''
let file = ''
const server = createServer((request, response) => void handleProgress(file, request, response))
await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'study-'))
  file = join(folder, 'progress.json')
})
afterAll(() => void server.close())

const tick = (id: string, index = 0) => ({
  type: 'goals',
  lesson: `ai-safety:/learn/m/${id}`,
  indices: [index],
  total: 2,
  done: true,
  at: '2026-12-28T10:00:00.000Z',
})
const post = (changes: unknown, headers: Record<string, string> = {}) =>
  fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(changes) })
const saved = () => JSON.parse(readFileSync(file, 'utf8')) as Progress

describe('progress file', () => {
  test('starts empty and creates no file until something is saved', async () => {
    expect(await (await fetch(url)).json()).toEqual({ version: 1, lessons: {} })
    expect(existsSync(file)).toBe(false)
  })

  test('saves a change to the file and returns the result', async () => {
    const response = await post([tick('a')])
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual(saved())
    expect(await (await fetch(url)).json()).toEqual(saved())
    expect(readdirSync(folder)).toEqual(['progress.json'])
  })

  test('keeps every change when many arrive at once', async () => {
    const ids = Array.from({ length: 60 }, (_, i) => `l${i}`)
    await Promise.all(ids.flatMap((id) => [post([tick(id, 0)]), post([tick(id, 1)])]))
    expect(Object.keys(saved().lessons)).toHaveLength(60)
    expect(Object.values(saved().lessons).every((lesson) => lesson.completedAt)).toBe(true)
  })

  test.each(['', '{"version":1,"lessons":{"a', '{"version":9}'])('never overwrites the damaged file %j', async (content) => {
    writeFileSync(file, content)
    expect((await fetch(url)).status).toBe(500)
    const response = await post([tick('a')])
    expect(response.status).toBe(500)
    expect(((await response.json()) as { error: string }).error).toContain(file)
    expect(readFileSync(file, 'utf8')).toBe(content)
  })

  test('refuses bad requests without touching the file', async () => {
    await post([tick('a')])
    const before = readFileSync(file, 'utf8')
    expect((await post([{ type: 'nonsense' }])).status).toBe(400)
    expect((await post([tick('b')], { origin: 'https://evil.example' })).status).toBe(403)
    expect((await post([tick('b')], { origin: 'null' })).status).toBe(403)
    expect((await post([tick('b')], { 'content-type': 'text/plain' })).status).toBe(415)
    expect((await fetch(url, { method: 'DELETE' })).status).toBe(405)
    expect((await post(['x'.repeat(1_100_000)])).status).toBe(413)
    expect(readFileSync(file, 'utf8')).toBe(before)
  })

  test('moves progress of renamed courses to the new id', async () => {
    writeFileSync(file, JSON.stringify({ version: 1, lessons: { 'ml-ai:/learn/m/l': { goals: [0] } } }))
    expect(Object.keys(((await (await fetch(url)).json()) as Progress).lessons)).toEqual(['interpretability:/learn/m/l'])
  })
})
