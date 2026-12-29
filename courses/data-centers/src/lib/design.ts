import { GRIDS, HOME_KWH_PER_YEAR, POWER_PRICE_KWH } from './facility'
import { CLIMATES, coolingDesigns, type Climate } from './tour'

export { CLIMATES, type Climate }

const HOURS_PER_YEAR = 8760

export const COOLINGS = {
  chillers: { label: 'chillers', design: 0, extraPerMW: 0 },
  evaporation: { label: 'evaporation', design: 1, extraPerMW: 0 },
  liquid: { label: 'liquid + dry', design: 2, extraPerMW: 1e6 },
} as const

export type Cooling = keyof typeof COOLINGS

export const REDUNDANCIES = {
  n: { label: 'N', perMW: 12e6, extraLoss: 0, units: 4, spares: 0, copies: 1, sharedHours: 1 },
  n1: { label: 'N+1', perMW: 15e6, extraLoss: 0, units: 4, spares: 1, copies: 1, sharedHours: 1 },
  twoN: { label: '2N', perMW: 20e6, extraLoss: 2, units: 4, spares: 0, copies: 2, sharedHours: 0.3 },
} as const

export type Redundancy = keyof typeof REDUNDANCIES

const gramsOf = (name: (typeof GRIDS)[number]['name']) => GRIDS.find((grid) => grid.name === name)!.gPerKWh

export const POWER_GRIDS = {
  clean: { label: 'hydro + nuclear', gPerKWh: gramsOf('Hydro / nuclear heavy'), litersPerKWh: 2.5 },
  us: { label: 'US average', gPerKWh: gramsOf('US average'), litersPerKWh: 4.5 },
  coal: { label: 'mostly coal', gPerKWh: gramsOf('Coal heavy'), litersPerKWh: 2.5 },
} as const

export type PowerGrid = keyof typeof POWER_GRIDS

export interface SiteDesign {
  itMW: number
  climate: Climate
  cooling: Cooling
  redundancy: Redundancy
  grid: PowerGrid
}

const IT_COST_PER_MW = 35e6
const IT_YEARS = 5
const SITE_YEARS = 15
const INTEREST = 0.08
const UPKEEP = 0.03
const UNIT_OUT_SHARE = 0.0005

const yearlyPayment = (cost: number, years: number) => (cost * INTEREST) / (1 - (1 + INTEREST) ** -years)

const choose = (n: number, k: number): number => (k === 0 ? 1 : (choose(n - 1, k - 1) * n) / k)

export function downtimeHours(redundancy: Redundancy) {
  const { units, spares, copies, sharedHours } = REDUNDANCIES[redundancy]
  const total = units + spares
  const working = Array.from(
    { length: spares + 1 },
    (_, broken) => choose(total, broken) * UNIT_OUT_SHARE ** broken * (1 - UNIT_OUT_SHARE) ** (total - broken),
  ).reduce((sum, chance) => sum + chance, 0)
  return (1 - working) ** copies * HOURS_PER_YEAR + sharedHours
}

export function planSite({ itMW, climate, cooling, redundancy, grid }: SiteDesign) {
  const base = coolingDesigns(climate, true)[COOLINGS[cooling].design]
  const pue = base.pue + REDUNDANCIES[redundancy].extraLoss / base.it
  const itKWh = itMW * 1000 * HOURS_PER_YEAR
  const kWh = itKWh * pue
  const siteWater = itKWh * base.wue
  const gridWater = kWh * POWER_GRIDS[grid].litersPerKWh
  const buildCost = itMW * (REDUNDANCIES[redundancy].perMW + COOLINGS[cooling].extraPerMW)
  const itCost = itMW * IT_COST_PER_MW
  const powerBill = kWh * POWER_PRICE_KWH
  return {
    pue,
    wue: base.wue,
    siteMW: itMW * pue,
    kWh,
    homes: kWh / HOME_KWH_PER_YEAR,
    siteWater,
    gridWater,
    tonsCO2: (kWh * POWER_GRIDS[grid].gPerKWh) / 1e6,
    buildCost,
    itCost,
    powerBill,
    yearlyCost: yearlyPayment(itCost, IT_YEARS) + yearlyPayment(buildCost, SITE_YEARS) + UPKEEP * (itCost + buildCost) + powerBill,
    downtime: downtimeHours(redundancy),
  }
}

