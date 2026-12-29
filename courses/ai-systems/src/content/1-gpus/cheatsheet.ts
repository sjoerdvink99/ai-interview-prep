import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'inside-a-gpu': 'A GPU hides slow memory by keeping many groups of threads ready to compute.',
    'memory-hierarchy': 'A fast kernel fetches a byte from HBM once and uses it many times.',
    roofline: 'The number of FLOPs per byte decides whether a kernel waits on memory or on math.',
    'number-formats': 'Exponent bits buy range and mantissa bits buy precision.',
    interconnects: 'GPUs in one server talk about 9 times faster than GPUs in different servers.',
  },
  formulas: [
    ['I = F/B', 'Arithmetic intensity, the FLOPs done per byte moved'],
    ['P = \\min(\\pi,\\ \\beta I)', 'Best throughput for peak compute $\\pi$ and memory bandwidth $\\beta$'],
    ['I^{*} = \\pi/\\beta', 'Ridge point, where memory and compute take equally long'],
    ['U = \\min\\!\\left(1,\\ \\tfrac{Wc}{c+s}\\right)', 'Busy share for $W$ warps that compute $c$ cycles and wait $s$ cycles'],
    ['h = 1 - 1/r', 'Share of reads from fast memory when each byte is used $r$ times'],
    ['\\varepsilon = 2^{-m}', 'Relative step of a format with $m$ mantissa bits'],
  ],
  numbers: [
    ['SMs on an H100', '132'],
    ['Threads in a warp', '32'],
    ['Fast memory on the chip', 'about 100 MB'],
    ['HBM on an H100', '80 GB at 3.35 TB/s'],
    ['Tensor cores in BF16 and FP8', '989 and 1,979 TFLOP/s'],
    ['Ridge point in BF16', '295 FLOPs per byte'],
    ['NVLink and InfiniBand line rate, one way', '450 and 50 GB/s'],
    ['NVLink speed a program sees, one way', 'about 370 GB/s'],
  ],
  rules: [
    'Elementwise operations are always memory-bound.',
    'Prefill is compute-bound, and decode at small batch is memory-bound.',
    'BF16 needs no loss scaling because it keeps the range of FP32.',
    'Keep FP32 master weights, because small updates vanish in BF16.',
    'Keep tensor parallelism inside the NVLink domain.',
  ],
} satisfies Cheatsheet
