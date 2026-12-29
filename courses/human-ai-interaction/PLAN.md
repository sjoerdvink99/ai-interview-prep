# Human-AI Interaction: plan

A visual course on how people and AI work together, taught through the core papers of the field. The reader is a researcher or designer who works with AI and has not followed a course on this topic. Clarity comes before everything else.

The course follows one line. First the old arguments that still shape every product. Then design, trust and explanations. Then teams, language models and the social side. At the end what AI does to people, and how to do research on all this.

## Writing rules

- Use plain, short sentences. One idea per sentence. Define every term the first time it appears, in bold, in everyday words.
- No weasel words. No jargon where a plain word works. American English.
- No dashes or colons in the middle of a sentence. A colon is fine right before a list, table or formula.
- Take every empirical number from the original paper and link to it. Say so when a number is invented.
- Say what a study can and cannot show. A survey is not an experiment, and a result that could be chance is not a finding.
- Explain an idea once and link to it everywhere else. This holds inside the course and between courses.

## Lesson shape

1. An opening scene or question.
2. `## The idea in plain words` with one everyday comparison.
3. Two to four short sections. A figure sits right after the idea it shows, with a `try` callout that says what to do and what the reader will see.
4. A worked `example`, a common mistake (`warn`) and a hint `For your research` (`research`).
5. A `plain` callout that sums up the lesson in a few sentences.
6. `## Check yourself` with 3 questions.

`2-trust/04-measuring-reliance.mdx` is the model lesson.

## Papers

- `src/papers.ts` holds every paper once, with authors, year, title, venue, link and one sentence on what it gives the reader.
- `meta.papers` of a lesson lists ids from that file. They appear under the lesson and on the Core papers page, grouped by the module that uses them first.
- Link to arXiv when the paper is there, because it is free. Link to the DOI otherwise. The year is that of the published version.
- Use the numbers of the published version. They can differ from the preprint.
- `START_HERE` holds the few papers that a newcomer should read first.

## Visuals

- `Stepper` for something that happens in steps, `Figure` with controls for a relation, `Plane` and `Bars` for charts.
- `viz/parts.tsx` has the person and the text panel. `@core/viz/drawing` has the agent and the arrow.
- A figure computes its numbers. Calculations live in `src/lib` with tests in `test`. Results of studies are copied from the paper and named in the caption.
- The `viewBox` of a new drawing is at most 360 wide. Colors come from `C` only. The person is violet, the AI is blue or aqua, a mistake is rose.

## Curriculum

| # | Module id | Title | Lesson ids |
| --- | --- | --- | --- |
| 0 | `foundations` | Where the field comes from | replace-or-assist · the-two-gulfs · agents-or-direct-manipulation · mixed-initiative · levels-of-automation |
| 1 | `design` | Designing for AI | why-ai-is-hard-to-design · guidelines · mental-models · which-errors-hurt · learning-from-people |
| 2 | `trust` | Trust and reliance | ironies-of-automation · calibrated-trust · algorithm-aversion · measuring-reliance · showing-uncertainty · making-people-think |
| 3 | `explanations` | Explanations | what-people-ask-for · kinds-of-explanations · do-explanations-help · explanations-you-can-check |
| 4 | `teams` | People and AI as a team | where-the-gain-comes-from · learning-to-defer · common-ground · working-with-agents |
| 5 | `language-models` | Working with language models | why-prompting-is-hard · the-gulf-of-envisioning · beyond-the-chat-box · shared-representations · writing-with-ai · programming-with-ai |
| 6 | `social` | AI as a social partner | computers-as-social-actors · sycophancy · persuasion · companions |
| 7 | `effects` | What AI does to people | productivity · thinking-and-learning · creativity-and-sameness · whose-values |
| 8 | `research` | Doing the research | kinds-of-contributions · wizard-of-oz · measuring-experience · designing-a-user-study · evaluating-a-system · simulated-participants |

## What other courses cover

- Statistics of evaluations, team accuracy and randomized trials are in AI Evaluation.
- Oversight by law, automation bias in regulation and alignment methods are in AI Safety & Regulation.
- How agents work inside is in Multi-Agent Systems.
- How language models are trained is in Foundations of AI.

## How the curriculum was chosen

The modules follow the topics that current university courses share. The papers are those that these courses assign, plus recent work that changed a conclusion.

- [University of Washington CSE 599H](https://idl.uw.edu/human-ai-interaction-course/26sp/), spring 2026
- [Stanford CS 329X](https://web.stanford.edu/class/cs329x/), fall 2026
- [Georgia Tech Human-AI Interaction](https://tail.cc.gatech.edu/teaching/human-ai-interaction), spring 2026
- [Cornell Human-AI Interaction Design](https://designai.cis.cornell.edu/courses/HAIdesign/schedule/)
- [University of Waterloo CS 889](https://cs.uwaterloo.ca/sites/default/files/uploads/documents/2025-w25-cs889.pdf), winter 2025
- [Worcester Polytechnic Institute CS 525](https://users.wpi.edu/~esolovey/courses/CS525-S26/syllabus.html), spring 2026
- [University of Washington CSE 481L](https://courses.cs.washington.edu/courses/cse481l/25sp/calendar), spring 2025

Left out on purpose are robots, driving, accessibility and health as separate topics. Each deserves a course of its own.
