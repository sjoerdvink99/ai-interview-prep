import { describe, expect, test } from 'bun:test'
import { COURSES, RENAMED_COURSES } from '../src/courses'
import {
  applyChanges,
  EMPTY_PROGRESS,
  hasGoal,
  isComplete,
  parseChanges,
  parseProgress,
  renameCourses,
  type ProgressChange,
} from '../src/progress'

const AT = '2026-12-28T10:00:00.000Z'
const LATER = '2026-12-29T10:00:00.000Z'
const lesson = (course: string) => ({ course, path: '/learn/m/l' })
const tick = (course: string, indices: number[], done = true, at = AT): ProgressChange => ({
  type: 'goals',
  lesson: `${course}:/learn/m/l`,
  indices,
  total: 2,
  done,
  at,
})

describe('changes', () => {
  test('a lesson is complete once every goal is ticked', () => {
    const half = applyChanges(EMPTY_PROGRESS, [tick('a', [1])])
    expect(hasGoal(half, lesson('a'), 1)).toBe(true)
    expect(isComplete(half, lesson('a'))).toBe(false)
    const full = applyChanges(half, [tick('a', [0])])
    expect(full.lessons['a:/learn/m/l']).toEqual({ goals: [0, 1], completedAt: AT })
    expect(isComplete(applyChanges(full, [tick('a', [0], false)]), lesson('a'))).toBe(false)
  })

  test('repeating a change keeps the first completion date', () => {
    const progress = applyChanges(EMPTY_PROGRESS, [tick('a', [0, 1]), tick('a', [0, 1], true, LATER)])
    expect(progress.lessons['a:/learn/m/l'].completedAt).toBe(AT)
  })

  test('unticking everything leaves no trace and the input is never modified', () => {
    const before = applyChanges(EMPTY_PROGRESS, [tick('a', [0])])
    expect(applyChanges(before, [tick('a', [0], false)])).toEqual(EMPTY_PROGRESS)
    expect(before.lessons['a:/learn/m/l'].goals).toEqual([0])
    expect(EMPTY_PROGRESS.lessons).toEqual({})
  })

  test('resetting a course leaves the others alone, also with a similar name', () => {
    const progress = applyChanges(EMPTY_PROGRESS, [tick('ai', [0]), tick('ai-safety', [0]), { type: 'reset', course: 'ai' }])
    expect(Object.keys(progress.lessons)).toEqual(['ai-safety:/learn/m/l'])
  })
})

describe('validation', () => {
  test.each(
    [
      null,
      [],
      {},
      [{ type: 'delete' }],
      [{ type: 'reset', course: '../x' }],
      [{ ...tick('a', [0]), lesson: '__proto__' }],
      [tick('a', [2])],
      [tick('a', [-1])],
      [{ ...tick('a', [0]), at: 'yesterday' }],
      [{ ...tick('a', [0]), done: 'yes' }],
      [tick('a', [0]), null],
    ].map((value) => ({ value })),
  )('rejects the change $value', ({ value }) => {
    expect(() => parseChanges(value)).toThrow()
  })

  test.each(
    [
      null,
      [],
      {},
      { version: 2, lessons: {} },
      { version: 1, lessons: { x: { goals: [0] } } },
      { version: 1, lessons: { 'a:/learn/m/l': {} } },
    ].map((value) => ({ value })),
  )('rejects the file $value', ({ value }) => {
    expect(() => parseProgress(value)).toThrow()
  })
})

describe('renamed courses', () => {
  test('progress moves to the new id and newer progress wins', () => {
    const progress = applyChanges(EMPTY_PROGRESS, [tick('old', [0, 1]), tick('other', [0])])
    expect(Object.keys(renameCourses(progress, { old: 'new' }).lessons).sort()).toEqual(['new:/learn/m/l', 'other:/learn/m/l'])
    const both = applyChanges(progress, [tick('new', [1])])
    expect(renameCourses(both, { old: 'new' }).lessons['new:/learn/m/l']).toEqual({ goals: [1] })
  })

  test('every rename points to a registered course', () => {
    const ids = COURSES.map((course) => course.id)
    for (const [from, to] of Object.entries(RENAMED_COURSES)) {
      expect(ids).toContain(to)
      expect(ids).not.toContain(from)
    }
  })
})
