export const LAYERS = [
  { name: 'fence', minutes: 1 },
  { name: 'front door', minutes: 3 },
  { name: 'hall door', minutes: 4 },
  { name: 'rack', minutes: 2 },
] as const

export type Layer = (typeof LAYERS)[number]['name']

export const TOTAL_MINUTES = LAYERS.reduce((sum, layer) => sum + layer.minutes, 0)

export const reachedAt = (name: Layer) =>
  LAYERS.slice(
    0,
    LAYERS.findIndex((layer) => layer.name === name),
  ).reduce((sum, layer) => sum + layer.minutes, 0)

export const timeLeft = (alarm: Layer) => TOTAL_MINUTES - reachedAt(alarm)
