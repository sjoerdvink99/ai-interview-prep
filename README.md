# AI Interview Prep

Ten visual, interactive courses that prepare you for AI interviews. You learn by moving figures around, working examples by hand and testing yourself with questions. The site runs on your own computer and keeps your progress in a file.

![A lesson on the roofline model with an interactive figure](docs/lesson.png)

## Start

You need [Bun](https://bun.sh).

```sh
git clone https://github.com/sjoerdvink99/ai-interview-prep.git
cd ai-interview-prep
bun install
bun dev
```

Then open http://localhost:5200.

## Courses

| Course | What you learn |
| --- | --- |
| Foundations of AI | How AI works, from fitting a line to chat assistants |
| Math for Interpretability | The math for reading and steering what a model does inside |
| AI Systems Engineering | GPUs, inference, serving and training at scale, with interview questions |
| Multi-Agent Systems | How AI agents work alone, in teams, and against each other |
| Data Centers | How the buildings behind AI are powered, cooled, run and built |
| AI Safety & Regulation | What can go wrong, how models are made safe, and the laws that govern them |
| Languages & Compilers | Formal languages, grammars, parsing and how compilers work |
| AI Evaluation | How to measure what AI can do, and what a score lets you claim |
| Human-AI Interaction | How people and AI work together, taught through the core papers of the field |
| Self-Improving AI | How AI systems improve their own answers, prompts, weights and code, taught through the core papers of the field |

New to AI? Start with Foundations of AI. For an engineering interview, continue with AI Systems Engineering, which ends with an interview playbook. Every module has a one-page cheatsheet for the day before.

## Progress

Tick every goal of a lesson to complete it. Your progress is saved in `progress.json` in the project folder. Git ignores this file, so copy it if you want a backup.

## Contributing

Corrections and new lessons are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
