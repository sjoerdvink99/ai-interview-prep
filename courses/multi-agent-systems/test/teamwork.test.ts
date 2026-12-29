import { expect, test } from 'bun:test'
import {
  assignmentCost,
  bestAssignment,
  finishTime,
  firstComeAssignment,
  JOB,
  longestChain,
  schedule,
  totalWork,
} from '../src/lib/teamwork'

test('one agent needs the total work and four agents need the longest chain', () => {
  expect(totalWork(JOB)).toBe(24)
  expect(longestChain(JOB)).toBe(12)
  expect(finishTime(schedule(JOB, 1, 2))).toBe(24)
  expect(finishTime(schedule(JOB, 2))).toBe(16)
  expect(finishTime(schedule(JOB, 4))).toBe(12)
  expect(finishTime(schedule(JOB, 6))).toBe(12)
})

test('handoffs delay a team', () => {
  expect(finishTime(schedule(JOB, 4, 1))).toBe(14)
})

test('no agent does two tasks at once and no task starts before its inputs', () => {
  const slots = schedule(JOB, 3, 1)
  for (const slot of slots) {
    for (const other of slots) {
      if (other !== slot && other.agent === slot.agent) expect(other.end <= slot.start || other.start >= slot.end).toBe(true)
      if (JOB.find(({ id }) => id === slot.id)!.needs.includes(other.id)) expect(slot.start).toBeGreaterThanOrEqual(other.end)
    }
  }
})

test('assigning tasks one by one can cost more than looking at all of them', () => {
  const costs = [
    [2, 3, 9],
    [3, 8, 9],
    [6, 7, 5],
  ]
  expect(assignmentCost(costs, firstComeAssignment(costs))).toBe(15)
  expect(bestAssignment(costs)).toEqual([1, 0, 2])
  expect(assignmentCost(costs, bestAssignment(costs))).toBe(11)
})
