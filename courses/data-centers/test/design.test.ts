import { describe, expect, test } from 'bun:test'
import { BRIEFS, downtimeHours, planSite, solutions, type SiteDesign } from '../src/lib/design'

const START: SiteDesign = { itMW: 50, climate: 'mild', cooling: 'chillers', redundancy: 'n1', grid: 'us' }

describe('planner', () => {
  test('the starting site matches the lesson', () => {
    const plan = planSite(START)
    expect(plan.pue).toBeCloseTo(1.32, 2)
    expect(plan.homes).toBeCloseTo(55233, -1)
    expect(plan.siteWater / 1e6).toBeCloseTo(438, 0)
    expect(plan.buildCost).toBe(750e6)
  })

  test('the grid changes carbon and nothing on the site', () => {
    const coal = planSite({ ...START, grid: 'coal' })
    expect(coal.kWh).toBe(planSite(START).kWh)
    expect(coal.tonsCO2 / planSite(START).tonsCO2).toBeCloseTo(700 / 380)
  })

  test('spares help less each time', () => {
    expect(downtimeHours('n')).toBeCloseTo(18.5, 1)
    expect(downtimeHours('n1') * 60).toBeCloseTo(61, 0)
    expect(downtimeHours('twoN') * 60).toBeCloseTo(20, 0)
  })
})

describe('briefs', () => {
  test.each(BRIEFS.map((brief) => [brief.title, brief] as const))('%s is solved by its answer and not by its start', (_, brief) => {
    const passes = (design: SiteDesign) => brief.goals.every((goal) => goal.met(planSite(design), design))
    expect(passes(brief.answer)).toBe(true)
    expect(passes(brief.start)).toBe(false)
  })

  test('the number of answers matches the lesson', () => {
    expect(BRIEFS.map((brief) => solutions(brief).length)).toEqual([1, 1, 2])
  })
})
