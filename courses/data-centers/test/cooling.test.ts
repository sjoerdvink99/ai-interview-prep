import { describe, expect, test } from 'bun:test'
import { bypassShare, fanPower, hotShare, inletTemperature, sharedFans } from '../src/lib/airflow'
import { copFromEer, copFromKwPerTon, freeHours, HOURS } from '../src/lib/heat-rejection'
import { heatPump, matchHeat, townDemand } from '../src/lib/heat-reuse'
import { ALLOWABLE_A1, dewPoint, gramsPerKg, humidityAt, isInside, RECOMMENDED, setpointPower, wetBulb } from '../src/lib/humid-air'
import { chipTemperature, GB300, liquidHeat, REQUIRED_FLOW, returnTemperature } from '../src/lib/liquid-loop'
import { CITIES, WEATHER_2025 } from '../src/lib/weather-2025'

describe('airflow', () => {
  const open = { contained: false, blanked: false, fanAir: 1 }

  test('cold air is conserved in the hall', () => {
    const hall = { ...open, fanAir: 1.4 }
    expect(hall.fanAir * (1 - bypassShare(hall)) + hotShare(hall)).toBeCloseTo(1, 10)
  })

  test('sealing the hall beats blowing harder', () => {
    const sealed = inletTemperature({ contained: true, blanked: true, fanAir: 1 })
    expect(sealed).toBeLessThan(inletTemperature({ ...open, fanAir: 1.8 }))
    expect(sealed).toBeCloseTo(20.2, 1)
  })

  test('fan power follows the cube of speed', () => {
    expect(fanPower(0.5)).toBe(0.125)
    expect(sharedFans(1, 2).total).toBe(0.25)
    expect(sharedFans(1, 4).total).toBe(1 / 16)
  })
})

describe('humid air', () => {
  test('dew point and relative humidity undo each other', () => {
    expect(humidityAt(27, dewPoint(27, 50))).toBeCloseTo(50, 6)
    expect(dewPoint(27, 50)).toBeCloseTo(15.7, 1)
  })

  test('warm air holds more water', () => {
    expect(gramsPerKg(27, 100)).toBeGreaterThan(2.8 * gramsPerKg(10, 100))
  })

  test('the recommended range sits inside the allowable range', () => {
    for (let t = 18; t <= 27; t++)
      for (let h = 1; h <= 100; h++) if (isInside(t, h, RECOMMENDED)) expect(isInside(t, h, ALLOWABLE_A1)).toBe(true)
  })

  test('evaporation cools dry air far more than damp air', () => {
    expect(wetBulb(35, 20)).toBeCloseTo(19, 0)
    expect(wetBulb(35, 100)).toBeCloseTo(35, 0)
  })

  test('the cheapest inlet temperature lies between the extremes', () => {
    const totals = Array.from({ length: 18 }, (_, i) => setpointPower(18 + i).total)
    const best = 18 + totals.indexOf(Math.min(...totals))
    expect(best).toBeWithin(24, 29)
  })
})

describe('heat rejection', () => {
  test('every city has a full year of hours', () => {
    for (const city of CITIES)
      for (const bins of Object.values(WEATHER_2025[city])) expect(bins.reduce((sum, hours) => sum + hours, 0)).toBe(HOURS)
  })

  test('warmer water and evaporation never lose free hours', () => {
    for (const city of CITIES)
      for (let water = 10; water < 50; water++) {
        expect(freeHours(city, 'dry cooler', water + 1)).toBeGreaterThanOrEqual(freeHours(city, 'dry cooler', water))
        expect(freeHours(city, 'cooling tower', water)).toBeGreaterThanOrEqual(freeHours(city, 'dry cooler', water))
      }
  })

  test('US efficiency ratings convert to COP', () => {
    expect(copFromKwPerTon(0.501)).toBeCloseTo(7, 1)
    expect(copFromEer(10.964)).toBeCloseTo(3.2, 1)
  })
})

describe('liquid cooling', () => {
  test('the vendor flow table keeps the returning coolant near 55 °C', () => {
    for (const { supply, flow } of REQUIRED_FLOW) {
      const returned = returnTemperature(supply, flow, liquidHeat(GB300))
      expect(returned).toBeWithin(55, 57)
      expect(chipTemperature(returned)).toBeLessThan(85)
    }
  })
})

describe('heat reuse', () => {
  test('a smaller lift needs less electricity', () => {
    expect(heatPump(27, 72).electricity).toBeGreaterThan(heatPump(50, 72).electricity)
    expect(heatPump(55, 35).electricity).toBe(0)
  })

  test('a heat pump delivers its source heat plus its electricity', () => {
    const { cop, electricity, delivered } = heatPump(27, 72)
    expect(delivered / electricity).toBeCloseTo(cop, 10)
  })

  test('the demand of the town keeps its yearly average', () => {
    const demand = townDemand(20)
    expect(demand.reduce((sum, d) => sum + d, 0) / 12).toBeCloseTo(20, 10)
    expect(matchHeat(1, demand).usedShare).toBe(1)
  })
})
