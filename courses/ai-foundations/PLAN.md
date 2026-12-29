# Foundations of AI: plan

A visual course on the basics of AI. Transformers get the most room, and classic models, convolutions, recurrent networks, diffusion and reinforcement learning are covered too. Clarity comes before everything else.

## Writing rules

- Use plain, short sentences. Define every term before using it. No weasel words and no jargon where a plain word works.
- No dashes or colons in the middle of a sentence. American English.
- Every lesson follows the same order. Opening, `## The idea in plain words` with an everyday comparison, a figure with a `try` callout, the details, a worked `example`, a common mistake (`warn`), a one-paragraph summary (`plain`), a link to practice (`real`), and 3 to 5 questions.
- The figure carries the main idea. Its numbers are computed with `src/lib`. Say so when data is invented.
- Take empirical numbers from the original paper.
- Link to other courses instead of repeating them. Math for Interpretability has the math, steering and the logit lens. AI Systems Engineering has serving, the KV cache, mixture of experts, agents and retrieval. AI Safety & Regulation has alignment. AI Evaluation has benchmarks.

## Curriculum

| # | Module id | Title | Lesson ids |
| --- | --- | --- | --- |
| 0 | `big-picture` | The big picture | what-is-ai · learning-from-examples · classic-models |
| 1 | `neural-networks` | Neural networks | the-neuron · activation-functions · mlps · softmax · backpropagation |
| 2 | `training` | Training | gradient-descent · optimizers · going-deeper · overfitting |
| 3 | `structure` | Networks with structure | convolutions · recurrent-networks · connection-patterns |
| 4 | `language` | Language as data | predicting-the-next-word · tokenization · embeddings · generating-text |
| 5 | `transformers` | Transformers | attention · multi-head-attention · position · residual-stream · layernorm · unembedding · the-whole-transformer · transformer-families |
| 6 | `beyond-text` | Beyond text | images-as-tokens · contrastive-learning · diffusion-models |
| 7 | `language-models` | From transformer to assistant | pretraining · scaling-laws · in-context-learning · fine-tuning · reinforcement-learning · reasoning-models · why-models-make-things-up |

## Main sources

- [Stanford CME 295](https://cme295.stanford.edu/syllabus/), [CS336](https://cs336.stanford.edu/) and [CS231n](https://cs231n.stanford.edu/schedule.html)
- [MIT 6.S191](https://introtodeeplearning.com/), [Understanding Deep Learning](https://github.com/udlbook/udlbook) and [Neural Networks: Zero to Hero](https://karpathy.ai/zero-to-hero.html)
- [Attention Is All You Need](https://arxiv.org/abs/1706.03762), [RoPE](https://arxiv.org/abs/2104.09864) and [ResNet](https://arxiv.org/abs/1512.03385)
- [Vision transformer](https://arxiv.org/abs/2010.11929), [CLIP](https://arxiv.org/abs/2103.00020), [DDPM](https://arxiv.org/abs/2006.11239) and [latent diffusion](https://arxiv.org/abs/2112.10752)
- [Chinchilla](https://arxiv.org/abs/2203.15556) and its [replication](https://arxiv.org/abs/2404.10102), which gives the constants of the scaling figure
- [GPT-3](https://arxiv.org/abs/2005.14165), [LoRA](https://arxiv.org/abs/2106.09685), [DPO](https://arxiv.org/abs/2305.18290) and [the role of demonstrations](https://arxiv.org/abs/2202.12837)
- [Chain of thought](https://arxiv.org/abs/2201.11903), [self-consistency](https://arxiv.org/abs/2203.11171) and [DeepSeek-R1](https://arxiv.org/abs/2501.12948)
- [Why language models hallucinate](https://arxiv.org/abs/2509.04664)
