export const AIR_OXYGEN = 20.9

export const gasShare = (oxygen: number) => 1 - oxygen / AIR_OXYGEN

export const inertGasVolume = (room: number, oxygen: number) => room * Math.log(AIR_OXYGEN / oxygen)

export type Response = 'nothing' | 'gas' | 'water'

export type CellState = 'cool' | 'burning' | 'burnt'

export const CELLS = 6
export const SPREAD_MINUTES = 2
export const RESPONSE_MINUTE = 3

export function cellState(cell: number, minute: number, response: Response): CellState {
  const start = cell * SPREAD_MINUTES
  if (minute < start || (response === 'water' && start > RESPONSE_MINUTE)) return 'cool'
  return minute < start + SPREAD_MINUTES ? 'burning' : 'burnt'
}

export const cellsLost = (minute: number, response: Response) =>
  Array.from({ length: CELLS }, (_, cell) => cellState(cell, minute, response)).filter((state) => state !== 'cool').length
