export const turnsVoltage = (voltsIn: number, turnsIn: number, turnsOut: number) => (voltsIn * turnsOut) / turnsIn

export type BreakerId = 'main' | 'rowA' | 'rowB' | `rack${number}`

export interface BreakerTiming {
  rack: number
  row: number
  main: number
}

export const COORDINATED: BreakerTiming = { rack: 0.02, row: 0.2, main: 0.4 }
export const HASTY_ROW: BreakerTiming = { rack: 0.02, row: 0.01, main: 0.4 }

export const RACKS = [0, 1, 2, 3, 4, 5] as const
const rowOf = (rack: number): BreakerId => (rack < 3 ? 'rowA' : 'rowB')

export const FAULT_PATHS = {
  rack: ['main', 'rowA', 'rack1'],
  row: ['main', 'rowA'],
  main: ['main'],
} as const satisfies Record<string, readonly BreakerId[]>

export type FaultPlace = keyof typeof FAULT_PATHS

const delayOf = (breaker: BreakerId, timing: BreakerTiming) =>
  breaker === 'main' ? timing.main : breaker.startsWith('row') ? timing.row : timing.rack

export function clearFault(fault: FaultPlace, timing: BreakerTiming) {
  const path: readonly BreakerId[] = FAULT_PATHS[fault]
  const opened = path.reduce((fastest, breaker) => (delayOf(breaker, timing) < delayOf(fastest, timing) ? breaker : fastest))
  const dark = RACKS.filter((rack) => opened === 'main' || opened === rowOf(rack) || opened === `rack${rack}`)
  return { opened, dark, seconds: delayOf(opened, timing) }
}

export interface BatteryKind {
  kgPerKWh: number
  m2PerKWh: number
  years: number
}

const REFERENCE_KWH = 100

export const BATTERIES = {
  lead: { kgPerKWh: 11340 / REFERENCE_KWH, m2PerKWh: 5.4 / REFERENCE_KWH, years: 4 },
  lithium: { kgPerKWh: 2767 / REFERENCE_KWH, m2PerKWh: 2.2 / REFERENCE_KWH, years: 12 },
} as const satisfies Record<string, BatteryKind>

export const batteryKWh = (kw: number, minutes: number) => (kw * minutes) / 60

export const GENERATOR_KW = 3000

const FUEL_CURVE = [
  [0.25, 269],
  [0.5, 456],
  [0.75, 669],
  [1, 759],
] as const

export function fuelPerHour(load: number) {
  const upper = Math.max(
    1,
    FUEL_CURVE.findIndex(([share]) => share >= load),
  )
  const [[x0, y0], [x1, y1]] = [FUEL_CURVE[upper - 1], FUEL_CURVE[upper]]
  return y0 + ((load - x0) / (x1 - x0)) * (y1 - y0)
}

export const FULL_SPEED = 1800

const SPEED_CURVE = [
  [0, 0],
  [2, 0],
  [3, 200],
  [5, 200],
  [10, FULL_SPEED],
  [14, FULL_SPEED],
  [15, 1690],
  [18, FULL_SPEED],
  [22, FULL_SPEED],
] as const

export function engineSpeed(seconds: number) {
  const upper = SPEED_CURVE.findIndex(([t]) => t >= seconds)
  if (upper <= 0) return SPEED_CURVE[0][1]
  const [[t0, v0], [t1, v1]] = [SPEED_CURVE[upper - 1], SPEED_CURVE[upper]]
  return v0 + ((seconds - t0) / (t1 - t0)) * (v1 - v0)
}

export const FEED_LIMIT_KW = 10

export function shareFeeds(loadKw: number, feedAWorks: boolean) {
  const [a, b] = feedAWorks ? [loadKw / 2, loadKw / 2] : [0, loadKw]
  return { a, b, tripped: b > FEED_LIMIT_KW }
}

export const COPPER_AMPS_PER_MM2 = 2
export const copperSide = (amps: number) => Math.sqrt(amps / COPPER_AMPS_PER_MM2)

const isComputing = (turn: number, waitShare: number) => ((turn % 1) + 1) % 1 < 1 - waitShare

export const stepPower = (turn: number, waitShare: number, waitPower: number) => (isComputing(turn, waitShare) ? 1 : waitPower)

export const CLUSTER = { peakMW: 100, waitMW: 40, waitShare: 0.25 }

export const CLUSTER_AVERAGE_MW = CLUSTER.peakMW * (1 - CLUSTER.waitShare) + CLUSTER.waitMW * CLUSTER.waitShare

export const clusterLoad = (stepSeconds: number, steps: number, samplesPerStep: number) => ({
  dt: stepSeconds / samplesPerStep,
  load: Array.from(
    { length: steps * samplesPerStep },
    (_, i) => CLUSTER.peakMW * stepPower(i / samplesPerStep, CLUSTER.waitShare, CLUSTER.waitMW / CLUSTER.peakMW),
  ),
})

export const KWH_IN_MJ = 3.6

export function smoothWithBattery(load: readonly number[], dt: number, target: number, capacityKWh: number) {
  const capacity = capacityKWh * KWH_IN_MJ
  let stored = capacity
  return load.map((power) => {
    const next = Math.min(capacity, Math.max(0, stored - (power - target) * dt))
    const grid = power + (next - stored) / dt
    stored = next
    return { grid, stored: next / KWH_IN_MJ }
  })
}

export const smoothWithFloor = (load: readonly number[], floorMW: number) => load.map((power) => Math.max(power, floorMW))

export const swing = (series: readonly number[]) => Math.max(...series) - Math.min(...series)

export const smoothingEnergyKWh = (stepSeconds: number) =>
  ((CLUSTER.peakMW - CLUSTER_AVERAGE_MW) * stepSeconds * (1 - CLUSTER.waitShare)) / KWH_IN_MJ
