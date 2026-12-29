import { range } from '@core/lib/math'

export interface Skill {
  id: string
  name: string
  ownSteps: number
  needs: readonly string[]
}

export const SKILLS: readonly Skill[] = [
  { id: 'wood', name: 'Chop wood', ownSteps: 2, needs: [] },
  { id: 'table', name: 'Make a crafting table', ownSteps: 1, needs: ['wood'] },
  { id: 'pickaxe', name: 'Make a wooden pickaxe', ownSteps: 2, needs: ['wood', 'table'] },
  { id: 'stone', name: 'Mine stone', ownSteps: 2, needs: ['pickaxe'] },
  { id: 'furnace', name: 'Build a furnace', ownSteps: 1, needs: ['stone', 'table'] },
  { id: 'iron', name: 'Smelt iron', ownSteps: 3, needs: ['furnace', 'stone'] },
]

const byId = (id: string) => SKILLS.find((skill) => skill.id === id)!

export const stepsFromScratch = (id: string): number =>
  byId(id).ownSteps + byId(id).needs.reduce((sum, need) => sum + stepsFromScratch(need), 0)

export const stepsWithLibrary = (id: string, known: ReadonlySet<string>): number =>
  byId(id).ownSteps + byId(id).needs.reduce((sum, need) => sum + (known.has(need) ? 1 : stepsWithLibrary(need, known)), 0)

export function playbook({ rounds, learned, lost }: { rounds: number; learned: number; lost: number }) {
  let rewritten = 0
  return range(rounds + 1).map((round) => {
    const point = { round, added: round * learned, rewritten }
    rewritten = (rewritten + learned) * (1 - lost)
    return point
  })
}
