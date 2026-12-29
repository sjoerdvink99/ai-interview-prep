import { linspace } from '@core/lib/math'

export type Workload = 'training' | 'inference'
export type Window = 'day' | 'minute'

const TRAINING_PEAK = 0.97
const TRAINING_SWING = 0.375
const INFERENCE_PEAK = 0.79
const INFERENCE_NIGHT = 0.45
const BUSIEST_HOUR = 15
const RESTART = { start: 9.5, end: 10.25, share: 0.2 }

const wave = (turn: number) => (1 + Math.cos(2 * Math.PI * turn)) / 2

const trainingDay = (hour: number) =>
  hour >= RESTART.start && hour <= RESTART.end ? RESTART.share : TRAINING_PEAK - 0.01 * wave(hour * 0.6)

const inferenceDay = (hour: number) => INFERENCE_NIGHT + (INFERENCE_PEAK - INFERENCE_NIGHT) * wave((hour - BUSIEST_HOUR) / 24)

const trainingMinute = (second: number) => (second % 6 < 4.5 ? TRAINING_PEAK : TRAINING_PEAK - TRAINING_SWING)

const inferenceMinute = (second: number) => INFERENCE_PEAK - 0.03 * wave(second / 13) - 0.02 * wave(second / 4.1)

export const WINDOWS = { day: 24, minute: 60 } satisfies Record<Window, number>

const CURVES = {
  training: { day: trainingDay, minute: trainingMinute },
  inference: { day: inferenceDay, minute: inferenceMinute },
} satisfies Record<Workload, Record<Window, (time: number) => number>>

export function powerCurve(workload: Workload, window: Window) {
  const points = linspace(0, WINDOWS[window], 481).map((time) => ({ time, share: CURVES[workload][window](time) }))
  const shares = points.map((point) => point.share)
  return {
    points,
    highest: Math.max(...shares),
    lowest: Math.min(...shares),
    average: shares.reduce((sum, share) => sum + share, 0) / shares.length,
  }
}

export const GPU_SERVER = { ratedKw: 10.2, idleKw: 1.86, imageKw: 4.68, trainingKw: 7.92, stressKw: 8.43, highestKw: 8.48 }

export const HALL_KW = 1000

export function planHall(plannedKw: number) {
  const servers = Math.floor(HALL_KW / plannedKw)
  const highestKw = servers * GPU_SERVER.highestKw
  return { servers, highestKw, safe: highestKw <= HALL_KW }
}
