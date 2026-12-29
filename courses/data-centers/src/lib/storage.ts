export type LevelId = 'memory' | 'flash' | 'disk' | 'tape'

export interface Level {
  id: LevelId
  name: string
  waitSeconds: number
  wait: string
  capacity: string
  speed: string
}

export const LEVELS: readonly Level[] = [
  { id: 'memory', name: 'Memory', waitSeconds: 100e-9, wait: '0.1 µs', capacity: '64 GB', speed: '38 GB/s' },
  { id: 'flash', name: 'Flash', waitSeconds: 60e-6, wait: '60 µs', capacity: '15 TB', speed: '14 GB/s' },
  { id: 'disk', name: 'Hard disk', waitSeconds: 4.16e-3, wait: '4.2 ms', capacity: '30 TB', speed: '0.28 GB/s' },
  { id: 'tape', name: 'Tape', waitSeconds: 45, wait: '45 s', capacity: '18 TB', speed: '0.4 GB/s' },
]

const TIME_UNITS: readonly [string, number][] = [
  ['year', 365 * 86400],
  ['hour', 3600],
  ['minute', 60],
  ['second', 1],
]

export function humanTime(waitSeconds: number) {
  const seconds = waitSeconds / LEVELS[0].waitSeconds
  const [unit, size] = TIME_UNITS.find(([, length]) => seconds >= length) ?? TIME_UNITS[TIME_UNITS.length - 1]
  const count = Math.round(seconds / size)
  return `${count} ${unit}${count === 1 ? '' : 's'}`
}

export interface Scheme {
  total: number
  needed: number
}

export const SCHEMES = {
  copies: { total: 3, needed: 1 },
  small: { total: 6, needed: 4 },
  wide: { total: 20, needed: 17 },
} satisfies Record<string, Scheme>

export const survives = ({ total, needed }: Scheme, dead: number) => total - dead >= needed

export const extraSpace = ({ total, needed }: Scheme) => total / needed - 1

export const failuresPerDay = (disks: number, yearlyRate: number) => (disks * yearlyRate) / 365

export const readHours = (terabytes: number, megabytesPerSecond: number) => (terabytes * 1e6) / megabytesPerSecond / 3600
