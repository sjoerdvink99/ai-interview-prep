# Math for Interpretability: plan

A visual course on the math behind reading and steering neural networks. It starts with notation and ends with current research. Foundations of AI explains how the networks themselves work.

## Writing rules

- Every lesson has a figure to drag, and the figure carries the main idea.
- Write every formula out in words, and list its symbols in `notation`.
- Use `Callout` type `steer` to say why an idea matters for steering.
- Link to Foundations of AI instead of repeating it.

## Curriculum

| # | Module id | Title | Lesson ids |
| --- | --- | --- | --- |
| 0 | `notation` | Reading math | sets-and-functions · sums-and-products · exponentials-and-logarithms |
| 1 | `linear-algebra` | Linear algebra | vectors · dot-product · projection · matrices-as-maps · matrix-multiplication · span-basis-rank · determinant-and-inverse · eigenvectors · svd · pca |
| 2 | `calculus` | Calculus | derivatives · gradients · chain-rule · taylor-approximation · integrals |
| 3 | `probability` | Probability & information | random-variables · gaussian · bayes · entropy-and-kl |
| 4 | `dimensionality-reduction` | Dimensionality reduction & latent spaces | high-dimensional-geometry · random-projections · mds · t-sne · umap · distortions · interpolation · autoencoders |
| 5 | `steering` | Representations & steering | logit-lens · linear-representations · steering-vectors · directional-ablation · superposition · sparse-autoencoders |
| 6 | `beyond-language` | Beyond language models | attribution-and-feature-visualization · steering-diffusion-models · steering-rl-agents |
| 7 | `frontier` | Research frontier | activation-patching · attribution-patching · concept-erasure · representation-editing · sae-variants · circuit-tracing · feature-geometry |
