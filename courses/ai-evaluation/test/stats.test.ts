import { describe, expect, test } from 'bun:test'
import {
  correlation,
  fitBradleyTerry,
  fitRasch,
  itemInformation,
  mean,
  normalCdf,
  normalSampler,
  sd,
  sigmoid,
  simulateResponses,
  successProbability,
  sum,
} from '../src/lib/stats'

const draw = (seed: number, n: number) => Array.from({ length: n }, normalSampler(seed))

describe('distributions', () => {
  test('the sampler is close to standard normal', () => {
    const values = draw(3, 5000)
    expect(mean(values)).toBeCloseTo(0, 1)
    expect(sd(values)).toBeCloseTo(1, 1)
  })

  test('the normal curve matches known values', () => {
    expect(normalCdf(0)).toBeCloseTo(0.5, 5)
    expect(normalCdf(1.96)).toBeCloseTo(0.975, 4)
    expect(normalCdf(-1.96)).toBeCloseTo(0.025, 4)
  })
})

describe('item response models', () => {
  test('success is halfway between guessing and certainty when ability equals difficulty', () => {
    expect(successProbability(1, { difficulty: 1 })).toBeCloseTo(0.5)
    expect(successProbability(1, { difficulty: 1, guessing: 0.25 })).toBeCloseTo(0.625)
  })

  test('Rasch information peaks at one quarter where ability equals difficulty', () => {
    expect(itemInformation(0.7, { difficulty: 0.7 })).toBeCloseTo(0.25)
    expect(itemInformation(2, { difficulty: 0.7 })).toBeLessThan(0.25)
  })

  test('the Rasch fit recovers the abilities and difficulties behind the data', () => {
    const abilities = draw(5, 60)
    const difficulties = draw(11, 80)
    const responses = simulateResponses(
      abilities,
      difficulties.map((difficulty) => ({ difficulty })),
      17,
    )
    const fit = fitRasch(responses)
    expect(correlation(fit.abilities, abilities)).toBeGreaterThan(0.93)
    expect(correlation(fit.difficulties, difficulties)).toBeGreaterThan(0.93)
    expect(mean(fit.difficulties)).toBeCloseTo(0)
  })

  test('models with the same number of right answers get the same Rasch ability', () => {
    const responses = [
      [1, 1, 0, 0],
      [0, 0, 1, 1],
      [1, 1, 1, 0],
    ]
    const { abilities } = fitRasch(responses)
    expect(abilities[0]).toBeCloseTo(abilities[1], 6)
    expect(abilities[2]).toBeGreaterThan(abilities[0])
    expect(responses.map(sum)).toEqual([2, 2, 3])
  })
})

describe('Bradley-Terry', () => {
  test('the fit recovers strengths from expected wins', () => {
    const strengths = [1, 0.2, -1.2]
    const wins = strengths.map((a, i) => strengths.map((b, j) => (i === j ? 0 : 1000 * sigmoid(a - b))))
    fitBradleyTerry(wins).forEach((value, i) => expect(value).toBeCloseTo(strengths[i], 2))
  })
})
