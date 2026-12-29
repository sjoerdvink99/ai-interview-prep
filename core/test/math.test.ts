import { describe, expect, test } from 'bun:test'
import {
  apply,
  crossEntropy,
  det,
  eigen,
  entropy,
  fmt,
  gaussianSampler,
  norm,
  project,
  range,
  seeded,
  softmax,
  sub,
  svd,
  dot,
  type Mat,
  type Vec,
} from '../src/lib/math'

const close = (actual: Vec, expected: Vec) => expect(norm(sub(actual, expected))).toBeCloseTo(0)

describe('linear algebra', () => {
  test('a projection leaves a perpendicular remainder', () => {
    const [a, onto]: Vec[] = [
      [3, 4],
      [2, 1],
    ]
    expect(dot(sub(a, project(a, onto)), onto)).toBeCloseTo(0)
  })

  test.each<[Mat]>([[[2, 1, 1, 2]], [[3, 0, 0, 1]], [[1, 2, 0, 3]]])('eigenvectors of %p are only stretched', (matrix) => {
    const pairs = eigen(matrix)
    expect(pairs).toHaveLength(2)
    for (const { value, vector } of pairs) close(apply(matrix, vector), [value * vector[0], value * vector[1]])
  })

  test('diagonal matrices keep their axes as eigenvectors despite rounding', () => {
    for (const a of range(41).map((step) => (step - 20) / 10)) {
      for (const d of range(41).map((step) => (step - 20) / 10)) {
        const matrix: Mat = [a, 0, 0, d]
        for (const { value, vector } of eigen(matrix)) close(apply(matrix, vector), [value * vector[0], value * vector[1]])
      }
    }
  })

  test('a rotation has no real eigenvectors', () => {
    expect(eigen([0, -1, 1, 0])).toEqual([])
  })

  test('singular values are ordered and multiply to the determinant', () => {
    const matrix: Mat = [1, 2, 3, 1]
    const { s1, s2, v1, v2 } = svd(matrix)
    expect(s1).toBeGreaterThanOrEqual(s2)
    expect(s1 * s2).toBeCloseTo(Math.abs(det(matrix)))
    expect(dot(v1, v2)).toBeCloseTo(0)
  })
})

describe('probability', () => {
  test('softmax sums to one, survives large inputs and flattens when hot', () => {
    const sharp = softmax([1000, 1001])
    const flat = softmax([1000, 1001], 100)
    expect(sharp[0] + sharp[1]).toBeCloseTo(1)
    expect(flat[1]).toBeLessThan(sharp[1])
  })

  test('entropy is highest for even odds and never above cross-entropy', () => {
    expect(entropy([0.5, 0.5])).toBe(1)
    expect(entropy([1, 0])).toBeCloseTo(0)
    expect(crossEntropy([0.9, 0.1], [0.5, 0.5])).toBeGreaterThan(entropy([0.9, 0.1]))
  })

  test('seeded samples repeat and look normal', () => {
    const [first, second] = [seeded(7), seeded(7)]
    expect(range(5).map(first)).toEqual(range(5).map(second))
    const sample = gaussianSampler(1)
    const values = range(20_000).map(sample)
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length
    const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length
    expect(Math.abs(mean)).toBeLessThan(0.05)
    expect(Math.abs(variance - 1)).toBeLessThan(0.05)
  })
})

test('formatting never shows a negative zero', () => {
  expect(fmt(-0.001)).toBe('0.00')
  expect(fmt(-1.239)).toBe('-1.24')
})
