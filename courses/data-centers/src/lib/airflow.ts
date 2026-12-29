import { clamp } from '@core/lib/math'

const OVER_THE_TOP = 0.35
const THROUGH_GAPS = 0.15
const REMAINDER = 0.02

export const COLD_SUPPLY = 20
export const SERVER_RISE = 12

export interface Hall {
  contained: boolean
  blanked: boolean
  fanAir: number
}

export const hotShare = ({ contained, blanked, fanAir }: Hall) =>
  (REMAINDER + (contained ? 0 : OVER_THE_TOP) + (blanked ? 0 : THROUGH_GAPS)) * Math.exp(1 - fanAir)

export const inletTemperature = (hall: Hall) => {
  const hot = hotShare(hall)
  return COLD_SUPPLY + (SERVER_RISE * hot) / (1 - hot)
}

export const bypassShare = (hall: Hall) => 1 - (1 - hotShare(hall)) / hall.fanAir

export const fanPower = (speed: number) => speed ** 3

export const sharedFans = (air: number, fans: number) => {
  const speed = clamp(air / fans, 0, 1)
  return { speed, each: fanPower(speed), total: fans * fanPower(speed) }
}
