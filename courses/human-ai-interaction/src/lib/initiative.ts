export interface Utilities {
  helpWanted: number
  helpUnwanted: number
  missedNeed: number
  quietAndFine: number
}

export type Action = 'act' | 'ask' | 'wait'

export const expectedAct = (p: number, u: Utilities) => p * u.helpWanted + (1 - p) * u.helpUnwanted

export const expectedWait = (p: number, u: Utilities) => p * u.missedNeed + (1 - p) * u.quietAndFine

export const expectedAsk = (p: number, u: Utilities, costOfAsking: number) => p * u.helpWanted + (1 - p) * u.quietAndFine - costOfAsking

export function actThreshold(u: Utilities) {
  const loss = u.quietAndFine - u.helpUnwanted
  const gain = u.helpWanted - u.missedNeed
  return loss / (loss + gain)
}

export function bestAction(p: number, u: Utilities, costOfAsking: number): Action {
  const values: Record<Action, number> = {
    wait: expectedWait(p, u),
    ask: expectedAsk(p, u, costOfAsking),
    act: expectedAct(p, u),
  }
  return (Object.keys(values) as Action[]).reduce((best, action) => (values[action] > values[best] ? action : best))
}
