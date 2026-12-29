# Self-Improving AI: plan

A visual course on AI systems that improve themselves, taught through the core papers of the field. The reader knows roughly what a language model and an agent are. Clarity comes before everything else.

The course follows one line. A system proposes a change, tests it, keeps what helps and repeats. The modules go from small changes to large ones, which are an answer, a memory, a prompt, the weights, the tasks and the code. Then come the limits and the question of how far this can go. One sentence returns in every module. A system can improve itself as far as its test can tell better from worse.

## Writing rules

- Use plain, short sentences. One idea per sentence. Define every term the first time it appears, in bold, in everyday words.
- No weasel words. No jargon where a plain word works. American English.
- No dashes or colons in the middle of a sentence. A colon is fine right before a list, table or formula.
- Take every empirical number from the original paper and link to it. Say so when a number is invented.
- Say what stays fixed in a system, and whether a result was measured on tasks that guided the search.
- Do not compare scores across papers. They use different tasks and models.
- Explain an idea once and link to it everywhere else. This holds inside the course and between courses.

## Lesson shape

1. An opening scene or question.
2. `## The idea in plain words` with one everyday comparison.
3. Two to four short sections. A figure sits right after the idea it shows, with a `try` callout that says what to do and what the reader will see.
4. A worked `example`, a common mistake (`warn`) and a hint `For your research` (`research`).
5. A `plain` callout that sums up the lesson in a few sentences.
6. `## Check yourself` with 3 questions.

`0-foundations/03-the-signal.mdx` is the model lesson.

## Papers

- `src/papers.ts` holds every paper once, with authors, year, title, venue, link and one sentence on what it gives the reader.
- `meta.papers` of a lesson lists ids from that file. They appear under the lesson and on the Core papers page.
- Link to arXiv when the paper is there, because it is free. Link to the DOI otherwise.
- `START_HERE` holds the few papers that a newcomer should read first.

## Visuals

- `Stepper` for something that happens in steps, `Flow` for the parts of a system, `Figure` with controls for a relation.
- `viz/parts.tsx` has `Chart`, a line chart with axes. `viz/Pages.tsx` shows a text that changes step by step.
- A figure computes its numbers. Calculations live in `src/lib` with tests in `test`. When a `try` callout names a number, recheck it after changing the calculation.
- The `viewBox` of a new drawing is at most 360 wide. Colors come from `C` only.

## Curriculum

| # | Module id | Title | Lesson ids |
| --- | --- | --- | --- |
| 0 | `foundations` | What self-improvement means | the-loop · old-ideas · the-signal · search-and-learn |
| 1 | `answers` | Improving one answer | fixing-a-draft · when-a-second-look-hurts · many-tries · searching-a-tree |
| 2 | `experience` | Learning from experience | learning-from-failure · building-skills · what-to-remember · a-growing-playbook |
| 3 | `prompts` | Improving the instructions | searching-for-a-prompt · evolving-prompts · optimizing-a-pipeline · designing-agents |
| 4 | `training` | Training on your own work | learning-from-your-own-answers · judging-yourself · trial-and-error · learning-while-working |
| 5 | `tasks` | Inventing your own tasks | writing-your-own-data · the-right-difficulty · playing-with-programs · never-running-out |
| 6 | `code` | Code that rewrites itself | evolving-programs · improving-the-improver · agents-that-rewrite-themselves · improving-how-you-improve · automated-research |
| 7 | `limits` | What goes wrong | reward-hacking · model-collapse · forgetting · is-the-gain-real |
| 8 | `takeoff` | How far can it go? | the-explosion-argument · what-slows-it-down · measuring-ai-research · keeping-control · open-questions |

## What other courses cover

- Planning, reflection inside one agent, retries with an imperfect check, and self-play in games are in Multi-Agent Systems.
- Fine-tuning, reinforcement learning and reasoning models are in Foundations of AI.
- LLM judges, reward hacking in evaluations, time horizons and comparing two models are in AI Evaluation.
- Alignment methods, scheming and control are in AI Safety & Regulation.

## How the curriculum was chosen

The order from context to harness to model follows the MIT course. The papers are those that courses, the workshop and the surveys below share, the older papers they build on, and work from 2026 that tests their claims.

- [Stanford CS329A, Self-Improving AI Agents](https://cs329a.stanford.edu/), autumn 2025
- [MIT MAS.S62, AI for AI](https://mit-mi.github.io/how2ai-course/fall2026/schedule/), fall 2026
- [ICLR 2026 workshop on AI with Recursive Self-Improvement](https://recursive-workshop.github.io/)
- [Gao et al. (2025), survey of self-evolving agents](https://arxiv.org/abs/2507.21046)
- [Ren et al. (2026), survey of recursive self-improvement](https://arxiv.org/abs/2607.13104)

Recheck in 2027 the METR numbers in `measuring-ai-research` and the audit numbers in `is-the-gain-real` and `open-questions`, because this work is new.
