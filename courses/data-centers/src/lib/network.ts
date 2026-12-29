export const SPINES = 4
export const LEAVES = 4

export const workingSpines = (spineUp: readonly boolean[]) => spineUp.flatMap((up, spine) => (up ? [spine] : []))

export const pathsBetween = (spineUp: readonly boolean[], fromUp: boolean, toUp: boolean) => (fromUp && toUp ? workingSpines(spineUp) : [])

export function uplinkShare(servers: number, serverGbps: number, uplinks: number, uplinkGbps: number) {
  const down = servers * serverGbps
  const up = uplinks * uplinkGbps
  return { down, up, ratio: down / up, perServer: Math.min(serverGbps, up / servers) }
}

export const transferSeconds = (gigabytes: number, gbps: number) => (gigabytes * 8) / gbps
