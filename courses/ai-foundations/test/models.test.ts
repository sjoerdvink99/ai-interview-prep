import { describe, expect, test } from 'bun:test'
import { emptyValues, GOAL, greedyPath, guessScore, guessThreshold, majorityAccuracy, move, runEpisode, START } from '../src/lib/agents'
import { addNoise, denoiseStep, guessClean, keep, PICTURES, SIZE } from '../src/lib/diffusion'
import { filterCandidates, learnMerges, nextWordCounts, pick, tokenize } from '../src/lib/language'
import {
  accuracy,
  decisionTree,
  fitPolynomial,
  logisticRegression,
  meanSquaredError,
  nearestNeighbors,
  type Example,
} from '../src/lib/learners'
import { dot, gaussianSampler, range, seeded, type Vec } from '@core/lib/math'
import { bestSize, descend, gradientSizes, loraParameters, tokensFor } from '../src/lib/training'
import { allowed, countParameters, GPT2_SMALL, patchCount, reach, rotate } from '../src/lib/transformer'

const corners: Example[] = [
  { at: [1, 1], label: 1 },
  { at: [2, 2], label: 1 },
  { at: [-1, -1], label: 0 },
  { at: [-2, -2], label: 0 },
]
const checkerboard: Example[] = [
  { at: [1, 1], label: 1 },
  { at: [-1, -1.1], label: 1 },
  { at: [1.1, -1], label: 0 },
  { at: [-1.1, 1.1], label: 0 },
]

describe('classic learners', () => {
  test('a line separates two clusters but not a checkerboard', () => {
    expect(accuracy(logisticRegression(corners), corners)).toBe(1)
    expect(accuracy(logisticRegression(checkerboard), checkerboard)).toBeLessThan(1)
  })

  test('nearest neighbors and a deep tree fit the checkerboard', () => {
    expect(accuracy(nearestNeighbors(checkerboard, 1), checkerboard)).toBe(1)
    expect(accuracy(decisionTree(checkerboard, 3), checkerboard)).toBe(1)
  })

  test('a polynomial recovers the curve that made the points', () => {
    const points = [-1, -0.5, 0, 0.5, 1].map((x): Vec => [x, 1 + 2 * x - x * x])
    expect(meanSquaredError(fitPolynomial(points, 2), points)).toBeLessThan(1e-9)
  })

  test('weight decay raises the training error', () => {
    const points = [-1, -0.4, 0.1, 0.6, 1].map((x, i): Vec => [x, i % 2])
    expect(meanSquaredError(fitPolynomial(points, 4, 0.1), points)).toBeGreaterThan(meanSquaredError(fitPolynomial(points, 4), points))
  })
})

describe('training', () => {
  const gradient = ([x, y]: Vec): Vec => [0.2 * x, 4 * y]

  test('one plain step follows the gradient', () => {
    expect(descend('sgd', gradient, [1, 1], 0.1, 1)[1]).toEqual([0.98, 0.6])
  })

  test('momentum follows a running average of the gradients', () => {
    const [, first, second] = descend('momentum', () => [1, -2], [0, 0], 1, 2)
    expect(first[0]).toBeCloseTo(-0.1, 10)
    expect(first[1]).toBeCloseTo(0.2, 10)
    expect(second[0]).toBeCloseTo(-0.29, 10)
  })

  test('the first Adam step has the size of the learning rate in every direction', () => {
    const [x, y] = descend('adam', gradient, [1, 1], 0.1, 1)[1]
    expect(x).toBeCloseTo(0.9, 5)
    expect(y).toBeCloseTo(0.9, 5)
  })

  test('gradients vanish in a deep sigmoid network and survive with skips', () => {
    expect(gradientSizes({ depth: 20, activation: 'sigmoid', skip: false })[0]).toBeLessThan(1e-6)
    expect(gradientSizes({ depth: 20, activation: 'relu', skip: true })[0]).toBeGreaterThan(0.3)
  })

  test('the best size leaves roughly twenty tokens per parameter at large scale', () => {
    const compute = 3e23
    const size = bestSize(compute)
    expect(tokensFor(compute, size) / size).toBeWithin(10, 40)
  })

  test('LoRA trains a small share of a layer', () => {
    expect(loraParameters(4096, 8)).toBe(65536)
  })
})

