import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'quantization-basics': 'The largest value in a group sets the grid step, so outliers cause most of the error.',
    'llm-quantization': 'Quantized weights save bytes for decode, and quantized activations also save FLOPs for prefill.',
    'attention-variants': 'Sharing or compressing keys and values makes the KV cache much smaller.',
    'mixture-of-experts': 'Each token uses a few experts, but memory has to hold all of them.',
    'distillation-and-pruning': 'A student learns from the full output distribution of its teacher, and pruning removes parts of a model.',
  },
  formulas: [
    ['s = \\max|x| \\,/\\, (2^{b-1}-1)', 'Scale of symmetric b-bit quantization'],
    ['q = \\mathrm{round}(x/s),\\ \\ \\hat{x} = s\\,q', 'Stored integer and the value it stands for'],
    ['|x - \\hat{x}| \\le s/2', 'Largest rounding error'],
    ['s_j = \\max|X_j|^{\\alpha} \\,/\\, \\max|W_j|^{1-\\alpha}', 'SmoothQuant scale for channel $j$, with strength $\\alpha$'],
    ['2L\\,h_{kv}\\,d_h \\cdot \\text{bytes}', 'KV cache per token for $L$ layers and $h_{kv}$ heads of width $d_h$'],
    ['N_{\\text{active}} = N_{\\text{shared}} + k\\,N_{\\text{expert}}', 'Parameters used per token with $k$ experts'],
    ['N_{\\text{total}} = N_{\\text{shared}} + E\\,N_{\\text{expert}}', 'Parameters stored with $E$ experts'],
  ],
  numbers: [
    ['70B weights in BF16, FP8 and INT4', '141, 71 and 36 GB'],
    ['INT4 with one FP16 scale per 128 weights', '4.125 bits'],
    ['70B KV per token with MHA', '2.62 MB'],
    ['70B KV per token with GQA', '328 KB'],
    ['70B-shaped KV per token with MLA', '92 KB'],
    ['Mixtral 8×7B, total and active', '46.7B and 12.9B'],
    ['DeepSeek-V3, total and active', '671B and 37B'],
    ['Matmul gain from 2:4 sparsity', 'up to 2×'],
  ],
  rules: [
    'Use INT4 weights for small batches, and FP8 weights and activations for high throughput.',
    'Size the KV cache with KV heads, not query heads.',
    'Savings of a mixture of experts in decode shrink as the batch grows.',
    'Removing scattered weights usually gives no speedup on a GPU.',
    'Test a quantized model on your own task, because averages hide regressions.',
  ],
} satisfies Cheatsheet