export type SitePlan = ReturnType<typeof planSite>

export interface Goal {
  label: string
  met: (plan: SitePlan, design: SiteDesign) => boolean
}

export interface Brief {
  id: string
  title: string
  fixed: Partial<SiteDesign>
  start: SiteDesign
  goals: Goal[]
  answer: SiteDesign
}

export const BRIEFS: Brief[] = [
  {
    id: 'desert',
    title: 'Desert training site',
    fixed: { itMW: 100, climate: 'hot and dry', grid: 'us' },
    start: { itMW: 100, climate: 'hot and dry', cooling: 'evaporation', redundancy: 'n1', grid: 'us' },
    goals: [
      { label: 'water on site under 100 million L a year', met: (plan) => plan.siteWater < 100e6 },
      { label: 'building under $1.5 billion', met: (plan) => plan.buildCost < 1.5e9 },
      { label: 'down less than 24 hours a year', met: (plan) => plan.downtime < 24 },
    ],
    answer: { itMW: 100, climate: 'hot and dry', cooling: 'liquid', redundancy: 'n', grid: 'us' },
  },
  {
    id: 'hospital',
    title: 'Hospital records',
    fixed: { itMW: 4, climate: 'mild', grid: 'us' },
    start: { itMW: 4, climate: 'mild', cooling: 'chillers', redundancy: 'n1', grid: 'us' },
    goals: [
      { label: 'works with ordinary air-cooled servers', met: (_, design) => design.cooling !== 'liquid' },
      { label: 'down less than 30 minutes a year', met: (plan) => plan.downtime < 0.5 },
      { label: 'PUE of 1.2 or lower', met: (plan) => plan.pue <= 1.2 },
    ],
    answer: { itMW: 4, climate: 'mild', cooling: 'evaporation', redundancy: 'twoN', grid: 'us' },
  },
  {
    id: 'cloud',
    title: 'Low-carbon cloud',
    fixed: { itMW: 50 },
    start: { itMW: 50, climate: 'hot and humid', cooling: 'chillers', redundancy: 'n', grid: 'coal' },
    goals: [
      { label: 'under 20,000 tons of CO₂ a year', met: (plan) => plan.tonsCO2 < 20_000 },
      { label: 'all water under 1.25 billion L a year', met: (plan) => plan.siteWater + plan.gridWater < 1.25e9 },
      { label: 'down less than 2 hours a year', met: (plan) => plan.downtime < 2 },
      { label: 'building under $900 million', met: (plan) => plan.buildCost < 900e6 },
    ],
    answer: { itMW: 50, climate: 'cold', cooling: 'liquid', redundancy: 'n1', grid: 'clean' },
  },
]

export function solutions(brief: Brief): SiteDesign[] {
  return CLIMATES.flatMap((climate) =>
    (Object.keys(COOLINGS) as Cooling[]).flatMap((cooling) =>
      (Object.keys(REDUNDANCIES) as Redundancy[]).flatMap((redundancy) =>
        (Object.keys(POWER_GRIDS) as PowerGrid[]).map((grid) => ({
          itMW: brief.start.itMW,
          climate,
          cooling,
          redundancy,
          grid,
          ...brief.fixed,
        })),
      ),
    ),
  ).filter((design, at, all) => {
    const same = (other: SiteDesign) => JSON.stringify(other) === JSON.stringify(design)
    return all.findIndex(same) === at && brief.goals.every((goal) => goal.met(planSite(design), design))
  })
}
