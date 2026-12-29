import { add, range, scale, seeded, sub, type Vec } from '@core/lib/math'

export const GOOD = 10
export const SAFE = 6
const STEP_SIZE = 0.1

export interface Snapshot {
  good: number
  safe: number
}

export function trainPair(missCost: number, explore: number, seed: number, rounds: number): Snapshot[] {
  const random = seeded(seed)
  const learners = [0, 1].map(() => [GOOD - random(), GOOD - random()])
  return range(rounds).map(() => {
    const picks = learners.map(([good, safe]) => (random() < explore ? Math.floor(random() * 2) : good >= safe ? 0 : 1))
    const met = picks[0] === picks[1]
    learners.forEach((values, i) => {
      const pick = picks[i]
      const reward = pick === 0 ? (met ? GOOD : -missCost) : SAFE
      values[pick] += STEP_SIZE * (reward - values[pick])
    })
    return { good: learners[0][0], safe: learners[0][1] }
  })
}

export function reachesGood(missCost: number, explore: number, seed: number, rounds: number) {
  const last = trainPair(missCost, explore, seed, rounds).at(-1)!
  return last.good > last.safe
}

export type Mix = readonly [number, number, number]
export type Opponent = 'latest' | 'all past'

const answer = (mix: Mix) => {
  const [rock, paper, scissors] = mix
  const scores = [scissors - paper, rock - scissors, paper - rock]
  return scores.indexOf(Math.max(...scores))
}

export function selfPlay(opponent: Opponent, rounds: number): Mix[] {
  const counts = [1, 0, 0]
  let latest = 0
  return range(rounds).map(() => {
    const total = counts.reduce((sum, count) => sum + count, 0)
    const past: Mix = [counts[0] / total, counts[1] / total, counts[2] / total]
    const now: Mix = [latest === 0 ? 1 : 0, latest === 1 ? 1 : 0, latest === 2 ? 1 : 0]
    const target = opponent === 'latest' ? now : past
    latest = answer(target)
    counts[latest] += 1
    return target
  })
}

export const weakness = ([rock, paper, scissors]: Mix) => Math.max(scissors - paper, rock - scissors, paper - rock)

export const NEEDED = 2
export const BOX_POINTS = 10
export const EFFORT = 1

export function teamScore(pushing: readonly boolean[]) {
  const pushers = pushing.filter(Boolean).length
  return (pushers >= NEEDED ? BOX_POINTS : 0) - pushers * EFFORT
}

export const ownEffect = (pushing: readonly boolean[], robot: number) =>
  teamScore(pushing) - teamScore(pushing.map((active, i) => i !== robot && active))

export interface Bird {
  at: Vec
  velocity: Vec
}

export interface FlockRules {
  apart: number
  align: number
  together: number
}

export const FIELD: Vec = [360, 240]
const SIGHT = 48
const PERSONAL_SPACE = 16
const SPEED = 1.4

const mean = (points: readonly Vec[]): Vec => scale(points.reduce(add, [0, 0]), 1 / points.length)
const wrap = (value: number, size: number) => ((value % size) + size) % size
const nearest = (delta: number, size: number) => delta - size * Math.round(delta / size)
const toward = (from: Vec, to: Vec): Vec => {
  const [dx, dy] = sub(to, from)
  return [nearest(dx, FIELD[0]), nearest(dy, FIELD[1])]
}

export function newFlock(count: number, seed: number): Bird[] {
  const random = seeded(seed)
  return range(count).map(() => {
    const heading = random() * 2 * Math.PI
    return { at: [random() * FIELD[0], random() * FIELD[1]], velocity: [Math.cos(heading) * SPEED, Math.sin(heading) * SPEED] }
  })
}

export function stepFlock(birds: readonly Bird[], rules: FlockRules): Bird[] {
  return birds.map((bird) => {
    const seen = birds
      .filter((other) => other !== bird)
      .map((other) => ({ offset: toward(bird.at, other.at), velocity: other.velocity }))
      .filter(({ offset }) => Math.hypot(...offset) < SIGHT)
    let velocity = bird.velocity
    if (seen.length) {
      const close = seen.filter(({ offset }) => Math.hypot(...offset) < PERSONAL_SPACE)
      if (close.length) velocity = sub(velocity, scale(mean(close.map(({ offset }) => offset)), 0.05 * rules.apart))
      velocity = add(velocity, scale(sub(mean(seen.map((other) => other.velocity)), bird.velocity), 0.12 * rules.align))
      velocity = add(velocity, scale(mean(seen.map(({ offset }) => offset)), 0.004 * rules.together))
    }
    const speed = Math.hypot(...velocity) || 1
    velocity = scale(velocity, SPEED / speed)
    const [x, y] = add(bird.at, velocity)
    return { at: [wrap(x, FIELD[0]), wrap(y, FIELD[1])], velocity }
  })
}

export const agreement = (birds: readonly Bird[]) => Math.hypot(...mean(birds.map(({ velocity }) => velocity))) / SPEED
