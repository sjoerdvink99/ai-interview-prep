export const current = (watts: number, volts: number) => watts / volts

export const wireLoss = (watts: number, volts: number, ohms: number) => current(watts, volts) ** 2 * ohms

export const phaseVoltage = (turn: number, phase: number) => Math.sin(2 * Math.PI * (turn - phase / 3))

export const phasePower = (turn: number, phases: number) =>
  Array.from({ length: phases }, (_, phase) => phaseVoltage(turn, phase) ** 2).reduce((sum, power) => sum + power, 0)
