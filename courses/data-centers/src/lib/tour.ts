import { GPU_TDP_W } from './facility'

const HOURS_PER_YEAR = 8760
const HALL_KW = 16000
const HALLS_PER_BUILDING = 4
const NETWORK_SHARE = 0.1

export const DESIGNS = {
  'H100, air': { gpu: 'H100 GPU', gpuKW: GPU_TDP_W.h100 / 1000, perServer: 8, serverKW: 10.2, perRack: 4, server: 'server' },
  'GB200, liquid': { gpu: 'Blackwell GPU', gpuKW: GPU_TDP_W.b200 / 1000, perServer: 4, serverKW: 120 / 18, perRack: 18, server: 'tray' },
} as const

export type Design = keyof typeof DESIGNS

export function sizeCluster(design: Design, gpus: number, pue: number) {
  const d = DESIGNS[design]
  const servers = Math.ceil(gpus / d.perServer)
  const racks = Math.ceil(servers / d.perRack)
  const itKW = servers * d.serverKW * (1 + NETWORK_SHARE)
  const halls = Math.ceil(itKW / HALL_KW)
  const buildings = Math.ceil(halls / HALLS_PER_BUILDING)
  const siteKW = itKW * pue
  return {
    itKW,
    siteKW,
    yearWh: siteKW * 1000 * HOURS_PER_YEAR,
    levels: [
      { name: d.gpu, count: gpus, kw: d.gpuKW, computing: true },
      { name: d.server, count: servers, kw: d.serverKW, computing: true },
      { name: 'rack', count: racks, kw: Math.min(servers, d.perRack) * d.serverKW, computing: true },
      { name: 'data hall', count: halls, kw: Math.min(itKW, HALL_KW), computing: false },
      { name: 'building', count: buildings, kw: Math.min(itKW, HALL_KW * HALLS_PER_BUILDING), computing: false },
      { name: 'whole site', count: 1, kw: siteKW, computing: false },
    ],
  }
}

export interface Stage {
  name: string
  volts: string
  eff: number
  it?: boolean
}

export const CHAINS = {
  'older AC': [
    { name: 'substation', volts: '138 to 34.5 kV', eff: 0.995 },
    { name: 'transformer', volts: 'to 480 V AC', eff: 0.985 },
    { name: 'UPS', volts: 'AC to DC to AC', eff: 0.94 },
    { name: 'PDU', volts: 'to 208 V AC', eff: 0.98 },
    { name: 'server supply', volts: 'to 12 V DC', eff: 0.94, it: true },
    { name: 'regulator', volts: 'to 0.8 V DC', eff: 0.88, it: true },
  ],
  'modern AC': [
    { name: 'substation', volts: '138 to 34.5 kV', eff: 0.995 },
    { name: 'transformer', volts: 'to 415 V AC', eff: 0.985 },
    { name: 'UPS', volts: 'efficient mode', eff: 0.98 },
    { name: 'busway', volts: '415 V AC', eff: 0.995 },
    { name: 'power shelf', volts: 'to 54 V DC', eff: 0.97, it: true },
    { name: 'regulator', volts: 'to 0.8 V DC', eff: 0.9, it: true },
  ],
  '800 V DC': [
    { name: 'substation', volts: '138 to 34.5 kV', eff: 0.995 },
    { name: 'converter', volts: 'to 800 V DC', eff: 0.98 },
    { name: 'DC busway', volts: '800 V DC', eff: 0.998 },
    { name: 'DC converter', volts: 'to 54 V DC', eff: 0.98, it: true },
    { name: 'regulator', volts: 'to 0.8 V DC', eff: 0.9, it: true },
  ],
} satisfies Record<string, Stage[]>

export type Chain = keyof typeof CHAINS

