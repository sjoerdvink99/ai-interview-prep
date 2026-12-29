export interface Gpu {
  name: string
  memoryGB: number
  bandwidthTBs: number
  bf16TFLOPs: number
  fp8TFLOPs: number
  nvlinkGBs: number
  tdpW: number
}

export const GPUS: Gpu[] = [
  { name: 'A100', memoryGB: 80, bandwidthTBs: 2.0, bf16TFLOPs: 312, fp8TFLOPs: 312, nvlinkGBs: 600, tdpW: 400 },
  { name: 'H100', memoryGB: 80, bandwidthTBs: 3.35, bf16TFLOPs: 989, fp8TFLOPs: 1979, nvlinkGBs: 900, tdpW: 700 },
  { name: 'H200', memoryGB: 141, bandwidthTBs: 4.8, bf16TFLOPs: 989, fp8TFLOPs: 1979, nvlinkGBs: 900, tdpW: 700 },
  { name: 'B200', memoryGB: 180, bandwidthTBs: 8, bf16TFLOPs: 2250, fp8TFLOPs: 4500, nvlinkGBs: 1800, tdpW: 1000 },
]

export const H100 = GPUS[1]

export interface Model {
  name: string
  layers: number
  dModel: number
  heads: number
  kvHeads: number
  headDim: number
  dFF: number
  vocab: number
  params: number
}

export const MODELS: Model[] = [
  { name: '8B', layers: 32, dModel: 4096, heads: 32, kvHeads: 8, headDim: 128, dFF: 14336, vocab: 128256, params: 8.0e9 },
  { name: '70B', layers: 80, dModel: 8192, heads: 64, kvHeads: 8, headDim: 128, dFF: 28672, vocab: 128256, params: 70.6e9 },
]

export const kvBytesPerToken = (m: Model, bytes = 2) => 2 * m.layers * m.kvHeads * m.headDim * bytes

export const LINKS = { pcie5: 64, infiniband: 50 }

export const fmtBytes = (b: number) => {
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.min(units.length - 1, Math.max(0, Math.floor(Math.log10(Math.max(b, 1)) / 3)))
  return `${(b / 10 ** (3 * i)).toFixed(b / 10 ** (3 * i) < 10 ? 1 : 0)} ${units[i]}`
}
