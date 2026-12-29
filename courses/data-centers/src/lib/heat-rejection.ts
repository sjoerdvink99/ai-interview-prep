import { clamp } from '@core/lib/math'
import { wetBulb } from './humid-air'
import { COLDEST_BIN, WEATHER_2025, type City } from './weather-2025'

export const HOURS = 8760

export type Outdoor = 'dry cooler' | 'cooling tower'

export const APPROACH: Record<Outdoor, number> = { 'dry cooler': 8, 'cooling tower': 4 }

export const coldestWater = (outdoor: Outdoor, celsius: number, humidity: number) =>
  (outdoor === 'dry cooler' ? celsius : wetBulb(celsius, humidity)) + APPROACH[outdoor]

export const freeHours = (city: City, outdoor: Outdoor, water: number) => {
  const bins = WEATHER_2025[city][outdoor === 'dry cooler' ? 'dry' : 'wet']
  const count = clamp(Math.floor(water - APPROACH[outdoor]) - COLDEST_BIN + 1, 0, bins.length)
  return bins.slice(0, count).reduce((sum, hours) => sum + hours, 0)
}

export const copFromKwPerTon = (kwPerTon: number) => 3.517 / kwPerTon

export const copFromEer = (eer: number) => eer / 3.412

export const chillerPower = (heat: number, cop: number) => heat / cop