export function followPower(chain: Chain, chipMW: number) {
  const stages: Stage[] = CHAINS[chain]
  const efficiency = stages.reduce((share, stage) => share * stage.eff, 1)
  const gridMW = chipMW / efficiency
  const steps = stages.reduce<(Stage & { before: number; after: number })[]>((done, stage) => {
    const before = done.at(-1)?.after ?? 1
    return [...done, { ...stage, before, after: before * stage.eff }]
  }, [])
  const itMW = gridMW * (steps.find((step) => step.it)?.before ?? 1)
  return { efficiency, gridMW, itMW, lossMW: gridMW - chipMW, steps }
}

export const GPU_YEARS = 5.8

export const minutesBetweenFailures = (gpus: number, gpuYears = GPU_YEARS) => (gpuYears * HOURS_PER_YEAR * 60) / gpus

export const wastedShare = (interval: number, save: number, restart: number, betweenFailures: number) =>
  Math.min(1, save / interval + (interval / 2 + restart) / betweenFailures)

export const bestInterval = (save: number, betweenFailures: number) => Math.sqrt(2 * save * betweenFailures)

export const CLIMATES = ['cold', 'mild', 'hot and dry', 'hot and humid'] as const

export type Climate = (typeof CLIMATES)[number]

const COOLING_DESIGNS = [
  { name: 'air with chillers', fans: 8, cooling: [18, 28, 42, 48], wue: [0.4, 1.0, 1.9, 1.6] },
  { name: 'air with evaporation', fans: 8, cooling: [7, 9, 12, 24], wue: [0.3, 0.9, 2.6, 1.2] },
  { name: 'liquid with dry coolers', fans: 1, cooling: [4, 5, 9, 11], wue: [0, 0, 0.1, 0.1] },
]

export const CHIP_WORK = 100
export const POWER_LOSSES = 6
export const LIGHTS = 1

export function coolingDesigns(climate: Climate, fansCountAsIT: boolean) {
  const at = CLIMATES.indexOf(climate)
  return COOLING_DESIGNS.map(({ name, fans, cooling, wue }) => {
    const it = CHIP_WORK + fans
    const total = it + cooling[at] + POWER_LOSSES + LIGHTS
    return { name, fans, it, total, cooling: cooling[at], wue: wue[at], pue: total / (fansCountAsIT ? it : CHIP_WORK) }
  })
}

export const FACTORS = [
  { key: 'power', label: 'time to power' },
  { key: 'price', label: 'cheap power' },
  { key: 'carbon', label: 'clean power' },
  { key: 'water', label: 'water' },
  { key: 'climate', label: 'cool climate' },
  { key: 'latency', label: 'close to users' },
] as const

export type Scores = Record<(typeof FACTORS)[number]['key'], number>

export const SITES: { name: [string, string]; scores: Scores }[] = [
  { name: ['City', 'hub'], scores: { power: 1, price: 2, carbon: 3, water: 3, climate: 3, latency: 5 } },
  { name: ['Plains', 'gas'], scores: { power: 5, price: 4, carbon: 2, water: 3, climate: 3, latency: 3 } },
  { name: ['Nordic', 'hydro'], scores: { power: 2, price: 4, carbon: 5, water: 5, climate: 5, latency: 2 } },
  { name: ['Desert', 'solar'], scores: { power: 3, price: 4, carbon: 4, water: 1, climate: 1, latency: 3 } },
]

export const WORKLOADS = {
  training: { power: 5, price: 4, carbon: 2, water: 2, climate: 2, latency: 0 },
  inference: { power: 2, price: 1, carbon: 1, water: 1, climate: 1, latency: 5 },
} satisfies Record<string, Scores>

export function rankSites(weights: Scores) {
  const sum = Object.values(weights).reduce((total, weight) => total + weight, 0) || 1
  const totals = SITES.map((site) => FACTORS.reduce((total, { key }) => total + weights[key] * site.scores[key], 0) / sum)
  return { totals, best: totals.indexOf(Math.max(...totals)) }
}
