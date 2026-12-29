export interface LiquidRack {
  name: string
  kW: number
  liquidShare: number
}

export const GB300: LiquidRack = { name: 'GB300 NVL72', kW: 135, liquidShare: 0.9 }

export const REQUIRED_FLOW = [
  { supply: 25, flow: 59 },
  { supply: 30, flow: 71 },
  { supply: 35, flow: 89 },
  { supply: 40, flow: 119 },
  { supply: 45, flow: 177 },
] as const

const COOLANT_KJ = 4
const CHIP_ABOVE_RETURN = 25
export const CHIP_LIMIT = 85
const EXCHANGER_GAP = 4
const DRY_COOLER_GAP = 8

export const liquidHeat = ({ kW, liquidShare }: LiquidRack) => kW * liquidShare

export const airHeat = ({ kW, liquidShare }: LiquidRack) => kW * (1 - liquidShare)

export const returnTemperature = (supply: number, litersPerMinute: number, heat: number) =>
  supply + heat / (COOLANT_KJ * (litersPerMinute / 60))

export const chipTemperature = (returned: number) => returned + CHIP_ABOVE_RETURN

export const hottestOutdoor = (supply: number) => supply - EXCHANGER_GAP - DRY_COOLER_GAP
