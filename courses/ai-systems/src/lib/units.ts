export interface Unit {
  symbol: string
  name: string
  size: number
  of: string | null
}

export interface Quantity {
  id: string
  label: string
  units: Unit[]
  example: { value: number; from: string; to: string }
}

export interface Step {
  rule: string
  operation: string
  value: number
  symbol: string
}

const unit = (symbol: string, name: string, size: number, of: string | null): Unit => ({ symbol, name, size, of })

export const QUANTITIES: Quantity[] = [
  {
    id: 'speed',
    label: 'Speed',
    units: [
      unit('Mb/s', 'megabits per second', 1e6, 'b/s'),
      unit('Gb/s', 'gigabits per second', 1e9, 'b/s'),
      unit('Tb/s', 'terabits per second', 1e12, 'b/s'),
      unit('MB/s', 'megabytes per second', 1e6, 'B/s'),
      unit('GB/s', 'gigabytes per second', 1e9, 'B/s'),
      unit('TB/s', 'terabytes per second', 1e12, 'B/s'),
      unit('b/s', 'bits per second', 1 / 8, 'B/s'),
      unit('B/s', 'bytes per second', 1, null),
    ],
    example: { value: 400, from: 'Gb/s', to: 'GB/s' },
  },
  {
    id: 'data',
    label: 'Data',
    units: [
      unit('b', 'bits', 1 / 8, 'B'),
      unit('B', 'bytes', 1, null),
      unit('KB', 'kilobytes', 1e3, 'B'),
      unit('MB', 'megabytes', 1e6, 'B'),
      unit('GB', 'gigabytes', 1e9, 'B'),
      unit('TB', 'terabytes', 1e12, 'B'),
      unit('PB', 'petabytes', 1e15, 'B'),
      unit('KiB', 'kibibytes', 2 ** 10, 'B'),
      unit('MiB', 'mebibytes', 2 ** 20, 'B'),
      unit('GiB', 'gibibytes', 2 ** 30, 'B'),
      unit('TiB', 'tebibytes', 2 ** 40, 'B'),
    ],
    example: { value: 140, from: 'GB', to: 'GiB' },
  },
  {
    id: 'time',
    label: 'Time',
    units: [
      unit('ns', 'nanoseconds', 1e-9, 's'),
      unit('µs', 'microseconds', 1e-6, 's'),
      unit('ms', 'milliseconds', 1e-3, 's'),
      unit('s', 'seconds', 1, null),
      unit('min', 'minutes', 60, 's'),
      unit('h', 'hours', 60, 'min'),
      unit('days', 'days', 24, 'h'),
    ],
    example: { value: 100, from: 'µs', to: 'ms' },
  },
  {
    id: 'compute',
    label: 'Compute',
    units: [
      unit('GFLOP/s', 'billions of operations per second', 1e9, 'FLOP/s'),
      unit('TFLOP/s', 'trillions of operations per second', 1e12, 'FLOP/s'),
      unit('PFLOP/s', 'quadrillions of operations per second', 1e15, 'FLOP/s'),
      unit('EFLOP/s', 'quintillions of operations per second', 1e18, 'FLOP/s'),
      unit('FLOP/s', 'operations per second', 1, null),
    ],
    example: { value: 989, from: 'TFLOP/s', to: 'PFLOP/s' },
  },
  {
    id: 'power',
    label: 'Power',
    units: [
      unit('W', 'watts', 1, null),
      unit('kW', 'kilowatts', 1e3, 'W'),
      unit('MW', 'megawatts', 1e6, 'W'),
      unit('GW', 'gigawatts', 1e9, 'W'),
    ],
    example: { value: 700, from: 'W', to: 'kW' },
  },
  {
    id: 'energy',
    label: 'Energy',
    units: [
      unit('J', 'joules', 1 / 3600, 'Wh'),
      unit('Wh', 'watt-hours', 1, null),
      unit('kWh', 'kilowatt-hours', 1e3, 'Wh'),
      unit('MWh', 'megawatt-hours', 1e6, 'Wh'),
      unit('GWh', 'gigawatt-hours', 1e9, 'Wh'),
      unit('TWh', 'terawatt-hours', 1e12, 'Wh'),
    ],
    example: { value: 27.5, from: 'GWh', to: 'kWh' },
  },
]

const superscript = (n: number) => String(n).replace(/[-\d]/g, (c) => (c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]))

export function formatNumber(value: number) {
  if (value === 0) return '0'
  const magnitude = Math.abs(value)
  if (magnitude >= 1e-3 && magnitude < 1e9) return value.toLocaleString('en-US', { maximumSignificantDigits: 6 })
  const [mantissa, exponent] = value.toExponential(3).split('e')
  const power = `10${superscript(Number(exponent))}`
  return Number(mantissa) === 1 ? power : `${Number(mantissa)} × ${power}`
}

export function formatDuration(seconds: number) {
  const scales: [number, string][] = [
    [31_557_600, 'years'],
    [86_400, 'days'],
    [3600, 'hours'],
    [60, 'min'],
    [1, 's'],
    [1e-3, 'ms'],
    [1e-6, 'µs'],
    [1e-9, 'ns'],
  ]
  const [size, name] = scales.find(([scale]) => seconds >= scale) ?? [1e-9, 'ns']
  const amount = seconds / size
  if (amount >= 1e6) return `${Number((amount / 1e6).toPrecision(2))} million ${name}`
  return `${Number(amount.toPrecision(2)).toLocaleString('en-US')} ${name}`
}

export function findUnit(quantity: Quantity, symbol: string) {
  const found = quantity.units.find((u) => u.symbol === symbol)
  if (!found) throw new Error(`Unknown unit ${symbol} for ${quantity.id}`)
  return found
}

function pathToBase(quantity: Quantity, symbol: string): Unit[] {
  const current = findUnit(quantity, symbol)
  return current.of === null ? [current] : [current, ...pathToBase(quantity, current.of)]
}

const baseSize = (quantity: Quantity, symbol: string) => pathToBase(quantity, symbol).reduce((size, u) => size * u.size, 1)

export const convert = (quantity: Quantity, value: number, from: string, to: string) =>
  (value * baseSize(quantity, from)) / baseSize(quantity, to)

function describe(small: Unit, direction: 'up' | 'down') {
  const parts = small.size < 1
  const factor = formatNumber(parts ? Math.round(1 / small.size) : small.size)
  const rule = parts ? `${factor} ${small.symbol} = 1 ${small.of}` : `1 ${small.symbol} = ${factor} ${small.of}`
  const multiplies = parts === (direction === 'down')
  return { rule, operation: `${multiplies ? '×' : '÷'} ${factor}` }
}

export function conversionSteps(quantity: Quantity, value: number, from: string, to: string): Step[] {
  const up = pathToBase(quantity, from)
  const down = pathToBase(quantity, to)
  const shared = up.find((u) => down.includes(u))
  if (!shared) return []
  const rising = up.slice(0, up.indexOf(shared))
  const falling = down.slice(0, down.indexOf(shared)).reverse()
  const step = (u: Unit, direction: 'up' | 'down', symbol: string): Step => ({
    ...describe(u, direction),
    value: convert(quantity, value, from, symbol),
    symbol,
  })
  return [...rising.map((u) => step(u, 'up', u.of ?? u.symbol)), ...falling.map((u) => step(u, 'down', u.symbol))]
}
