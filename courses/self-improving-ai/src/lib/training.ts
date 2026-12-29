import { linspace, range, softmax } from '@core/lib/math'

export const QUESTIONS = [...linspace(0.05, 0.5, 12), ...linspace(0.68, 0.98, 12)]

const REACH = 0.08
const REACH_WITH_ANSWER = 0.25

export function selfTaught(rounds: number, showAnswer: boolean) {
  let skill = 0.12
  const reach = showAnswer ? REACH_WITH_ANSWER : REACH
  for (let i = 0; i < rounds; i++) skill = Math.max(skill, ...QUESTIONS.filter((difficulty) => difficulty <= skill + reach))
  return {
    known: QUESTIONS.filter((difficulty) => difficulty <= skill).length,
    trainable: QUESTIONS.filter((difficulty) => difficulty > skill && difficulty <= skill + reach).length,
  }
}

export function selfReward(rounds: number, judgeGrowth: number) {
  let [writer, judge] = [30, 55]
  return range(rounds + 1).map((round) => {
    const point = { round, writer, judge }
    writer += 0.5 * (judge - writer)
    judge += judgeGrowth * (100 - judge)
    return point
  })
}

export const APPROACHES = [
  { name: 'guess', reward: 0.05, start: 0.5 },
  { name: 'short', reward: 0.3, start: 0.3 },
  { name: 'steps', reward: 0.6, start: 0.15 },
  { name: 'check', reward: 0.85, start: 0.05 },
] as const

export function reinforce(rounds: number, rate = 1) {
  let logits = APPROACHES.map(({ start }) => Math.log(start))
  for (let i = 0; i < rounds; i++) {
    const chances = softmax(logits)
    const usual = accuracy(chances)
    logits = logits.map((logit, k) => logit + rate * (APPROACHES[k].reward - usual))
  }
  return softmax(logits)
}

export const accuracy = (chances: readonly number[]) => chances.reduce((sum, chance, k) => sum + chance * APPROACHES[k].reward, 0)

export const advantages = (rewards: readonly number[]) => {
  const usual = rewards.reduce((sum, reward) => sum + reward, 0) / rewards.length
  return rewards.map((reward) => reward - usual)
}

export const BEFORE = linspace(0, 1, 100).map((x) => 0.004 + 0.6 * x ** 3)
export const AFTER = BEFORE.map((p) => (p < 0.05 ? 0 : Math.min(0.95, 2 * p + 0.2)))