describe('language', () => {
  test('merges the most frequent pair first', () => {
    expect(learnMerges('low low lower', 2)).toEqual([
      ['l', 'o'],
      ['lo', 'w'],
    ])
  })

  test('tokens join back into the text', () => {
    const merges = learnMerges('the cat and the hat and the bat', 10)
    expect(tokenize('the rat', merges).join('')).toBe('the·rat')
  })

  test('counts the words that follow a context', () => {
    expect(nextWordCounts('a b a b a c', ['a'])).toEqual([
      { word: 'b', count: 2 },
      { word: 'c', count: 1 },
    ])
  })

  test('filters keep the most likely words and add up to one', () => {
    expect(filterCandidates([0.5, 0.3, 0.2], 2, 1)).toEqual([0.625, expect.closeTo(0.375, 10), 0])
    expect(filterCandidates([0.5, 0.3, 0.2], 3, 0.5)).toEqual([1, 0, 0])
  })

  test('picks by cumulative probability', () => {
    expect([0.1, 0.6, 0.99].map((r) => pick([0.5, 0.3, 0.2], r))).toEqual([0, 1, 2])
  })
})

describe('transformer', () => {
  test('counts the parameters of GPT-2 small exactly', () => {
    expect(countParameters(GPT2_SMALL).total).toBe(124_439_808)
  })

  test('rotary scores depend only on the distance', () => {
    const [q, k]: Vec[] = [
      [1, 0.5],
      [0.8, 1],
    ]
    const score = (i: number, j: number) => dot(rotate(q, i * 0.4), rotate(k, j * 0.4))
    expect(score(2, 5)).toBeCloseTo(score(7, 10), 10)
  })

  test('the causal mask hides later tokens', () => {
    expect([allowed('causal', 2, 3), allowed('causal', 3, 2), allowed('full', 2, 3)]).toEqual([false, true, true])
  })

  test('convolutions reach further with every layer and attention sees all at once', () => {
    const seen = (layers: number) => reach('convolution', 9, layers)[4].filter(Boolean).length
    expect([seen(1), seen(2), seen(3)]).toEqual([3, 5, 7])
    expect(reach('attention', 9, 1).flat().every(Boolean)).toBe(true)
  })

  test('a 224 pixel image has 196 patches of 16 pixels', () => {
    expect(patchCount(224, 16)).toBe(196)
  })
})

describe('diffusion', () => {
  const sample = gaussianSampler(5)
  const noise = range(SIZE * SIZE).map(sample)

  test('pictures are square', () => {
    for (const picture of Object.values(PICTURES)) expect(picture.length).toBe(SIZE * SIZE)
  })

  test('noise replaces the picture completely at the end', () => {
    expect(keep(0)).toBe(1)
    addNoise(PICTURES.house, noise, 1).forEach((x, i) => expect(x).toBeCloseTo(noise[i], 5))
  })

  test('sampling ends on the picture that was asked for', () => {
    const steps = 20
    const end = range(steps).reduce<number[]>((x, i) => denoiseStep(x, 1 - i / steps, 1 - (i + 1) / steps, ['tree']), noise)
    end.forEach((x, i) => expect(x).toBeCloseTo(PICTURES.tree[i], 3))
  })

  test('a lightly noised picture is recognized', () => {
    const guess = guessClean(addNoise(PICTURES.smile, noise, 0.3), 0.3, ['smile', 'house', 'tree'])
    guess.forEach((x, i) => expect(x).toBeCloseTo(PICTURES.smile[i], 3))
  })
})

describe('agents', () => {
  test('walls and edges block a move', () => {
    expect(move(START, 3).cell).toBe(START)
    expect(move(2, 2).cell).toBe(2)
  })

  test('practice finds a route to the goal', () => {
    const random = seeded(4)
    const values = range(300).reduce((v) => runEpisode(v, { explore: 0.3, discount: 0.9, rate: 0.5 }, random).values, emptyValues())
    const path = greedyPath(values)
    expect(path[path.length - 1]).toBe(GOAL)
    expect(path.length).toBe(9)
  })

  test('majority votes help above one half and hurt below it', () => {
    expect(majorityAccuracy(0.6, 1)).toBeCloseTo(0.6, 10)
    expect(majorityAccuracy(0.6, 3)).toBeCloseTo(0.648, 10)
    expect(majorityAccuracy(0.4, 21)).toBeLessThan(0.4)
  })

  test('guessing breaks even at the threshold', () => {
    expect(guessThreshold(3)).toBe(0.75)
    expect(guessScore(0.75, 3)).toBeCloseTo(0, 10)
  })
})
