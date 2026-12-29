const KELVIN = 273.15
const IDEAL_SHARE = 0.5
const EXCHANGER_GAP = 5
const HOT_WATER_SHARE = 0.2
const HEATING_STOPS = 17

export const heatPump = (source: number, needed: number) => {
  if (source >= needed + EXCHANGER_GAP) return { lift: 0, cop: Infinity, electricity: 0, delivered: 1 }
  const lift = needed + EXCHANGER_GAP - (source - EXCHANGER_GAP)
  const cop = (IDEAL_SHARE * (needed + EXCHANGER_GAP + KELVIN)) / lift
  const electricity = 1 / (cop - 1)
  return { lift: needed - source, cop, electricity, delivered: 1 + electricity }
}

export const STOCKHOLM_2025 = [-0.5, -1.3, 4.1, 7.5, 9.9, 15.7, 19.3, 16.1, 14.7, 8.2, 3.5, 3.2]

const cold = STOCKHOLM_2025.map((celsius) => Math.max(0, HEATING_STOPS - celsius))
const averageCold = cold.reduce((sum, c) => sum + c, 0) / cold.length

export const townDemand = (averageMW: number) => cold.map((c) => averageMW * (HOT_WATER_SHARE + (1 - HOT_WATER_SHARE) * (c / averageCold)))

export const matchHeat = (supplyMW: number, demand: number[]) => {
  const used = demand.map((d) => Math.min(d, supplyMW))
  const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)
  return { used, usedShare: sum(used) / (supplyMW * demand.length), coveredShare: sum(used) / sum(demand) }
}
