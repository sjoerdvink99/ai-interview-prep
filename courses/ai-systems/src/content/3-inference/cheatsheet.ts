import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'prefill-and-decode':
      'Prefill reads the prompt in parallel and waits on math, while decode writes one token at a time and waits on memory.',
    'kv-cache': 'Keeping past keys and values saves compute, and their size limits how many users fit.',
    batching: 'Many sequences share one read of the weights, and continuous batching keeps the batch full.',
    'paged-attention': 'Small fixed-size blocks avoid reserving memory for output that never comes.',
    'prefix-caching': 'Prompts that start with the same tokens can share the same KV cache.',
    'speculative-decoding': 'A cheap draft guesses several tokens and the large model checks them in one pass.',
  },
  formulas: [
    ['t_{\\text{prefill}} \\approx 2Nn/\\pi', 'Prefill time for $n$ prompt tokens, $N$ parameters and peak compute $\\pi$'],
    ['t_{\\text{decode}} \\approx W/\\beta', 'Decode step at batch 1 for $W$ bytes of weights and bandwidth $\\beta$'],
    [
      't_{\\text{step}} \\approx (W + b\\,s\\,\\kappa)/\\beta',
      'Decode step for $b$ sequences of $s$ tokens, with $\\kappa$ cache bytes per token',
    ],
    ['\\text{TTFT} + m \\cdot \\text{TPOT}', 'Approximate latency of a reply of $m$ tokens'],
    ['2L\\,h_{kv}\\,d_h \\cdot \\text{bytes}', 'KV cache per token for $L$ layers and $h_{kv}$ heads of width $d_h$'],
    ['\\lceil s/B \\rceil', 'Cache blocks for $s$ tokens with $B$ tokens per block'],
    [
      '\\frac{1-\\alpha^{k+1}}{(1-\\alpha)(1+kc)}',
      'Speculative speedup for $k$ drafts, acceptance rate $\\alpha$ and relative draft cost $c$',
    ],
  ],
  numbers: [
    ['8B prefill of 2,048 tokens on an H100', '33 ms'],
    ['8B decode step at batch 1', '4.8 ms'],
    ['8B KV cache per token', '131 KB'],
    ['70B KV cache per token', '328 KB'],
    ['70B cache for one 128k context', '43 GB'],
    ['8B tokens/s at batch 1 and 64', '206 and 6,460'],
    ['Cache block size in the vLLM paper', '16 tokens'],
    ['Speedup with α = 0.8, k = 4, c = 0.05', '2.8×'],
  ],
  rules: [
    'Put stable content first, because one changed token invalidates the cache after it.',
    'Send each chat back to the replica that holds its cache.',
    'Split long prompts into chunks so they do not stall other users.',
    'KV cache memory caps the batch size.',
    'Speculative decoding helps most at small batch sizes.',
  ],
} satisfies Cheatsheet
