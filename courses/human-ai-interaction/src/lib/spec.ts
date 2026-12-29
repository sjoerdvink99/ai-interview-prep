export const MARKS = ['bar', 'dot'] as const
export const ORDERS = ['month', 'value'] as const
export const HIGHLIGHTS = ['none', 'highest', 'lowest'] as const

export interface Spec {
  mark: (typeof MARKS)[number]
  order: (typeof ORDERS)[number]
  from: number
  highlight: (typeof HIGHLIGHTS)[number]
}

export const START: Spec = { mark: 'bar', order: 'month', from: 20, highlight: 'none' }

export const DATA = [
  { month: 'Jan', value: 32 },
  { month: 'Feb', value: 28 },
  { month: 'Mar', value: 41 },
  { month: 'Apr', value: 37 },
  { month: 'May', value: 52 },
  { month: 'Jun', value: 46 },
] as const

export const toText = (spec: Spec) => JSON.stringify(spec, null, 2)

const oneOf = <T extends string>(options: readonly T[], value: unknown): value is T => options.some((option) => option === value)

export function parseSpec(text: string): Spec | string {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return 'This is not valid JSON yet.'
  }
  if (typeof raw !== 'object' || raw === null) return 'Start with a { and end with a }.'
  const { mark, order, from, highlight } = raw as Record<string, unknown>
  if (!oneOf(MARKS, mark)) return `mark must be ${MARKS.join(' or ')}.`
  if (!oneOf(ORDERS, order)) return `order must be ${ORDERS.join(' or ')}.`
  if (typeof from !== 'number' || from < 0 || from > 25) return 'from must be a number from 0 to 25.'
  if (!oneOf(HIGHLIGHTS, highlight)) return `highlight must be ${HIGHLIGHTS.join(' or ')}.`
  return { mark, order, from, highlight }
}

export interface Suggestion {
  change: Partial<Spec>
  reason: string
}

export function suggest(spec: Spec): Suggestion | null {
  if (spec.mark === 'bar' && spec.from > 0)
    return { change: { from: 0 }, reason: 'Bars that do not start at zero make differences look too big.' }
  if (spec.highlight === 'none') return { change: { highlight: 'highest' }, reason: 'A color shows readers where to look first.' }
  if (spec.order === 'value') return { change: { order: 'month' }, reason: 'Months are easier to read in the order of the year.' }
  return null
}

export function rows({ order, highlight }: Spec) {
  const sorted = order === 'value' ? [...DATA].sort((a, b) => b.value - a.value) : [...DATA]
  const values = DATA.map(({ value }) => value)
  const target = highlight === 'highest' ? Math.max(...values) : highlight === 'lowest' ? Math.min(...values) : null
  return sorted.map((row) => ({ ...row, marked: row.value === target }))
}
