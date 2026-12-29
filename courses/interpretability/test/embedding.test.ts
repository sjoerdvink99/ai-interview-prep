import { expect, test } from 'bun:test'
import { classicalMDS, distances, isomap, neighbors, pca2, swissRoll, type Point } from '../src/lib/embedding'

const RECTANGLE: Point[] = [
  [0, 0, 0],
  [4, 0, 0],
  [0, 3, 0],
  [4, 3, 0],
]

const expectSameDistances = (points: Point[]) => {
  const [actual, expected] = [distances(points), distances(RECTANGLE)]
  expected.forEach((row, i) => row.forEach((distance, j) => expect(actual[i][j]).toBeCloseTo(distance, 3)))
}

test('distances and neighbors exclude the point itself', () => {
  expect(distances(RECTANGLE)[0]).toEqual([0, 4, 3, 5])
  expect(neighbors(distances(RECTANGLE), 2)[0]).toEqual([2, 1])
})

test('PCA and MDS keep every distance of points that lie in a plane', () => {
  expectSameDistances(pca2(RECTANGLE))
  expectSameDistances(classicalMDS(distances(RECTANGLE)))
})

test('Isomap with 5 neighbors orders the Swiss roll along the sheet', () => {
  const roll = swissRoll(300, 11)
  const layout = isomap(distances(roll.map((p) => p.x)), 5)
  const mean = (xs: number[]) => xs.reduce((sum, x) => sum + x, 0) / xs.length
  const covariance = (a: number[], b: number[]) => mean(a.map((x, i) => (x - mean(a)) * (b[i] - mean(b))))
  const [x, t] = [layout.map((p) => p[0]), roll.map((p) => p.t)]
  expect(Math.abs(covariance(x, t)) / Math.sqrt(covariance(x, x) * covariance(t, t))).toBeGreaterThan(0.95)
})
