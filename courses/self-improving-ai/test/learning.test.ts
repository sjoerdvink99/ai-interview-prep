import { expect, test } from 'bun:test'
import { coverage } from '../src/lib/answers'
import { playbook, SKILLS, stepsFromScratch, stepsWithLibrary } from '../src/lib/memory'
import { bestOnAverage, CANDIDATES, gainFrom, pipeline, winnersPerTask } from '../src/lib/prompts'
import { closest, challengerReward, overlap, POOL, PROPOSALS, aimAtGoal, reachesGoal, seekNovelty } from '../src/lib/tasks'
import { accuracy, advantages, AFTER, BEFORE, QUESTIONS, reinforce, selfReward, selfTaught } from '../src/lib/training'

test('a skill library makes late skills cheap', () => {
  const all = new Set(SKILLS.map(({ id }) => id))
  expect(stepsFromScratch('iron')).toBe(25)
  expect(stepsWithLibrary('iron', all)).toBe(5)
  expect(stepsWithLibrary('iron', new Set())).toBe(25)
})

test('a memory that is rewritten stops growing', () => {
  const last = playbook({ rounds: 40, learned: 3, lost: 0.2 })[40]
  expect(last.added).toBe(120)
  expect(last.rewritten).toBeCloseTo(12, 1)
})

test('the best prompt on average hides the winners of single tasks', () => {
  expect(bestOnAverage(CANDIDATES).name).toBe('A')
  expect(winnersPerTask(CANDIDATES).map(({ name }) => name)).toEqual(['A', 'B', 'C', 'E'])
})

test('fixing the weakest step of a pipeline gains most', () => {
  const steps = [0.9, 0.6, 0.95]
  expect(pipeline(steps)).toBeCloseTo(0.513)
  expect(gainFrom(steps, 1, 0.05)).toBeGreaterThan(gainFrom(steps, 0, 0.05))
})

test('self-teaching stops at the gap unless the answer is shown', () => {
  expect(selfTaught(14, false).known).toBe(12)
  expect(selfTaught(14, true).known).toBe(QUESTIONS.length)
})

test('a writer cannot pass its judge', () => {
  const fixed = selfReward(30, 0)[30]
  expect(fixed.writer).toBeLessThanOrEqual(55)
  expect(selfReward(30, 0.1)[30].writer).toBeGreaterThan(80)
})

test('reinforcement moves chance to the approach that works', () => {
  const chances = reinforce(20)
  expect(chances.reduce((sum, chance) => sum + chance, 0)).toBeCloseTo(1)
  expect(chances[3]).toBeGreaterThan(0.9)
  expect(accuracy(chances)).toBeGreaterThan(accuracy(reinforce(0)))
  expect(advantages([1, 0, 0, 0])).toEqual([0.75, -0.25, -0.25, -0.25])
})

test('the trained model wins with one try and loses with many', () => {
  expect(coverage(AFTER, 1)).toBeGreaterThan(coverage(BEFORE, 1))
  expect(coverage(AFTER, 100)).toBeLessThan(coverage(BEFORE, 100))
})

test('overlap counts shared words in order', () => {
  expect(overlap('a b c', 'a b c')).toBe(1)
  expect(overlap('a b', 'c d')).toBe(0)
  expect(PROPOSALS.filter((text) => closest(text, POOL) < 0.7)).toHaveLength(3)
})

test('the challenger earns most at one half', () => {
  expect(challengerReward(0.5)).toBe(1)
  expect(challengerReward(0)).toBe(0)
  expect(challengerReward(1)).toBe(0)
})

test('aiming at the goal gets stuck and novelty arrives', () => {
  expect(reachesGoal(aimAtGoal(200))).toBe(false)
  expect(reachesGoal(seekNovelty(60))).toBe(false)
  expect(reachesGoal(seekNovelty(80))).toBe(true)
})
