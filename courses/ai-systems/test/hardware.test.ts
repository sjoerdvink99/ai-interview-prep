import { expect, test } from 'bun:test'
import { fmtCount } from '@core/lib/math'
import { fmtBytes, GPUS, kvBytesPerToken, MODELS } from '../src/lib/hardware'

test('the cache grows by 128 KiB per token for 8B and 320 KiB for 70B', () => {
  expect(MODELS.map((model) => kvBytesPerToken(model) / 1024)).toEqual([128, 320])
})

test('head sizes add up to the model width', () => {
  for (const model of MODELS) expect(model.heads * model.headDim).toBe(model.dModel)
})

test('sizes and counts use the largest fitting unit', () => {
  expect(fmtBytes(0)).toBe('0.0 B')
  expect(fmtBytes(140e9)).toBe('140 GB')
  expect(fmtCount(70.6e9)).toBe('71B')
})

test('eight B200s match the DGX B200 datasheet', () => {
  const b200 = GPUS.find((gpu) => gpu.name === 'B200')!
  expect(8 * b200.memoryGB).toBe(1440)
  expect(8 * b200.bandwidthTBs).toBe(64)
  expect(8 * b200.nvlinkGBs).toBe(14_400)
  expect((8 * b200.fp8TFLOPs) / 1000).toBe(72 / 2)
})
