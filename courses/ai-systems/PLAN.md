# AI Systems Engineering: plan

A visual curriculum on how AI runs in practice, for readers preparing for ML infrastructure and inference interviews. It sits one level above the `ai-foundations` curriculum (which covers how transformers work): here the transformer is a given, and the question is how to run it fast, cheaply and reliably, on one GPU or thousands.

## Principles

- **Visual first.** Every lesson has at least one interactive figure, and the figure carries the main idea. The prose explains what to look at.
- **Numbers, worked by hand.** Interviews reward napkin math. Every quantitative lesson works one example end to end with real hardware and model numbers from `src/lib/hardware.ts`, so the same H100 and the same 70B model appear everywhere.
- **Interview-ready.** Every lesson has an `interview` callout: the question as it is usually asked, and what a strong answer contains. Most also have a `prod` callout: how the idea shows up in real systems in late 2026 (vLLM, SGLang, TensorRT-LLM, PyTorch FSDP2, Megatron). Claims are conservative and never tied to unverifiable version numbers.
- **Checkable.** Goals at the top, questions with hidden answers, a checkpoint at the bottom, progress saved in `progress.json`.

## Site structure

| Route | Purpose |
|---|---|
| `/` | Hero and module grid |
| `/notation` | Every symbol and formula, searchable, linked to its lesson |
| `/learn/<module>/<lesson>` | Lessons |
| `/cheatsheet/<module>` | One page per module with key ideas, formulas, numbers and rules of thumb |

## Curriculum

| # | Module id | Lessons |
|---|---|---|
| 0 | `napkin-math` | units-and-prefixes · latency-and-bandwidth · counting-parameters · counting-flops · counting-memory |
| 1 | `gpus` | inside-a-gpu · memory-hierarchy · roofline · number-formats · interconnects |
| 2 | `kernels` | cuda-programming-model · tiled-matmul · kernel-fusion · flash-attention · compilers-and-graphs |
| 3 | `inference` | prefill-and-decode · kv-cache · batching · paged-attention · prefix-caching · speculative-decoding |
| 4 | `compression` | quantization-basics · llm-quantization · attention-variants · mixture-of-experts · distillation-and-pruning |
| 5 | `distributed` | data-parallelism · collectives · zero-and-fsdp · tensor-parallelism · pipeline-parallelism · parallelism-planning |
| 6 | `serving` | latency-metrics · throughput-vs-latency · disaggregated-serving · routing-and-autoscaling · cost-per-token |
| 7 | `interview` | serve-a-70b-model · design-a-coding-agent · debug-a-slow-training-run |

### What each lesson must land

**0 Napkin math**
- `units-and-prefixes`: reference for every unit in the course; bits vs bytes, prefixes, GB vs GiB, time, amounts vs speeds; a converter with written-out steps.
- `latency-and-bandwidth`: time = latency + bytes/bandwidth; the ladder from register to cross-datacenter; reading GB/s vs Gb/s.
- `counting-parameters`: params per layer ≈ 12d² (4d² attention, 8d² MLP, adjusted for GQA and SwiGLU 3·d·d_ff); embeddings; verify 8B and 70B.
- `counting-flops`: 2 FLOPs per parameter per token forward, 6N per token for training; attention term 2·n·d per layer; training compute C ≈ 6ND and a Chinchilla-style budget.
- `counting-memory`: inference = weights + KV cache + activations; training = 16 bytes/param for mixed-precision Adam plus activations; activation checkpointing.

**1 GPUs**
- `inside-a-gpu`: SMs, warps of 32, SIMT, tensor cores vs CUDA cores, occupancy, why GPUs hide latency with parallelism instead of caches.
- `memory-hierarchy`: registers, shared memory/L1, L2, HBM, host memory; sizes and bandwidths; data reuse is the whole game.
- `roofline`: arithmetic intensity, ridge point, memory- vs compute-bound; matmul intensity grows with batch, decode at batch 1 is memory-bound.
- `number-formats`: FP32, TF32, BF16, FP16, FP8 (E4M3/E5M2), FP4/NVFP4, INT8/INT4; range vs precision; why BF16 won training.
- `interconnects`: NVLink/NVSwitch within a node, PCIe, InfiniBand/RoCE between nodes; NVL72-style racks; topology decides parallelism.

**2 Kernels & compilers**
- `cuda-programming-model`: grid, block, thread; memory coalescing; a kernel launch; warp divergence.
- `tiled-matmul`: naive vs tiled; reuse factor = tile size; shared memory; why tensor cores need tiles.
- `kernel-fusion`: elementwise chains are memory-bound; fusing removes round trips to HBM; bytes saved.
- `flash-attention`: the n² score matrix never leaves SRAM; online softmax with running max and sum; IO complexity.
- `compilers-and-graphs`: eager vs graph mode, torch.compile, Triton, CUDA graphs and launch overhead.

