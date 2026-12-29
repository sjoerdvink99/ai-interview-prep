import { expect, test } from 'bun:test'
import { HOME_AVG_KW } from '../src/lib/facility'
import {
  bestInterval,
  coolingDesigns,
  followPower,
  minutesBetweenFailures,
  rankSites,
  sizeCluster,
  wastedShare,
  WORKLOADS,
} from '../src/lib/tour'

test('100,000 H100s need 3,125 racks and about 180 MW', () => {
  const site = sizeCluster('H100, air', 100_000, 1.3)
  expect(site.levels.map((level) => level.count)).toEqual([100_000, 12_500, 3125, 9, 3, 1])
  expect(site.siteKW / 1000).toBeCloseTo(182.3, 1)
  expect(site.siteKW / HOME_AVG_KW).toBeCloseTo(152_100, -3)
})

test('one server with network and cooling draws about 15 kW', () => {
  const site = sizeCluster('H100, air', 8, 1.3)
  expect(site.siteKW).toBeCloseTo(14.6, 1)
  expect(site.levels[2].kw).toBeCloseTo(10.2)
})

test('GB200 needs fewer racks and more power', () => {
  const site = sizeCluster('GB200, liquid', 100_000, 1.3)
  expect(site.levels[2].count).toBe(1389)
  expect(site.siteKW / 1000).toBeCloseTo(238.3, 1)
})

test('power chains lose what the lesson says', () => {
  expect(followPower('modern AC', 100).gridMW).toBeCloseTo(119.9, 1)
  expect(followPower('older AC', 100).lossMW).toBeCloseTo(33.9, 1)
  expect(followPower('800 V DC', 100).lossMW).toBeCloseTo(16.5, 1)
  expect(followPower('modern AC', 100).itMW).toBeCloseTo(114.5, 1)
})

test('the Llama 3 cluster fails every three hours and best saves every 14 minutes', () => {
  const between = minutesBetweenFailures(16_384)
  expect(between / 60).toBeCloseTo(3.1, 1)
  const interval = bestInterval(0.5, between)
  expect(interval).toBeCloseTo(13.6, 1)
  expect(1 - wastedShare(interval, 0.5, 5, between)).toBeCloseTo(0.9, 2)
  expect(1 - wastedShare(60, 0.5, 5, between)).toBeCloseTo(0.8, 2)
})

test('a slow save wastes more than a third of the cluster', () => {
  const between = minutesBetweenFailures(16_384)
  const interval = bestInterval(10, between)
  expect(interval).toBeCloseTo(61, 0)
  expect(wastedShare(interval, 10, 5, between)).toBeCloseTo(0.35, 2)
})

test('100,000 GPUs do well only with fast saves and restarts', () => {
  const between = minutesBetweenFailures(100_000)
  expect(between).toBeCloseTo(30.5, 1)
  expect(1 - wastedShare(bestInterval(0.5, between), 0.5, 5, between)).toBeCloseTo(0.65, 1)
  expect(1 - wastedShare(bestInterval(0.1, between), 0.1, 1, between)).toBeCloseTo(0.89, 2)
})

test('cooling designs give the PUE values in the lesson', () => {
  expect(coolingDesigns('mild', true).map((row) => Number(row.pue.toFixed(2)))).toEqual([1.32, 1.15, 1.12])
  expect(coolingDesigns('mild', false).map((row) => Number(row.pue.toFixed(2)))).toEqual([1.43, 1.24, 1.13])
  expect(coolingDesigns('hot and humid', true)[1].pue).toBeCloseTo(1.29, 2)
})

test('the best site depends on the work', () => {
  expect(rankSites(WORKLOADS.training).best).toBe(1)
  expect(rankSites({ ...WORKLOADS.training, carbon: 5 }).best).toBe(2)
  expect(rankSites(WORKLOADS.inference).best).toBe(0)
})
