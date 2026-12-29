import { HOME_KWH_PER_YEAR } from './facility'

const HOURS_PER_YEAR = 8760

export const joulesPerToken = (kw: number, pue: number, tokensPerSecond: number) => (kw * 1000 * pue) / tokensPerSecond

export const answerWh = (kw: number, pue: number, tokensPerSecond: number, tokens: number) =>
  (joulesPerToken(kw, pue, tokensPerSecond) * tokens) / 3600

export const runGWh = (gpus: number, days: number, kwPerGpu: number) => (gpus * days * 24 * kwPerGpu) / 1e6

export const homesForAYear = (gwh: number) => (gwh * 1e6) / HOME_KWH_PER_YEAR

export const breakEvenDays = (trainingGWh: number, answersPerDay: number, whPerAnswer: number) =>
  (trainingGWh * 1e9) / (answersPerDay * whPerAnswer)

export const GRID_CAPACITY_GW = 21

export const gridDemandGW = (hour: number) => 12.5 + 3 * Math.exp(-(((hour - 8.5) / 2.5) ** 2)) + 6.5 * Math.exp(-(((hour - 18) / 3) ** 2))

const GRID_STEPS = 96

export function gridDay(dataCenterGW: number, flexibility: number) {
  const dt = 24 / GRID_STEPS
  const rows = Array.from({ length: GRID_STEPS + 1 }, (_, i) => {
    const hour = i * dt
    const others = gridDemandGW(hour)
    const excess = Math.max(0, others + dataCenterGW - GRID_CAPACITY_GW)
    const cut = Math.min(excess, flexibility * dataCenterGW)
    return { hour, others, served: dataCenterGW - cut, cut, short: excess - cut }
  })
  const day = rows.slice(0, GRID_STEPS)
  const hoursWhere = (test: (row: (typeof rows)[number]) => boolean) => day.filter(test).length * dt
  return {
    rows,
    hoursOverRigid: hoursWhere((r) => r.cut + r.short > 1e-9),
    hoursOver: hoursWhere((r) => r.short > 1e-9),
    energyCut: dataCenterGW > 0 ? day.reduce((sum, r) => sum + r.cut * dt, 0) / (dataCenterGW * 24) : 0,
  }
}

export const operationalTons = (gwh: number, gramsPerKWh: number) => gwh * gramsPerKWh

export const embodiedTons = (gpus: number, kgPerGpu: number, days: number, years: number) => (gpus * kgPerGpu * days) / (365 * years) / 1000

export const solarOutput = (hour: number) => (hour > 6 && hour < 18 ? Math.PI * Math.sin((Math.PI * (hour - 6)) / 12) : 0)

export function solarMatchedByHour(steps = 2400) {
  const hours = Array.from({ length: steps }, (_, i) => ((i + 0.5) * 24) / steps)
  return hours.reduce((sum, hour) => sum + Math.min(1, solarOutput(hour)), 0) / steps
}

export const waterLiters = (itKWh: number, pue: number, wue: number, gridLitersPerKWh: number) => ({
  onSite: itKWh * wue,
  atPlant: itKWh * pue * gridLitersPerKWh,
})

export const yearlyPayment = (capital: number, rate: number, years: number) =>
  rate === 0 ? capital / years : (capital * rate) / (1 - (1 + rate) ** -years)

export const HARDWARE_SHARE = 0.7
export const BUILDING_YEARS = 15
export const OPERATIONS_SHARE = 0.03
export const KW_PER_GPU = 2

interface GpuHourInputs {
  capital: number
  years: number
  rate: number
  price: number
  busy: number
}

export function gpuHour({ capital, years, rate, price, busy }: GpuHourInputs) {
  const hours = HOURS_PER_YEAR * busy
  const hardware = capital * HARDWARE_SHARE
  const building = capital - hardware
  const payments = yearlyPayment(hardware, rate, years) + yearlyPayment(building, rate, BUILDING_YEARS)
  const parts = {
    hardware: hardware / years / hours,
    building: building / BUILDING_YEARS / hours,
    interest: (payments - hardware / years - building / BUILDING_YEARS) / hours,
    operations: (capital * OPERATIONS_SHARE) / hours,
    electricity: KW_PER_GPU * price,
  }
  return { parts, total: Object.values(parts).reduce((sum, part) => sum + part, 0) }
}

export const yearlyFactor = (saving: number, growth: number) => (1 - saving) * (1 + growth)

export const breakEvenGrowth = (saving: number) => 1 / (1 - saving) - 1
