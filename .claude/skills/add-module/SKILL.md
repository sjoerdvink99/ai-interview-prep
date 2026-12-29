---
name: add-module
description: Add a module or lesson to one of the courses (Foundations of AI, Math for Interpretability, AI Systems Engineering, Multi-Agent Systems, Data Centers, AI Safety & Regulation, Languages & Compilers, AI Evaluation, Human-AI Interaction, Self-Improving AI). Use when the user asks to add, extend, or write a module, lesson, topic, chapter or questions for a course in this repository.
---

# Add a module or lesson to a course

The site is one Vite app. Every course lives in its own folder under `courses/`; its lessons are MDX files under `courses/<course>/src/content/`. The build-time catalog (`core/build/catalog.ts`) discovers modules and lessons from the file system and validates them. Nothing needs registering by hand.

## 1. Orient

1. Pick the course id: `ai-foundations`, `interpretability`, `ai-systems`, `multi-agent-systems`, `data-centers`, `ai-safety`, `languages-grammars`, `ai-evaluation`, `human-ai-interaction`, `self-improving-ai`.
2. Read the course's `PLAN.md`: it defines the voice, the lesson shape, the callout types and the conventions for dates, balance and sources.
3. Read two existing lessons from the module closest in spirit to the new one, plus one figure in `src/viz/`, and match them. Check `src/pages/LessonPage.tsx` for the components available without import.
4. Decide the module id and the lesson ids (kebab-case). Ids become URLs and progress keys: once a lesson exists, never rename its module folder id or its lesson id, or its progress is lost. Changing the numeric prefixes (reordering) is safe.

## 2. Scaffold

Run from the repository root:

```sh
bun run new module <course> <module-id> --title "Module title" --blurb "One sentence on what the module gives you." --lessons first-lesson,second-lesson
bun run new lesson <course> <module-id> <lesson-id> --title "Lesson title"
```

This creates `src/content/<n>-<module-id>/module.json` and numbered `<nn>-<lesson-id>.mdx` stubs. A new module also gets a `cheatsheet.ts` stub. Every stub contains `TODO` placeholders, and `bun test` fails until all are replaced.

## 3. Write each lesson

A lesson is `export const meta = { title, summary, goals, ... }` followed by MDX content.

- `title`: short and concrete. `summary`: one sentence shown under the title.
- `goals`: 3–5 observable abilities, each starting with a verb ("Compute…", "Explain why…", "Say…"). They form the checkpoint the learner ticks; completing all of them completes the lesson.
- Course-specific meta: `notation` (ai-foundations, interpretability, ai-systems, multi-agent-systems, data-centers, languages-grammars), `terms` (multi-agent-systems, data-centers, ai-safety, ai-evaluation, languages-grammars, human-ai-interaction, self-improving-ai), `papers` (human-ai-interaction, self-improving-ai, ids from `src/papers.ts`).
- Visual first: at least one interactive figure in `src/viz/<module-id>/<Name>Viz.tsx`, imported at the top of the MDX. Build it from the parts in `core/src/viz/` (`Figure`, `Plane`, `Bars`), and mirror the structure of an existing figure.
- Use the course's callouts exactly as its PLAN.md prescribes (e.g. `example`, `warn` and `research` in ai-evaluation, `example`, `warn` and `real` in ai-foundations, `steer` in interpretability, `interview` and `prod` in ai-systems, `example`, `warn` and `research` in multi-agent-systems, human-ai-interaction and self-improving-ai).
- Link to earlier lessons with `[text](#/learn/<module-id>/<lesson-id>)`.
- Link every paper, report, law or benchmark at its first mention, and name the origin of a method, such as `[Srivastava et al., 2014](https://jmlr.org/papers/v15/srivastava14a.html)`. Check that each address leads to the intended work. External links open in a new tab by themselves.
- Never claim events after the knowledge cutoff; date anything that changes ("as of late 2026").

### Questions

Write 3–5 `<Question>` blocks per lesson, each with an `<Answer>`, at the end under `## Check yourself`:

- One idea per question. Split compound questions.
- Answerable in under 30 seconds. The answer starts with the direct answer, then one sentence of why.
- Prefer why, how and application over trivia. Include at least one that applies the idea to a new case.

## 4. Update the cheatsheet

Every module has a `cheatsheet.ts` next to its `module.json`, typed by `core/src/cheatsheet.ts`. `new module` creates a stub. After `new lesson`, add the lesson's idea by hand. `bun test` fails when a cheatsheet is missing or out of step.

- `ideas`: one short sentence per lesson, keyed by lesson id, in lesson order.
- `formulas`, `terms` and `numbers`: at least one of the three, at most 8 entries each.
- `rules`: 1 to 5 rules of thumb.
- Write symbols in formula descriptions as `$tex$`, and define every symbol. Everything else is plain text.
- Take every claim and number from the lessons.

## 5. Keep the docs in sync

- Add the module (id, title, lesson slugs) to the curriculum table in the course's `PLAN.md`.
- If the course has reference data (`lib/events.ts`, `lib/systems.ts`, `lib/jurisdictions.ts`, glossary terms), update it alongside the lesson.

## 6. Verify

```sh
bun run check
```

This type-checks, runs the tests (catalog validation, no leftover `TODO`, progress), and builds. Then open `http://localhost:5200/courses/<course>/#/learn/<module-id>/<lesson-id>` with `bun dev` running, interact with the figure, and confirm the lesson appears in the course sidebar and on the dashboard.

## Rules

- No comments in code.
- Follow the existing file and naming patterns; do not add per-course copies of anything in `core/`.
- Catalog errors name the file and the problem (missing `module.json`, gap in module prefixes, bad file name, empty goals, a `<Question>` without `<Answer>`): fix the content rather than the validator.
