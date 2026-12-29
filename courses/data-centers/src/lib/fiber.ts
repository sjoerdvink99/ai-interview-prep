const LIGHT_KM_PER_S = 299_792
const CORE_INDEX = 1.4682
const NUMERICAL_APERTURE = 0.14

const toRadians = (degrees: number) => (degrees * Math.PI) / 180

export const FIBER_KM_PER_S = LIGHT_KM_PER_S / CORE_INDEX

export const WIDEST_ANGLE = (Math.asin(NUMERICAL_APERTURE) * 180) / Math.PI

export const staysInside = (degrees: number) => degrees <= WIDEST_ANGLE

export const slopeInside = (degrees: number) => Math.tan(Math.asin(Math.sin(toRadians(degrees)) / CORE_INDEX))

export const oneWaySeconds = (meters: number) => meters / 1000 / FIBER_KM_PER_S

export const LINKS = [
  { name: 'copper', reach: 2 },
  { name: 'multimode fiber', reach: 100 },
  { name: 'single-mode fiber', reach: 2_000 },
  { name: 'long-reach optics', reach: 40_000 },
  { name: 'fiber with amplifiers', reach: Infinity },
] as const

export const shortestLink = (meters: number) => LINKS.findIndex((link) => link.reach >= meters)

const CM2_PER_CABLE = 1
const OPENING_CM2 = 60 * 60

export const freeShare = (cables: number) => Math.max(0, 1 - (cables * CM2_PER_CABLE) / OPENING_CM2)
