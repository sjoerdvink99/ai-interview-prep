import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'latency-metrics': 'Measure the first token, the gaps after it and the total, at p50 and p99.',
    'throughput-vs-latency': 'A larger batch gives more tokens in total and fewer tokens per second for each user.',
    'disaggregated-serving': 'Separate pools stop prefill from stalling decode, but the KV cache must cross the network.',
    'routing-and-autoscaling': 'Send a request to the replica that already holds its prefix, unless that replica is too busy.',
    'cost-per-token': 'Cost per token is the GPU price divided by the tokens made, so idle time is expensive.',
  },
  formulas: [
    ['\\text{TTFT} + (n-1)\\,\\text{TPOT}', 'End-to-end latency of $n$ output tokens'],
    ['\\bar{W} = \\frac{\\rho}{1-\\rho}\\,S', 'Average wait in a simple queue at load $\\rho$ with service time $S$'],
    [
      '\\max\\!\\left(\\frac{W + b\\,s\\,k}{\\beta},\\ \\frac{2Nb}{\\pi}\\right)',
      'Decode step time for $b$ sequences of $s$ tokens, with $W$ weight bytes and $k$ cache bytes per token',
    ],
    ['L = \\lambda W', 'Requests in the system, from arrival rate $\\lambda$ and time inside $W$'],
    ['X = n_p\\,k/\\beta_{\\text{net}}', 'Time to move the cache of $n_p$ prompt tokens over the network'],
    ['\\frac{h\\,n_{\\text{pre}}}{n_{\\text{pre}} + n_{\\text{new}}}', 'Prefill work saved at prefix hit rate $h$'],
    [
      '\\frac{10^6\\,g\\,c}{3600\\,\\tau\\,u}',
      'Dollars per million tokens for $g$ GPUs at $c$ dollars an hour, $\\tau$ tokens/s and utilization $u$',
    ],
  ],
  numbers: [
    ['Human reading speed', '4 to 7 tokens/s'],
    ['Average wait at 90% and 99% load', '9 and 99 service times'],
    ['8B at batch 1', '206 tokens/s'],
    ['8B at batch 128, per user and total', '67 and 8,520 tokens/s'],
    ['8B cache of 4,000 tokens over RDMA', '10.5 ms'],
    ['70B weights from local NVMe', 'about 20 s'],
    ['Cost per token at 25% utilization', '4 times the full-load cost'],
    ['8B output cost at $3 per GPU-hour, fully used', '$0.16 per million'],
  ],
  rules: [
    'Choose the batch size from the latency target, and let memory set the ceiling.',
    'Count goodput, the requests that met every target.',
    'Try chunked prefill before separate prefill and decode pools.',
    'Scale on queue length and KV cache use, because new replicas take minutes.',
    'Start on an API and self-host when volume is high and steady.',
  ],
} satisfies Cheatsheet
