export interface System {
  name: string
  gpus: number
  itKW: number
  cooling: 'air' | 'liquid'
}

export const SYSTEMS: System[] = [
  { name: 'HGX H100 server', gpus: 8, itKW: 10.2, cooling: 'air' },
  { name: 'HGX B200 server', gpus: 8, itKW: 14.3, cooling: 'air' },
  { name: 'GB200 NVL72 rack', gpus: 72, itKW: 120, cooling: 'liquid' },
]

export const HGX_H100 = SYSTEMS[0]
export const NVL72 = SYSTEMS[2]

export const PUE = { average: 1.54, largeNew: 1.44, hyperscale: 1.1 }

export const WUE_US_AVG = 0.36
export const GRID_WATER_US = 4.5

export const HOME_KWH_PER_YEAR = 10500
export const HOME_AVG_KW = HOME_KWH_PER_YEAR / 8760

export const POWER_PRICE_KWH = 0.08

export const GRIDS = [
  { name: 'Hydro / nuclear heavy', gPerKWh: 30 },
  { name: 'EU average', gPerKWh: 210 },
  { name: 'US average', gPerKWh: 380 },
  { name: 'Coal heavy', gPerKWh: 700 },
]

export const DATACENTER_TWH = { world2024: 415, world2025: 485, world2030: 950, us2023: 176 }

export const GEMINI_PROMPT = { wh: 0.24, chipOnlyWh: 0.1, gCO2e: 0.03, mL: 0.26 }

export const LLAMA3 = { gpus: 16384, days: 54, interruptions: 466, unexpected: 419, gpuHours: 39.3e6, tCO2Location: 11390 }

export const GPT3_MWH = 1287

export const HGX_B200_EMBODIED_KG = 2274

export const fmtEnergy = (wh: number) => {
  const units = ['Wh', 'kWh', 'MWh', 'GWh', 'TWh']
  const i = Math.min(units.length - 1, Math.max(0, Math.floor(Math.log10(Math.max(Math.abs(wh), 1)) / 3)))
  const v = wh / 10 ** (3 * i)
  return `${v.toFixed(v < 10 ? 2 : v < 100 ? 1 : 0)} ${units[i]}`
}

export const fmtPower = (kw: number) => {
  if (kw >= 1e6) return `${(kw / 1e6).toFixed(kw < 1e7 ? 2 : 1)} GW`
  if (kw >= 1e3) return `${(kw / 1e3).toFixed(kw < 1e4 ? 1 : 0)} MW`
  return `${kw.toFixed(kw < 10 ? 1 : 0)} kW`
}

export const GPU_TDP_W = { h100: 700, b200: 1000 }

export const fmtCount = (n: number) => {
  const units = ['', 'K', 'M', 'B', 'T']
  const i = Math.min(units.length - 1, Math.max(0, Math.floor(Math.log10(Math.max(Math.abs(n), 1)) / 3)))
  return `${(n / 10 ** (3 * i)).toFixed(n / 10 ** (3 * i) < 10 ? 1 : 0)}${units[i]}`
}
