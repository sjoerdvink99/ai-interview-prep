import { beforeEach, describe, expect, test } from 'bun:test'
import { browserProgress, markImported } from '../src/browserProgress'
import type { LessonEntry } from '../src/catalog'
import { applyChanges, EMPTY_PROGRESS, type ProgressChange } from '../src/progress'
import { createProgressStore } from '../src/progressStore'

const AT = '2026-12-28T10:00:00.000Z'
const tick = (id: string, done = true): ProgressChange => ({
  type: 'goals',
  lesson: `ai-safety:/learn/m/${id}`,
  indices: [0],
  total: 2,
  done,
  at: AT,
})

function fakeServer() {
  const server = { progress: EMPTY_PROGRESS, down: false }
  const answer = async (next: () => typeof EMPTY_PROGRESS) => {
    await Bun.sleep(1)
    if (server.down) throw new Error('Down.')
    return (server.progress = next())
  }
  const store = () =>
    createProgressStore({
      load: () => answer(() => server.progress),
      send: (changes) => answer(() => applyChanges(server.progress, changes)),
    })
  return { server, store }
}

const shown = (store: ReturnType<typeof createProgressStore>) => Object.keys(store.get().progress.lessons)

describe('progress store', () => {
  test('shows a change at once and confirms it later', async () => {
    const { server, store } = fakeServer()
    const tab = store()
    const saving = tab.change([tick('a')])
    expect(shown(tab)).toEqual(['ai-safety:/learn/m/a'])
    expect(tab.isSaving()).toBe(true)
    expect(await saving).toBe(true)
    expect(tab.isSaving()).toBe(false)
    expect(server.progress).toEqual(tab.get().progress)
  })

  test('undoes a change that fails and recovers afterwards', async () => {
    const { server, store } = fakeServer()
    const tab = store()
    await tab.change([tick('a')])
    server.down = true
    expect(await tab.change([tick('b')])).toBe(false)
    expect(shown(tab)).toEqual(['ai-safety:/learn/m/a'])
    expect(tab.get().error).toContain('not saved')
    server.down = false
    expect(await tab.refresh()).toBe(true)
    expect(tab.get().error).toBeNull()
  })

  test('keeps the order of quick clicks', async () => {
    const { server, store } = fakeServer()
    const tab = store()
    await Promise.all([tab.change([tick('a')]), tab.change([tick('a', false)]), tab.change([tick('a')]), tab.change([tick('a', false)])])
    expect(server.progress).toEqual(EMPTY_PROGRESS)
  })

  test('two open tabs do not erase each other', async () => {
    const { server, store } = fakeServer()
    const [one, two] = [store(), store()]
    await Promise.all([one.refresh(), two.refresh()])
    await Promise.all([one.change([tick('a')]), two.change([tick('b')])])
    expect(Object.keys(server.progress.lessons)).toHaveLength(2)
    await one.refresh()
    expect(shown(one)).toHaveLength(2)
  })

  test('an answer in the wrong format counts as a failure', async () => {
    const store = createProgressStore({ load: async () => '<html>', send: async () => ({}) })
    expect(await store.refresh()).toBe(false)
    expect(await store.change([tick('a')])).toBe(false)
    expect(shown(store)).toEqual([])
  })
})

describe('progress saved in the browser', () => {
  const entry = (id: string) => ({ id, path: `/learn/m/${id}`, goals: ['x', 'y'] }) as LessonEntry
  const lessons = { interpretability: [entry('a'), entry('b')], 'ai-safety': [entry('c')] }
  beforeEach(() => localStorage.clear())

  test('ticks, completion dates and old course names are carried over', () => {
    const time = Date.parse(AT)
    const saved = { goals: { 'ml-ai:/learn/m/a#1': true, 'ai-safety:/learn/m/c#0': true }, completed: { 'ml-ai:/learn/m/b': time } }
    localStorage.setItem('study.progress.v2', JSON.stringify(saved))
    const { lessons: result } = applyChanges(EMPTY_PROGRESS, browserProgress(lessons))
    expect(result).toEqual({
      'interpretability:/learn/m/a': { goals: [1] },
      'interpretability:/learn/m/b': { goals: [0, 1], completedAt: AT },
      'ai-safety:/learn/m/c': { goals: [0] },
    })
    expect(JSON.parse(localStorage.getItem('study.progress.v2')!)).toEqual(saved)
  })

  test('each course is copied only once', () => {
    localStorage.setItem(
      'study.progress.v2',
      JSON.stringify({ goals: { 'ai-safety:/learn/m/c#0': true, 'interpretability:/learn/m/a#0': true } }),
    )
    markImported(['ai-safety'])
    expect(browserProgress(lessons)).toHaveLength(1)
    markImported(['interpretability'])
    expect(browserProgress(lessons)).toEqual([])
  })

  test('the oldest format is read only when it was never carried over', () => {
    localStorage.setItem('steer.progress.v1', JSON.stringify({ 'a#0': true }))
    expect(browserProgress(lessons)).toHaveLength(1)
    localStorage.setItem('study.migrated.v1', JSON.stringify(['ml-ai']))
    expect(browserProgress(lessons)).toEqual([])
  })

  test('damaged browser data does not stop the site', () => {
    localStorage.setItem('study.progress.v2', '{"goals"')
    expect(browserProgress(lessons)).toEqual([])
  })
})
