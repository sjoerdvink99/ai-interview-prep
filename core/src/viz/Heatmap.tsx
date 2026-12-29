import { useMemo } from 'react'
import { cssColor } from '../lib/color'
import type { Vec } from '../lib/math'
import { useFrame } from './Plane'

interface HeatmapProps {
  value: (p: Vec) => number
  deps: unknown[]
  normalize?: boolean
  gamma?: number
  bands?: number
  color?: string
  floor?: number
  strength?: number
  res?: number
}

export function Heatmap({
  value,
  deps,
  normalize,
  gamma = 1,
  bands,
  color = '--c1',
  floor = 0.04,
  strength = 0.6,
  res = 160,
}: HeatmapProps) {
  const { sx, sy, x, y } = useFrame()
  const [x0, x1, y0, y1] = [...x, ...y]
  const href = useMemo(() => {
    const at = (k: number): Vec => [x0 + ((k % res) + 0.5) * ((x1 - x0) / res), y1 - (Math.floor(k / res) + 0.5) * ((y1 - y0) / res)]
    const values = Array.from({ length: res * res }, (_, k) => value(at(k)))
    const [lo, hi] = normalize ? [Math.min(...values), Math.max(...values)] : [0, 1]
    const [ink, base] = [cssColor(color), cssColor('--surface')]
    const canvas = Object.assign(document.createElement('canvas'), { width: res, height: res })
    const ctx = canvas.getContext('2d')!
    const image = ctx.createImageData(res, res)
    values.forEach((v, k) => {
      let t = Math.max(0, Math.min(1, (v - lo) / (hi - lo || 1))) ** gamma
      if (bands) t = Math.min(bands - 1, Math.floor(t * bands)) / (bands - 1)
      const mix = floor + strength * t
      ink.forEach((c, i) => (image.data[k * 4 + i] = Math.round(c * mix + base[i] * (1 - mix))))
      image.data[k * 4 + 3] = 255
    })
    ctx.putImageData(image, 0, 0)
    return canvas.toDataURL()
  }, [x0, x1, y0, y1, res, normalize, gamma, bands, color, floor, strength, ...deps])
  return <image href={href} x={sx(x0)} y={sy(y1)} width={sx(x1) - sx(x0)} height={sy(y0) - sy(y1)} preserveAspectRatio="none" />
}
