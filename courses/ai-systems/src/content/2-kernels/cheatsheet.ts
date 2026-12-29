import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'cuda-programming-model': 'You write the work of one thread, and CUDA runs it for every element in independent blocks.',
    'tiled-matmul': 'With tiles of size T, every number fetched from memory is used T times.',
    'kernel-fusion': 'Fusing a chain of cheap operations removes the trips to HBM between them.',
    'flash-attention': 'A running max and a running sum give exact attention without storing the score matrix.',
    'compilers-and-graphs': 'Short kernels leave the GPU waiting on launches, so fuse them or replay them as one graph.',
  },
  formulas: [
    ['\\lceil n/B \\rceil', 'Blocks needed for $n$ elements with $B$ threads per block'],
    ['I = T/2', 'FLOPs per byte of a matmul in BF16 with $T \\times T$ tiles'],
    ['\\frac{T_m T_n}{T_m + T_n}', 'FLOPs per byte in BF16 with rectangular tiles'],
    ['2kS \\rightarrow 2S', 'Bytes moved by $k$ elementwise operations on $S$ bytes, before and after fusion'],
    ['nd + n^2 \\rightarrow n^2 d^2 / M', 'Order of HBM traffic per head before and after FlashAttention, with $M$ bytes of SRAM'],
    ['N \\max(t_{\\text{launch}},\\ t_{\\text{kernel}})', 'Step time of $N$ kernels in eager mode'],
    ['t_{\\text{launch}} + N\\,t_{\\text{kernel}}', 'Step time of $N$ kernels replayed as one CUDA graph'],
  ],
  numbers: [
    ['Most threads in a block', '1,024'],
    ['Memory sector', '32 bytes'],
    ['Useful bandwidth at stride 8 or more', '12.5%'],
    ['Shared memory per H100 SM', 'about 228 KB'],
    ['4096 × 4096 matmul, naive', '82 ms'],
    ['Same matmul with 128 × 128 tiles', '0.64 ms'],
    ['Same matmul at peak compute', '0.14 ms'],
    ['Score matrices of one 70B layer at 8k tokens', '8.6 GB'],
  ],
  rules: [
    'Make neighboring threads read neighboring bytes.',
    'Keep all threads of a warp on the same branch.',
    'Count bytes for elementwise chains, because bytes set their time.',
    'FlashAttention lowers HBM traffic and leaves the FLOPs the same.',
    'CUDA graphs need fixed shapes and fixed memory addresses.',
  ],
} satisfies Cheatsheet
