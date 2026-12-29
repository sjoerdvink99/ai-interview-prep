export interface Task {
  id: string
  name: string
  months: number
  after: string[]
}

export const TASKS: Task[] = [
  { id: 'permits', name: 'land and permits', months: 12, after: [] },
  { id: 'design', name: 'design', months: 8, after: [] },
  { id: 'transformers', name: 'transformers', months: 30, after: ['design'] },
  { id: 'switchgear', name: 'switchgear', months: 10, after: ['design'] },
  { id: 'grid', name: 'grid connection', months: 30, after: ['permits'] },
  { id: 'shell', name: 'building', months: 15, after: ['permits', 'design'] },
  { id: 'fitout', name: 'fit-out', months: 6, after: ['transformers', 'switchgear', 'shell'] },
  { id: 'tests', name: 'tests', months: 4, after: ['fitout', 'grid'] },
]

export interface ProjectOptions {
  delayed?: string
  delay?: number
  orderEarly?: boolean
  modules?: boolean
}

export interface PlannedTask extends Task {
  start: number
  end: number
  slack: number
  critical: boolean
}

export function planProject({ delayed, delay = 0, orderEarly = false, modules = false }: ProjectOptions = {}) {
  const tasks = TASKS.map((task) => ({
    ...task,
    months: task.months + (task.id === delayed ? delay : 0) - (modules ? ({ shell: 6, fitout: 2 }[task.id] ?? 0) : 0),
    after: orderEarly && task.id === 'transformers' ? [] : task.after,
  }))
  const ends = new Map<string, number>()
  const starts = new Map<string, number>()
  for (const task of tasks) {
    const start = Math.max(0, ...task.after.map((id) => ends.get(id)!))
    starts.set(task.id, start)
    ends.set(task.id, start + task.months)
  }
  const opening = Math.max(...ends.values())
  const latestEnds = new Map<string, number>()
  for (const task of [...tasks].reverse()) {
    const followers = tasks.filter((other) => other.after.includes(task.id))
    latestEnds.set(task.id, Math.min(opening, ...followers.map((other) => latestEnds.get(other.id)! - other.months)))
  }
  const planned: PlannedTask[] = tasks.map((task) => {
    const slack = latestEnds.get(task.id)! - ends.get(task.id)!
    return { ...task, start: starts.get(task.id)!, end: ends.get(task.id)!, slack, critical: slack === 0 }
  })
  return { tasks: planned, opening }
}

export const UNIT_DB = 70
export const REFERENCE_METERS = 10
export const WALL_DB = 10
export const NOISE_LIMIT_DB = 55

export const noiseAt = (units: number, meters: number, wall: boolean) =>
  UNIT_DB + 10 * Math.log10(units) - 20 * Math.log10(meters / REFERENCE_METERS) - (wall ? WALL_DB : 0)

export const CLASSES = ['A', 'B', 'C', 'D', 'E', 'F', 'G'] as const

export type EnergyClass = (typeof CLASSES)[number]

export const PUE_LIMITS = [1.15, 1.25, 1.35, 1.5, 1.7, 1.9]
export const WUE_LIMITS = [0.1, 0.2, 0.4, 0.6, 0.8, 1.0]

export const classOf = (value: number, limits: number[]): EnergyClass => {
  const at = limits.findIndex((limit) => value <= limit + 1e-9)
  return CLASSES[at === -1 ? CLASSES.length - 1 : at]
}

export const PLACES = ['Germany', 'Netherlands', 'Texas', 'New Jersey'] as const

export type Place = (typeof PLACES)[number]

export type RuleStatus = 'in force' | 'in force, details to come' | 'decided, not yet in force' | 'does not apply'

export interface Rule {
  name: string
  status: RuleStatus
  text: string
}

const EU_REPORT_MW = 0.5
const GERMAN_MW = 0.3
const GERMAN_LARGE_MW = 10
const DUTCH_MW = 70
const TEXAS_MW = 75
const NEW_JERSEY_MW = 50

