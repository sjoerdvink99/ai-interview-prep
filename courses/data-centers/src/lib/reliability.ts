export const HOURS_PER_YEAR = 8760

export const downtimeHours = (availability: number) => (1 - availability) * HOURS_PER_YEAR

export const inSeries = (parts: readonly number[]) => parts.reduce((all, part) => all * part, 1)

export const inParallel = (parts: readonly number[]) => 1 - parts.reduce((all, part) => all * (1 - part), 1)

export const pairDowntime = (availability: number, sharedShare: number) => {
  const broken = 1 - availability
  return {
    byChance: ((1 - sharedShare) * broken) ** 2 * HOURS_PER_YEAR,
    shared: sharedShare * broken * HOURS_PER_YEAR,
  }
}

export const fmtDuration = (hours: number) => {
  const units: [size: number, name: string][] = [
    [24, 'days'],
    [1, 'hours'],
    [1 / 60, 'minutes'],
    [1 / 3600, 'seconds'],
  ]
  const [size, name] = units.find(([unit]) => hours >= unit) ?? units[3]
  const amount = hours / size
  return amount < 0.1 ? 'under 0.1 seconds' : `${amount.toFixed(amount < 100 ? 1 : 0)} ${name}`
}

export const fmtAvailability = (availability: number) => {
  const nines = -Math.log10(1 - availability)
  return `${(availability * 100).toFixed(Math.max(2, Math.ceil(nines - 1e-6) - 2))}%`
}
