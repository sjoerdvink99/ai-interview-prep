export const NEEDED = 4

export type Layout = 'N' | 'N+1' | '2N'

export const BOARDS: Record<Layout, readonly number[]> = { N: [4], 'N+1': [5], '2N': [4, 4] }

export function moduleLoads(layout: Layout, broken: number, boardFails: boolean) {
  const boards = BOARDS[layout]
  const working = boards.map((modules, board) => (board === 0 ? (boardFails ? 0 : Math.max(0, modules - broken)) : modules))
  const share = NEEDED / boards.length
  const holding = working.map((modules) => modules >= share)
  const demand = NEEDED / Math.max(1, holding.filter(Boolean).length)
  const loads = working.map((modules, board) => (holding[board] ? demand / modules : 0))
  const on = holding.some(Boolean) && loads.every((load) => load <= 1)
  return { on, loads: on ? loads : loads.map(() => 0) }
}

export type Tier = 'I' | 'II' | 'III' | 'IV'

export type SitePart = 'grid' | 'generator' | 'spare generator' | 'UPS' | 'spare UPS' | 'path A' | 'path B' | 'cooling' | 'spare cooling'

export type Trouble = 'planned work' | 'sudden failure'

export type Outcome = 'on' | 'at risk' | 'off'

const BASIC: readonly SitePart[] = ['grid', 'generator', 'UPS', 'path A', 'cooling']
const SPARES: readonly SitePart[] = ['spare generator', 'spare UPS', 'spare cooling']

export const PARTS: Record<Tier, readonly SitePart[]> = {
  I: BASIC,
  II: [...BASIC, ...SPARES],
  III: [...BASIC, ...SPARES, 'path B'],
  IV: [...BASIC, ...SPARES, 'path B'],
}

export function tierOutcome(tier: Tier, part: SitePart | null, trouble: Trouble): Outcome {
  if (part === null || part === 'grid' || tier === 'IV') return 'on'
  if (tier === 'I') return 'off'
  if (tier === 'II' && part === 'path A') return 'off'
  return trouble === 'planned work' ? 'on' : 'at risk'
}

export const copiesAlive = (copies: readonly number[], down: readonly boolean[]) =>
  copies.reduce((sum, count, building) => sum + (down[building] ? 0 : count), 0)

export const hasMajority = (copies: readonly number[], down: readonly boolean[]) =>
  copiesAlive(copies, down) > copies.reduce((sum, count) => sum + count, 0) / 2