function euRules(mw: number): Rule[] {
  if (mw < EU_REPORT_MW)
    return [
      { name: 'EU reporting', status: 'does not apply', text: 'The duty starts at 500 kW of computers. Smaller sites may join by choice.' },
    ]
  return [
    { name: 'EU reporting', status: 'in force', text: 'Send energy, water and other figures to the EU database by May 15 each year.' },
    {
      name: 'EU label',
      status: 'decided, not yet in force',
      text: 'A label from A to G for PUE and WUE. The first ones are due by August 15, 2027.',
    },
  ]
}

export function rulesFor(place: Place, mw: number): Rule[] {
  if (place === 'Germany') {
    if (mw < GERMAN_MW)
      return [
        ...euRules(mw),
        { name: 'German efficiency act', status: 'does not apply', text: 'The act starts at a connection of 300 kW.' },
      ]
    const large = mw >= GERMAN_LARGE_MW
    return [
      ...euRules(mw),
      {
        name: 'German efficiency act',
        status: 'in force',
        text: 'A site opening now must reach a PUE of 1.2 within two years and reuse at least 10% of its energy, with exceptions for the heat. All its power must be renewable from January 1, 2027.',
      },
      {
        name: 'Change to the German act',
        status: 'decided, not yet in force',
        text:
          mw < EU_REPORT_MW
            ? 'Sites with less than 500 kW of computers no longer fall under the act.'
            : `The PUE limit ${large ? 'stays 1.2' : 'becomes 1.3'} at this size, with four years to reach it. Fully renewable power is due from January 1, ${large ? 2028 : 2030}.`,
      },
    ]
  }
  if (place === 'Netherlands')
    return [
      ...euRules(mw),
      mw >= DUTCH_MW
        ? {
            name: 'Dutch hyperscale rule',
            status: 'in force',
            text: 'With more than 10 hectares of building, this site may only go to set locations in Het Hogeland and Hollands Kroon.',
          }
        : {
            name: 'Dutch hyperscale rule',
            status: 'does not apply',
            text: 'It needs both a connection of 70 MW and more than 10 hectares of building.',
          },
    ]
  if (place === 'Texas')
    return [
      mw >= TEXAS_MW
        ? {
            name: 'Texas Senate Bill 6',
            status: 'in force',
            text: 'Pay at least $100,000 for the grid study, show financial security, say if you asked elsewhere too, and be ready to cut load in an emergency.',
          }
        : { name: 'Texas Senate Bill 6', status: 'does not apply', text: 'The large-load standards start at 75 MW at one site.' },
    ]
  return [
    mw >= NEW_JERSEY_MW
      ? {
          name: 'New Jersey Fair Share Act',
          status: 'in force, details to come',
          text: 'Large sites must guarantee to pay for at least 85% of the power they ask for, for 10 years. The regulator has until July 2027 to set the standards.',
        }
      : {
          name: 'New Jersey Fair Share Act',
          status: 'does not apply',
          text: 'The regulator still has to set the cutoff. It may be lower than 50 MW, but not higher. So check again later.',
        },
  ]
}

const LITERS_PER_GALLON = 3.785
const KW_PER_GPU = 120 / 72
export const UTILITY_GALLONS_PER_DAY = 480_000
export const ALL_IN_PER_GW = [38e9, 60e9] as const

export interface Reading {
  gigawatts: number
  means: 'site' | 'computers'
  pue: number
  load: number
}

export function readAnnouncement({ gigawatts, means, pue, load }: Reading) {
  const itKW = (gigawatts * 1e6) / (means === 'site' ? pue : 1)
  const siteKW = itKW * pue
  const kWh = siteKW * load * 8760
  const itKWh = itKW * load * 8760
  const liters = UTILITY_GALLONS_PER_DAY * LITERS_PER_GALLON * 365
  return { itKW, siteKW, gpus: itKW / KW_PER_GPU, kWh, itKWh, liters, wue: liters / itKWh }
}

export const fmtAbout = (n: number) => {
  const step = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, n))) - 1)
  return (Math.round(n / step) * step).toLocaleString('en-US')
}
