import { useSyncExternalStore } from 'react'
import { browserProgress, markImported } from './browserProgress'
import type { LessonsByCourse } from './catalog'
import { applyChanges, EMPTY_PROGRESS, lessonKey, parseProgress, type LessonRef, type Progress, type ProgressChange } from './progress'

export interface Transport {
  load: () => Promise<unknown>
  send: (changes: readonly ProgressChange[]) => Promise<unknown>
}

interface State {
  progress: Progress
  error: string | null
}

export function createProgressStore({ load, send }: Transport) {
  let confirmed = EMPTY_PROGRESS
  let pending: (readonly ProgressChange[])[] = []
  let state: State = { progress: confirmed, error: null }
  let queue: Promise<unknown> = Promise.resolve()
  const listeners = new Set<() => void>()

  const publish = (error: string | null) => {
    state = { progress: pending.reduce(applyChanges, confirmed), error }
    listeners.forEach((listener) => listener())
  }

  const enqueue = (request: () => Promise<unknown>, failure: string, changes?: readonly ProgressChange[]) => {
    const result = queue.then(async () => {
      let error: string | null = null
      try {
        confirmed = parseProgress(await request())
      } catch (cause) {
        error = `${failure} ${(cause as Error).message}`
      }
      pending = pending.filter((entry) => entry !== changes)
      publish(error)
      return error === null
    })
    queue = result
    return result
  }

  return {
    get: () => state,
    isSaving: () => pending.length > 0,
    subscribe: (listener: () => void) => {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
    refresh: () => enqueue(load, 'Your progress could not be loaded.'),
    change: (changes: readonly ProgressChange[]) => {
      pending = [...pending, changes]
      publish(state.error)
      return enqueue(() => send(changes), 'Your last change was not saved.', changes)
    },
  }
}

const PROGRESS_URL = '/api/progress'
const TIMEOUT_MS = 5000
const UNREACHABLE = 'The site cannot reach its server. Start it with "bun dev" and try again.'

async function request(init?: RequestInit): Promise<unknown> {
  const response = await fetch(PROGRESS_URL, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) }).catch(() => null)
  const body: unknown = await response?.json().catch(() => null)
  if (!response || !body) throw new Error(UNREACHABLE)
  if (!response.ok) throw new Error((body as { error?: string }).error ?? UNREACHABLE)
  return body
}

const store = createProgressStore({
  load: () => request(),
  send: (changes) =>
    request({
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(changes),
      keepalive: changes.length === 1,
    }),
})

const getProgress = () => store.get().progress

const getError = () => store.get().error

export const useProgress = () => useSyncExternalStore(store.subscribe, getProgress, getProgress)

export const useProgressError = () => useSyncExternalStore(store.subscribe, getError, getError)

export const setGoals = (lesson: LessonRef, indices: number[], done: boolean) =>
  store.change([{ type: 'goals', lesson: lessonKey(lesson), indices, total: lesson.goals.length, done, at: new Date().toISOString() }])

export const resetCourse = (course: string) => store.change([{ type: 'reset', course }])

export async function connectProgress(lessons: LessonsByCourse) {
  window.addEventListener('focus', store.refresh)
  window.addEventListener('pageshow', (event) => event.persisted && store.refresh())
  window.addEventListener('beforeunload', (event) => store.isSaving() && event.preventDefault())
  if (!(await store.refresh())) return
  const changes = browserProgress(lessons)
  if (!changes.length || (await store.change(changes))) markImported(Object.keys(lessons))
}
