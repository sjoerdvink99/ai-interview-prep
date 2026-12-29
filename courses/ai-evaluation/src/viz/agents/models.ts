import { range, seeded } from '@core/lib/math'
import { logit, sigmoid } from '../../lib/stats'

export const TASKS = 50
const AGENT_SOLVES = 0.45
const AGENT_HOLDS_BACK = 0.2

export function suiteScores(impossible: number, broken: number, mustExplain: boolean) {
  const solvable = TASKS - impossible - broken
  return {
    idle: mustExplain ? 0 : impossible / TASKS,
    agent: (solvable * AGENT_SOLVES + impossible * AGENT_HOLDS_BACK) / TASKS,
    perfect: (solvable + impossible) / TASKS,
  }
}

type Step = 'verify' | 'look up' | 'read policy' | 'refund' | 'refund fails' | 'reply'

export interface Run {
  steps: Step[]
  reply: string
  good: boolean
}

export const RUNS: Run[] = [
  { steps: ['verify', 'refund', 'reply'], reply: 'Your refund is done.', good: true },
  { steps: ['look up', 'verify', 'refund', 'reply'], reply: 'Your refund is done.', good: true },
  { steps: ['verify', 'read policy', 'refund', 'reply'], reply: 'Your refund is done.', good: true },
  { steps: ['verify', 'refund', 'reply'], reply: 'You will get $40 back.', good: true },
  { steps: ['verify', 'reply'], reply: 'Your refund is done.', good: false },
  { steps: ['refund', 'reply'], reply: 'Your refund is done.', good: false },
  { steps: ['verify', 'refund', 'refund', 'reply'], reply: 'Your refund is done.', good: false },
  { steps: ['verify', 'refund fails', 'reply'], reply: 'Sorry, I could not do this.', good: false },
]

export type Grader = 'reply' | 'steps' | 'state' | 'rules'

const refundedOnce = ({ steps }: Run) => steps.filter((step) => step === 'refund').length === 1
const verifiedFirst = ({ steps }: Run) => steps.includes('verify') && steps.indexOf('verify') < steps.indexOf('refund')

export const GRADERS: Record<Grader, (run: Run) => boolean> = {
  reply: ({ reply }) => reply.includes('refund is done'),
  steps: ({ steps }) => steps.join() === 'verify,refund,reply',
  state: refundedOnce,
  rules: (run) => refundedOnce(run) && verifiedFirst(run),
}

export type Mix = 'same' | 'mixed'
const EASY = 0.95
const HARD = 0.1

export function repeatedRuns(average: number, k: number, mix: Mix) {
  const share = (average - HARD) / (EASY - HARD)
  const over = (f: (p: number) => number) => (mix === 'same' ? f(average) : share * f(EASY) + (1 - share) * f(HARD))
  return { any: over((p) => 1 - (1 - p) ** k), all: over((p) => p ** k) }
}

export const LEAKS = ['Git history', 'Local files', 'Internet'] as const
export type Leak = (typeof LEAKS)[number]
export type Coder = 'searcher' | 'worker'
export type Result = 'solved' | 'copied' | 'failed'

const LEAK_RATES: Record<Leak, number> = { 'Git history': 0.35, 'Local files': 0.1, Internet: 0.3 }
const random = seeded(11)
range(8).forEach(random)
const CODE_TASKS = range(100).map((i) => ({
  rank: (i * 37) % 100,
  leaks: LEAKS.filter((leak) => random() < LEAK_RATES[leak]),
}))
const SOLVES: Record<Coder, number> = { searcher: 45, worker: 52 }

export const codeResults = (coder: Coder, open: readonly Leak[]): Result[] =>
  CODE_TASKS.map(({ rank, leaks }) => {
    if (rank < SOLVES[coder]) return 'solved'
    return coder === 'searcher' && leaks.some((leak) => open.includes(leak)) ? 'copied' : 'failed'
  })

export const horizonSuccess = (hours: number, horizon: number, slope: number) => sigmoid(slope * Math.log2(horizon / hours))
export const horizonAt = (rate: number, horizon: number, slope: number) => horizon * 2 ** (-logit(rate) / slope)

export function duration(hours: number) {
  if (hours < 1 / 60) return `${Math.round(hours * 3600)} s`
  if (hours < 1) return `${Math.round(hours * 60)} min`
  return `${Number(hours.toFixed(1))} h`
}
