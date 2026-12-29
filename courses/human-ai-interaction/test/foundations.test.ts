import { expect, test } from 'bun:test'
import { INBOX, mistakes, actionsWithAgent } from '../src/lib/inbox'
import { actThreshold, bestAction, expectedAct, expectedWait, type Utilities } from '../src/lib/initiative'

const u: Utilities = { helpWanted: 10, helpUnwanted: 2, missedNeed: 2, quietAndFine: 8 }

test('acting and waiting are worth the same at the threshold', () => {
  const p = actThreshold(u)
  expect(p).toBeCloseTo(6 / 14)
  expect(expectedAct(p, u)).toBeCloseTo(expectedWait(p, u))
})

test('the best action moves from waiting to asking to acting', () => {
  expect(bestAction(0.05, u, 1)).toBe('wait')
  expect(bestAction(0.4, u, 1)).toBe('ask')
  expect(bestAction(0.95, u, 1)).toBe('act')
})

test('a question that costs too much is never the best action', () => {
  for (let p = 0; p <= 1; p += 0.05) expect(bestAction(p, u, 5)).not.toBe('ask')
})

test('the agent leaves two mistakes in the inbox', () => {
  expect(mistakes(INBOX.map(({ agentKeeps }) => agentKeeps))).toBe(2)
  expect(actionsWithAgent(INBOX.length, 2)).toBe(11)
})