**3 Inference**
- `prefill-and-decode`: prefill is compute-bound and parallel over the prompt, decode is memory-bound and sequential; TTFT vs TPOT.
- `kv-cache`: what is cached and why; size formula 2·L·h_kv·d_h·bytes per token; 70B at 128k context.
- `batching`: static vs continuous (iteration-level) batching; chunked prefill; utilization timeline.
- `paged-attention`: fragmentation with contiguous allocation; blocks and block tables like virtual memory; copy-on-write sharing.
- `prefix-caching`: shared system prompts and multi-turn chats; radix tree of prefixes; hit rate and eviction.
- `speculative-decoding`: draft and verify; acceptance rate α; expected tokens per step (1−α^{k+1})/(1−α); EAGLE/Medusa/MTP variants.

**4 Making models smaller**
- `quantization-basics`: absmax and zero-point, scale, rounding error; per-tensor vs per-channel vs per-group.
- `llm-quantization`: weight-only (GPTQ, AWQ) vs weight+activation (SmoothQuant, FP8); outlier channels; memory-bound speedup ≈ bytes saved.
- `attention-variants`: MHA, MQA, GQA, MLA; KV bytes per token for each; sliding-window attention.
- `mixture-of-experts`: router, top-k, total vs active params; load balancing; expert parallelism and all-to-all.
- `distillation-and-pruning`: soft targets with temperature, KL loss; unstructured vs 2:4 structured sparsity.

**5 Distributed training**
- `data-parallelism`: replicate, split batch, all-reduce gradients; overlap with backward; gradient accumulation.
- `collectives`: broadcast, reduce, all-reduce, all-gather, reduce-scatter, all-to-all; ring all-reduce costs 2(p−1)/p · bytes; NCCL.
- `zero-and-fsdp`: ZeRO-1/2/3 memory per GPU; FSDP gather-compute-free; communication 1.5× DP.
- `tensor-parallelism`: column and row splits of the MLP; one all-reduce per block forward; keep inside NVLink.
- `pipeline-parallelism`: stages, micro-batches, bubble fraction (p−1)/(m+p−1); 1F1B; interleaving.
- `parallelism-planning`: 3D/4D parallelism (DP×TP×PP plus context/sequence parallelism); fitting a 70B training run on 64 H100s; MFU.

**6 Serving systems**
- `latency-metrics`: TTFT, TPOT/ITL, end-to-end latency, throughput, p50 vs p99, goodput under an SLO.
- `throughput-vs-latency`: batch size trades per-user speed for total throughput; the knee; Little’s law.
- `disaggregated-serving`: separate prefill and decode pools; KV transfer cost; when it pays off and when it does not.
- `routing-and-autoscaling`: load balancing, KV-cache-aware and prefix-aware routing, autoscaling and cold starts, LoRA multiplexing.
- `cost-per-token`: $/GPU-hour → tokens/s → $/million tokens; input vs output pricing; self-host vs API break-even.

**7 Interview playbook**
- `serve-a-70b-model`: end-to-end: requirements → memory → GPU count → parallelism → batching → throughput → cost → failure modes.
- `design-a-coding-agent`: requirements → loop → tools → context → sandbox → multi-agent or not → evals → cost.
- `debug-a-slow-training-run`: MFU gap; profile; data loader, communication, memory, stragglers; a checklist.

## Conventions

- Lessons: `src/content/<n>-<module-id>/<nn>-<slug>.mdx`, exporting `meta = { title, summary, goals, notation }`. `notation` rows are `[tex, read aloud, meaning]`.
- Components available in every lesson without import: `Callout` (`idea`, `plain`, `try`, `interview`, `prod`, `note`, `warn`), `Question`, `Answer`, `Breakdown`, `M`.
- Figures: one file per figure in `src/viz/<module-id>/`, built on `Figure`, `Slider`, `Readout`, `Segmented`, `Toggle`, `Formula`, `Divider`, `ControlLabel` (`@core/viz/Figure`), `Plane`, `Dot`, `Arrow`, `Path`, `Label`, `Handle`, `Segment` (`@core/viz/Plane`) and `Bars` (`@core/viz/Bars`), or plain SVG with a `viewBox`.
- Hardware and model numbers come from `src/lib/hardware.ts`. Helpers in `@core/lib/math`.
- Colors: theme variables only (`C.blue`, `C.orange`, `C.aqua`, `C.violet`, `C.rose`, `C.amber`, `C.ink`, `C.muted`, `C.faint`), so figures work in light and dark mode. Fixed meanings: compute blue, memory orange, communication violet, agents and tools aqua, failure rose, cost amber.
- No comments in code. No new dependencies.
- Cross-link lessons with `[text](#/learn/<module-id>/<slug>)`.

Agents, multi-agent systems and agents in production moved to their own course in `../multi-agent-systems` (Dec 2026).
