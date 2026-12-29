import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'data-parallelism': 'Every GPU holds the full model, works on its own data and averages the gradients.',
    collectives: 'A ring all-reduce sends about twice the buffer per GPU, however many GPUs there are.',
    'zero-and-fsdp': 'Each GPU stores one slice of the training state and borrows the rest when it needs it.',
    'tensor-parallelism': 'Every layer is split across GPUs, which saves memory but communicates constantly.',
    'pipeline-parallelism': 'Each GPU runs a block of layers, and micro-batches flow through like an assembly line.',
    'parallelism-planning': 'Real runs combine all of these, chosen with a few memory and bandwidth checks.',
  },
  formulas: [
    ['B_{\\text{global}} = b \\cdot k \\cdot p', 'Global batch from micro-batch $b$, $k$ accumulation steps and $p$ replicas'],
    [
      '2(p-1)\\alpha + 2\\tfrac{p-1}{p}\\tfrac{S}{\\beta}',
      'Ring all-reduce time for $S$ bytes on $p$ GPUs, with latency $\\alpha$ and bandwidth $\\beta$',
    ],
    ['4\\Psi + 12\\Psi/N', 'ZeRO-1 bytes per GPU for $\\Psi$ parameters on $N$ GPUs'],
    ['16\\Psi/N', 'ZeRO-3 and FSDP bytes per GPU'],
    ['2\\tfrac{t-1}{t} \\cdot 2Td', 'Bytes sent per tensor-parallel all-reduce, for $T$ tokens of width $d$ on $t$ GPUs'],
    ['\\frac{p-1}{m+p-1}', 'Idle share of a pipeline with $p$ stages and $m$ micro-batches'],
    ['N_{\\text{GPU}} = t \\cdot p \\cdot d', 'GPUs from tensor, pipeline and data degrees'],
    [
      '\\text{MFU} = \\frac{6\\Psi \\cdot \\text{tokens/s}}{N_{\\text{GPU}}\\,\\pi}',
      'Share of peak compute $\\pi$ spent on useful model FLOPs',
    ],
  ],
  numbers: [
    ['70B training state', '1,130 GB'],
    ['Same state per GPU with ZeRO-3 on 64 GPUs', '17.6 GB'],
    ['ZeRO-3 traffic compared with plain DP', '1.5×'],
    ['8B gradient all-reduce on 8 GPUs, NVLink', '62 ms'],
    ['70B layer, 8-way TP traffic on NVLink', '0.52 ms'],
    ['Same traffic on InfiniBand', '4.7 ms'],
    ['Pipeline idle time, p = 4, m = 8 and 32', '27% and 8.6%'],
    ['MFU of large dense BF16 runs on H100s', '38 to 48%'],
  ],
  rules: [
    'Use tensor parallelism inside a node, pipelines across nodes and data parallelism for the rest.',
    'Use at least 4 micro-batches per pipeline stage.',
    'FSDP does not shard activations, so add checkpointing when they do not fit.',
    'Overlap the gradient all-reduce with the backward pass.',
    'The 1F1B schedule caps stored activations at p micro-batches.',
  ],
} satisfies Cheatsheet
