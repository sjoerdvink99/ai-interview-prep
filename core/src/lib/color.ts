export function cssColor(name: string) {
  const ctx = document.createElement('canvas').getContext('2d')!
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  const hex = String(ctx.fillStyle)
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
}
