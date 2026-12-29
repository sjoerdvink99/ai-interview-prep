export type MachineKind = 'gpu' | 'storage' | 'standard'
export type RackLimit = 'space' | 'power' | 'weight'

interface Load {
  units: number
  kw: number
  kg: number
}

export const MACHINES: Record<MachineKind, Load> = {
  gpu: { units: 8, kw: 10.2, kg: 130 },
  storage: { units: 4, kw: 0.8, kg: 110 },
  standard: { units: 1, kw: 0.7, kg: 18 },
}

export const RACK = { units: 42, networkUnits: 2, maxKg: 1000 }

const BOTTOM_FIRST: readonly MachineKind[] = ['gpu', 'storage', 'standard']
const ROUNDING = 1e-9

export interface FilledRack extends Load {
  placed: { kind: MachineKind; bottom: number }[]
  refused: number
  stoppedBy?: RackLimit
}

export function fillRack(counts: Record<MachineKind, number>, maxKw: number): FilledRack {
  const rack: FilledRack = { placed: [], refused: 0, units: RACK.networkUnits, kw: 0, kg: 0 }
  let bottom = 0
  for (const kind of BOTTOM_FIRST) {
    const machine = MACHINES[kind]
    for (let i = 0; i < counts[kind]; i++) {
      const limit = limitHit(rack, machine, maxKw)
      if (limit) {
        rack.refused++
        rack.stoppedBy ??= limit
        continue
      }
      rack.placed.push({ kind, bottom })
      bottom += machine.units
      rack.units += machine.units
      rack.kw += machine.kw
      rack.kg += machine.kg
    }
  }
  return rack
}

function limitHit(rack: Load, machine: Load, maxKw: number): RackLimit | undefined {
  if (rack.kw + machine.kw > maxKw + ROUNDING) return 'power'
  if (rack.units + machine.units > RACK.units) return 'space'
  if (rack.kg + machine.kg > RACK.maxKg) return 'weight'
  return undefined
}
