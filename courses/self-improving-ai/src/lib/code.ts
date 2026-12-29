import { range, seeded } from '@core/lib/math'

export const CAPACITY = 100

const random = seeded(2547)
export const ITEMS = range(30).map(() => 20 + Math.floor(random() * 46))

export type Rule = 'first' | 'fullest' | 'emptiest' | 'gap'

const SCORES: Record<Rule, (room: number, index: number) => number> = {
  first: (_, index) => -index,
  fullest: (room) => -room,
  emptiest: (room) => room,
  gap: (room) => (room <= 4 ? 1000 - room : room >= 20 ? 500 - room : -room),
}

export function pack(items: readonly number[], rule: Rule) {
  const bins: number[][] = []
  for (const item of items) {
    const rooms = bins.map((bin) => CAPACITY - bin.reduce((sum, size) => sum + size, 0) - item)
    const options = rooms.map((room, index) => ({ room, index })).filter(({ room }) => room >= 0)
    if (!options.length) {
      bins.push([item])
      continue
    }
    const score = SCORES[rule]
    const best = options.reduce((a, b) => (score(b.room, b.index) > score(a.room, a.index) ? b : a))
    bins[best.index].push(item)
  }
  return bins
}

export const fewestPossible = (items: readonly number[]) => Math.ceil(items.reduce((sum, size) => sum + size, 0) / CAPACITY)

export function improve({ rounds, growth, ceiling }: { rounds: number; growth: number; ceiling: number }) {
  let [program, skill] = [10, 0.06]
  return range(rounds + 1).map((round) => {
    const point = { round, program, skill }
    program += skill * (ceiling - program)
    skill = Math.min(0.9, skill * (1 + growth))
    return point
  })
}

export interface Variant {
  id: string
  parent?: string
  score: number
  x: number
  y: number
}

export const VARIANTS: readonly Variant[] = [
  { id: 'start', score: 20, x: 180, y: 24 },
  { id: 'a', parent: 'start', score: 27, x: 70, y: 82 },
  { id: 'b', parent: 'start', score: 22, x: 180, y: 82 },
  { id: 'c', parent: 'start', score: 17, x: 290, y: 82 },
  { id: 'a1', parent: 'a', score: 28, x: 40, y: 140 },
  { id: 'a2', parent: 'a', score: 25, x: 100, y: 140 },
  { id: 'b1', parent: 'b', score: 21, x: 180, y: 140 },
  { id: 'c1', parent: 'c', score: 24, x: 260, y: 140 },
  { id: 'c2', parent: 'c', score: 16, x: 320, y: 140 },
  { id: 'c3', parent: 'c1', score: 38, x: 230, y: 198 },
  { id: 'c4', parent: 'c1', score: 26, x: 290, y: 198 },
  { id: 'c5', parent: 'c3', score: 47, x: 230, y: 256 },
]

const childrenOf = (id: string) => VARIANTS.filter(({ parent }) => parent === id)

const bestOf = (variants: readonly Variant[]) => variants.reduce((best, variant) => (variant.score > best.score ? variant : best))

export type Strategy = 'best' | 'archive'

export function explore(strategy: Strategy, rounds: number) {
  const seen: Variant[] = [VARIANTS[0]]
  const expanded: string[] = []
  for (let i = 0; i < rounds; i++) {
    const parent = strategy === 'best' ? bestOf(seen) : seen.find(({ id }) => !expanded.includes(id))
    if (!parent || expanded.includes(parent.id)) break
    expanded.push(parent.id)
    seen.push(...childrenOf(parent.id))
  }
  return { seen, expanded, best: bestOf(seen) }
}
