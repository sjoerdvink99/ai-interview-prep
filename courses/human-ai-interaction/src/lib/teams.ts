export const CASES = 40
export const PERSON_WRONG = 12
export const AI_WRONG = 8

export function overlap(shared: number, picking: number) {
  const disagree = PERSON_WRONG + AI_WRONG - 2 * shared
  const bothRight = CASES - PERSON_WRONG - AI_WRONG + shared
  return {
    disagree,
    bestAlone: 1 - Math.min(PERSON_WRONG, AI_WRONG) / CASES,
    ceiling: 1 - shared / CASES,
    team: (bothRight + picking * disagree) / CASES,
  }
}

export type Expert = 'different' | 'same'

export const aiAccuracy = (difficulty: number) => 0.99 - 0.5 * difficulty

export const expertAccuracy = (expert: Expert, difficulty: number) => (expert === 'different' ? 0.82 : 0.95 - 0.5 * difficulty)

export function deferred(expert: Expert, share: number, cases = 200) {
  let sum = 0
  for (let i = 0; i < cases; i++) {
    const difficulty = (i + 0.5) / cases
    sum += difficulty > 1 - share ? expertAccuracy(expert, difficulty) : aiAccuracy(difficulty)
  }
  return sum / cases
}

export type Level = 1 | 2 | 3 | 4 | 5
export type Role = 'you do it' | 'it asks you' | 'you approve' | 'it does it'

export interface PlanStep {
  name: string
  choice: boolean
  final: boolean
}

export const PLAN: readonly PlanStep[] = [
  { name: 'Set the goal and the budget', choice: true, final: false },
  { name: 'Search for hotels', choice: false, final: false },
  { name: 'Compare the prices', choice: false, final: false },
  { name: 'Pick a neighborhood', choice: true, final: false },
  { name: 'Read the reviews', choice: false, final: false },
  { name: 'Choose the hotel', choice: true, final: false },
  { name: 'Pay for the room', choice: false, final: true },
]

const MINUTES: Record<Role, number> = { 'you do it': 10, 'it asks you': 2, 'you approve': 1, 'it does it': 0 }

export function roleOf(level: Level, { choice, final }: PlanStep, index: number): Role {
  if (index === 0 || level === 1) return 'you do it'
  if (level === 2) return choice || final ? 'you do it' : 'it does it'
  if (level === 3) return choice ? 'it asks you' : final ? 'you approve' : 'it does it'
  if (level === 4) return final ? 'you approve' : 'it does it'
  return 'it does it'
}

export function attention(level: Level) {
  const roles = PLAN.map((step, i) => roleOf(level, step, i))
  return {
    minutes: roles.reduce((sum, role) => sum + MINUTES[role], 0),
    decidedAlone: PLAN.filter(({ choice, final }, i) => (choice || final) && roles[i] === 'it does it').length,
  }
}
