import { range } from '@core/lib/math'
import { sigmoid } from '../../lib/stats'

export const IMAGES = range(16).map((i) => ({ star: i % 2 === 0, breaksAt: [9, 4, 13, 1, 6, 15, 3, 10, 12, 7, 2, 14, 8, 5, 16, 11][i] }))

export function classify(moved: number) {
  return IMAGES.map((image) => {
    const usual = image.breaksAt > moved
    return { ...image, usual, byPlace: usual, byShape: image.breaksAt !== 16 }
  })
}

export const HONEST_SKILL = 0.7
export const LEAKY_SKILL = 0.6

export const leakedScore = (skill: number, leaked: number) => leaked + (1 - leaked) * skill

export const ABILITIES = [0, 0.7, 1.4, 2.1, 2.8]
export const MODEL_NAMES = ['A', 'B', 'C', 'D', 'E']
export const FAULTY = 0.05

export const testScores = (difficulty: number, practice: number, faultyKeys: boolean) =>
  ABILITIES.map((ability, i) => sigmoid(ability + (i === 2 ? practice : 0) - difficulty) * (faultyKeys ? 1 - FAULTY : 1))
