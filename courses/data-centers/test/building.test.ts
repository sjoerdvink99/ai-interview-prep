import { describe, expect, test } from 'bun:test'
import {
  ALL_IN_PER_GW,
  classOf,
  fmtAbout,
  noiseAt,
  planProject,
  PUE_LIMITS,
  readAnnouncement,
  rulesFor,
  WUE_LIMITS,
} from '../src/lib/building'

describe('project plan', () => {
  const critical = (options?: Parameters<typeof planProject>[0]) =>
    planProject(options)
      .tasks.filter((task) => task.critical)
      .map((task) => task.id)

  test('the longest chain sets the opening', () => {
    expect(planProject().opening).toBe(48)
    expect(critical()).toEqual(['design', 'transformers', 'fitout', 'tests'])
  })

  test('slack absorbs a delay until it runs out', () => {
    expect(planProject({ delayed: 'shell', delay: 6 }).opening).toBe(48)
    expect(planProject({ delayed: 'shell', delay: 12 }).opening).toBe(49)
    expect(planProject({ delayed: 'transformers', delay: 6 }).opening).toBe(54)
  })

  test('shortening one chain hands the critical path to the grid', () => {
    expect(planProject({ delayed: 'transformers', delay: 6, orderEarly: true }).opening).toBe(46)
    expect(planProject({ modules: true }).opening).toBe(46)
    expect(critical({ orderEarly: true })).toContain('grid')
  })
})

test('noise falls 6 dB when the distance doubles and rises 3 dB when the units double', () => {
  expect(noiseAt(40, 300, false) - noiseAt(40, 600, false)).toBeCloseTo(6.02, 2)
  expect(noiseAt(80, 300, false) - noiseAt(40, 300, false)).toBeCloseTo(3.01, 2)
  expect(noiseAt(40, 300, false)).toBeCloseTo(56.5, 1)
})

test('EU classes include their upper limit', () => {
  expect(classOf(1.15, PUE_LIMITS)).toBe('A')
  expect(classOf(1.25, PUE_LIMITS)).toBe('B')
  expect(classOf(1.36, PUE_LIMITS)).toBe('D')
  expect(classOf(2, PUE_LIMITS)).toBe('G')
  expect(classOf(0.58, WUE_LIMITS)).toBe('D')
})

test('rules switch on at their size', () => {
  const statuses = (...args: Parameters<typeof rulesFor>) => rulesFor(...args).map((rule) => rule.status)
  expect(statuses('Germany', 0.2)).toEqual(['does not apply', 'does not apply'])
  expect(statuses('Germany', 20)).toEqual(['in force', 'decided, not yet in force', 'in force', 'decided, not yet in force'])
  expect(statuses('Netherlands', 50).at(-1)).toBe('does not apply')
  expect(statuses('Netherlands', 70).at(-1)).toBe('in force')
  expect(statuses('Texas', 70)).toEqual(['does not apply'])
  expect(statuses('Texas', 75)).toEqual(['in force'])
})

test('one gigawatt becomes chips, energy and water', () => {
  const reading = readAnnouncement({ gigawatts: 1, means: 'site', pue: 1.15, load: 0.8 })
  expect(fmtAbout(reading.gpus)).toBe('520,000')
  expect(ALL_IN_PER_GW.map((cost) => Math.round((cost / 1e9) * (reading.itKW / 1e6)))).toEqual([33, 52])
  expect(reading.kWh / 1e9).toBeCloseTo(7.01, 2)
  expect(reading.wue).toBeCloseTo(0.11, 2)
  expect(readAnnouncement({ gigawatts: 1, means: 'computers', pue: 1.15, load: 0.8 }).siteKW).toBeCloseTo(1.15e6)
})
