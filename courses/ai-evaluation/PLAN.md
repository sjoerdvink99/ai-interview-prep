# AI Evaluation: plan

A visual course on how to measure what AI can and cannot do. The reader has a computer science background and wants a researcher's command of the topic. Clarity comes before everything else.

## Writing rules

- Use plain, short sentences. Define every term before using it. No weasel words and no jargon where a plain word works.
- No dashes or colons in the middle of a sentence. American English.
- Every lesson follows the same order. Opening question, `## The idea in plain words` with an everyday comparison, `## See it` with a figure and a `try` callout, the details, a worked `example` with real numbers, a common mistake (`warn`), advice for researchers (`research`), and 3 to 5 questions.
- The figure carries the main idea. Its numbers are computed, not drawn. Say so when data is invented.
- Take every empirical number from the original source and link to it. Date anything that changes.
- Link to AI Safety and AI Systems Engineering instead of repeating them.

## Curriculum

| # | Module id | Title | Lesson ids |
| --- | --- | --- | --- |
| 0 | `foundations` | What a score means | what-evaluation-is-for · anatomy-of-an-eval · from-score-to-claim · a-short-history-of-benchmarks |
| 1 | `building` | Building a benchmark | defining-the-skill · writing-and-sampling-items · choosing-a-metric · prompts-and-settings · human-baselines |
| 2 | `validity` | Validity | types-of-validity · shortcuts · contamination · saturation-and-gaming · auditing-gsm8k |
| 3 | `statistics` | Statistics for evals | error-bars · grouped-questions · comparing-two-models · how-many-questions · reliability · generalizability-theory |
| 4 | `models` | Statistical models of ability | the-response-matrix · the-rasch-model · two-and-three-parameter-models · fitting-the-models · factor-models · bradley-terry-and-elo · adaptive-testing · unfair-items · predicting-results |
| 5 | `judges` | Judges and leaderboards | human-raters · llm-judges · correcting-a-judge · how-leaderboards-mislead |
| 6 | `agents` | Evaluating agents | tasks-and-environments · grading-outcomes-and-steps · repeated-runs-and-cost · reward-hacking · time-horizons |
| 7 | `limits` | What AI can and cannot do | uneven-abilities · eliciting-full-ability · models-that-know-they-are-tested · predicting-new-tasks |
| 8 | `real-world` | People and the real world | benchmark-versus-usefulness · human-ai-teams · randomized-studies · monitoring-after-release |
| 9 | `research` | Doing the research | designing-your-own-eval · error-analysis · reading-an-eval-paper · open-problems |

Figures compute their numbers with `src/lib/stats.ts` and draw with `src/viz/Chart.tsx` and the shared parts in `core/src/viz/`. Notation follows the Stanford textbook. Ability is θ, difficulty is β, models are rows and items are columns.

## Main sources

- Stanford CS321M, [AI Measurement Science](https://web.stanford.edu/class/cs321m), and its [textbook](https://aimsbook.org/) by Truong and Koyejo (2026). The textbook is licensed CC BY-NC, so explain ideas in our own words.
- [CME 295](https://cme295.stanford.edu/syllabus/), lecture on LLM evaluation
- [Measuring what Matters](https://arxiv.org/abs/2511.04703) on validity
- [Adding Error Bars to Evals](https://arxiv.org/abs/2411.00640) on statistics
- [The Leaderboard Illusion](https://arxiv.org/abs/2504.20879) and [reporting LLM judge results](https://arxiv.org/abs/2511.21140) on judges
- [SWE-Bench Pro Verified](https://arxiv.org/abs/2609.08149) and [METR on time horizons](https://metr.org/notes/2026-01-22-time-horizon-limitations/) on agents
- [EvalDetectBench](https://arxiv.org/abs/2609.01611) on models that know they are tested
- [METR developer trial](https://arxiv.org/abs/2507.09089) on real-world use
