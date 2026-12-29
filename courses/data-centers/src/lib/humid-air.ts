const PRESSURE = 1013.25

const vaporPressure = (celsius: number) => 6.1094 * Math.exp((17.625 * celsius) / (243.04 + celsius))

export const dewPoint = (celsius: number, humidity: number) => {
  const g = Math.log(humidity / 100) + (17.625 * celsius) / (243.04 + celsius)
  return (243.04 * g) / (17.625 - g)
}

export const humidityAt = (celsius: number, dew: number) => (100 * vaporPressure(dew)) / vaporPressure(celsius)

export const gramsPerKg = (celsius: number, humidity: number) => {
  const vapor = (humidity / 100) * vaporPressure(celsius)
  return (622 * vapor) / (PRESSURE - vapor)
}

export const wetBulb = (celsius: number, humidity: number) =>
  Math.min(
    celsius,
    celsius * Math.atan(0.151977 * Math.sqrt(humidity + 8.313659)) +
      Math.atan(celsius + humidity) -
      Math.atan(humidity - 1.676331) +
      0.00391838 * humidity ** 1.5 * Math.atan(0.023101 * humidity) -
      4.686035,
  )

export interface Envelope {
  temperature: [number, number]
  dew: [number, number]
  humidity: [number, number]
}

export const RECOMMENDED: Envelope = { temperature: [18, 27], dew: [-9, 15], humidity: [0, 70] }
export const ALLOWABLE_A1: Envelope = { temperature: [15, 32], dew: [-12, 17], humidity: [8, 80] }

export const humidityLimits = (celsius: number, { dew, humidity }: Envelope): [number, number] => [
  Math.max(humidity[0], humidityAt(celsius, dew[0])),
  Math.min(humidity[1], humidityAt(celsius, dew[1])),
]

export const isInside = (celsius: number, humidity: number, envelope: Envelope) => {
  const [low, high] = humidityLimits(celsius, envelope)
  return celsius >= envelope.temperature[0] && celsius <= envelope.temperature[1] && humidity >= low && humidity <= high
}

const IDEAL_SHARE = 0.45
const KELVIN = 273.15
const IT_KW = 1000
const SERVER_FANS_KW = 50

export const setpointPower = (inlet: number) => {
  const cold = inlet - 12
  const chiller = IT_KW / ((IDEAL_SHARE * (cold + KELVIN)) / (45 - cold))
  const fans = SERVER_FANS_KW * (1 + 0.06 * Math.max(0, inlet - 25)) ** 3
  return { chiller, fans, total: chiller + fans }
}
