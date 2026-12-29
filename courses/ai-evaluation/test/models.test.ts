import { describe, expect, test } from 'bun:test'
import { sum } from '../src/lib/stats'
import {
  bestAbility,
  compareGroups,
  countFactors,
  factorEigenvalues,
  FACTOR_ITEMS,
  fitLaw,
  questionsNeeded,
  rankPlayers,
  runTest,
} from '../src/viz/models/simulations'

describe('fitting', () => {
  test('a prior pulls a perfect score back to a finite ability', () => {
    expect(bestAbility(5, false)).toBeCloseTo(6)
    expect(bestAbility(5, true)).toBeLessThan(3)
    expect(bestAbility(5, true)).toBeCloseTo(-bestAbility(0, true), 6)
  })
})

describe('factor models', () => {
  test('eigenvalues of a correlation matrix add up to the number of questions', () => {
    expect(sum(factorEigenvalues(0))).toBeCloseTo(FACTOR_ITEMS, 6)
  })

  test('finds two factors for separate skills and one for a shared skill', () => {
    expect(countFactors(factorEigenvalues(0))).toBe(2)
    expect(countFactors(factorEigenvalues(1))).toBe(1)
  })
})

describe('pairwise votes', () => {
  test('ranks by strength even when win rate favors easy opponents', () => {
    const { strengths, winRates } = rankPlayers('uneven')
    expect(strengths[0]).toBeGreaterThan(strengths[1])
    expect(winRates[1]).toBeGreaterThan(winRates[0])
  })

  test('a circle of wins gives equal strengths', () => {
    rankPlayers('circle').strengths.forEach((value) => expect(value).toBeCloseTo(0, 6))
  })
})

describe('adaptive testing', () => {
  test('reaches the same error with fewer questions for a strong model', () => {
    const adaptive = questionsNeeded(runTest(2, true), 0.4)
    const random = questionsNeeded(runTest(2, false), 0.4)
    expect(adaptive).not.toBeNull()
    expect(adaptive ?? Infinity).toBeLessThan(random ?? Infinity)
  })
})

describe('unfair items', () => {
  test('an ability gap alone is not unfair, a biased question is', () => {
    const gapOnly = compareGroups(1, 0)
    expect(gapOnly.oddsRatio).toBeCloseTo(1, 6)
    expect(gapOnly.rateA).toBeGreaterThan(gapOnly.rateB)
    expect(compareGroups(0, 1).oddsRatio).toBeCloseTo(Math.E, 4)
  })
})

describe('scaling laws', () => {
  test('a straight trend extrapolates and a bend breaks it', () => {
    const straight = fitLaw(6, false)
    const bent = fitLaw(6, true)
    expect(Math.abs(straight.expected - straight.actual)).toBeLessThan(0.1)
    expect(bent.expected - bent.actual).toBeGreaterThan(0.1)
  })
})
