const AIR_KJ_PER_M3K = 1.2 * 1.005
const WATER_KJ_PER_LK = 4.18
const EVAPORATION_KJ_PER_L = 2442

export const airFlow = (kw: number, rise: number) => kw / (AIR_KJ_PER_M3K * rise)

export const waterFlow = (kw: number, rise: number) => (kw / (WATER_KJ_PER_LK * rise)) * 60

export const waterHeat = (litersPerMinute: number, rise: number) => (litersPerMinute / 60) * WATER_KJ_PER_LK * rise

export const evaporation = (kw: number) => (kw / EVAPORATION_KJ_PER_L) * 60

export const airWarming = (kw: number, seconds: number, cubicMeters: number) => (kw * seconds) / (AIR_KJ_PER_M3K * cubicMeters)

export const waterWarming = (kw: number, seconds: number, liters: number) => (kw * seconds) / (WATER_KJ_PER_LK * liters)

export const flowsOutside = (coolant: number, outside: number) => coolant > outside
