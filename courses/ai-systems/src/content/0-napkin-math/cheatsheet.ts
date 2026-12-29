import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'units-and-prefixes': 'Time is an amount divided by a speed, once the units match.',
    'latency-and-bandwidth': 'Small messages wait on latency and large messages wait on bandwidth.',
    'counting-parameters': 'A layer holds about 12d² parameters, one third in attention and two thirds in the MLP.',
    'counting-flops': 'Running a model costs 2 FLOPs per parameter per token, and training costs 6.',
    'counting-memory': 'Serving holds weights and a growing KV cache, while training adds gradients, optimizer state and activations.',
  },
  formulas: [
    ['t = \\alpha + n/\\beta', 'Time to move $n$ bytes with latency $\\alpha$ and bandwidth $\\beta$'],
    ['N \\approx 12Ld^2 + Vd', 'Parameters for $L$ layers, width $d$ and vocabulary $V$'],
    ['2N + 2Lnd', 'Forward FLOPs per token at context length $n$'],
    ['C \\approx 6ND', 'Training FLOPs for $D$ tokens'],
    ['m_{kv} = 2L\\,h_{kv}\\,d_h\\,b', 'KV cache bytes per token, with KV heads of width $d_h$ and $b$ bytes per value'],
    ['M \\approx N b_w + nB\\,m_{kv}', 'Serving memory for $B$ sequences of $n$ tokens, with $b_w$ bytes per weight'],
    ['16N', 'Training bytes for weights, gradients and Adam state, before activations'],
  ],
  numbers: [
    ['H100 compute in BF16', '989 TFLOP/s'],
    ['H100 memory', '80 GB at 3.35 TB/s'],
    ['NVLink on an H100, one way', '450 GB/s'],
    ['InfiniBand NDR', '400 Gb/s = 50 GB/s'],
    ['70B weights in BF16', '141 GB'],
    ['70B KV cache per token', '0.33 MB'],
    ['70B training state', '1.13 TB'],
    ['Share of peak in Llama 3 405B training', '38 to 43%'],
  ],
  rules: [
    'Divide network speeds by 8 to go from bits to bytes.',
    'The slowest link on the path sets the time of a large transfer.',
    'Quantizing the weights does not shrink the KV cache.',
    'Activation checkpointing cuts activation memory 17× for 33% more compute.',
    'For a fixed training budget, the lowest loss comes at about 20 tokens per parameter.',
  ],
} satisfies Cheatsheet
