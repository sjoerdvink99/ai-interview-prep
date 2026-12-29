# Multi-Agent Systems: plan

A visual course on AI agents, alone and together. The reader is a computer science PhD student who works on AI and has no background in game theory or reinforcement learning. Clarity comes before everything else.

The course follows one line. First one agent, then a team that works for you, then agents that want different things, then agents that learn, and at the end the work of running them for real.

## Writing rules

- Use plain, short sentences. One idea per sentence. Define every term the first time it appears, in bold, in everyday words.
- No weasel words. No jargon where a plain word works. American English.
- No dashes or colons in the middle of a sentence. A colon is fine right before a list, table or formula.
- Take every empirical number from the original source, link to it and date it. Say so when a number is invented.
- One formula per lesson at most, unless the lesson is about the calculation. Say it in words first.
- Explain an idea once and link to it everywhere else. This holds inside the course and between courses.

## Lesson shape

1. An opening question or small scene.
2. `## The idea in plain words` with one everyday comparison.
3. Two to four short sections. A figure sits right after the idea it shows, with a `try` callout that says what to do and what the reader will see.
4. A worked `example`, a `research` callout with a source, and a common mistake (`warn`).
5. A `plain` callout that sums up the lesson in a few sentences.
6. `## Check yourself` with 3 or 4 questions.

`2-coordination/01-splitting-the-work.mdx` is the model lesson. Modules 0, 1 and 6 came from AI Systems Engineering and keep their `interview` and `prod` callouts.

## Visuals

- `Stepper` for something that happens in steps, `Flow` for a chain, `Figure` with controls for a relation, `Plane` and `Bars` for charts.
- `@core/viz/drawing` has the agent, the arrow and the text of the drawings.
- A figure computes its numbers. Calculations live in `src/lib` with tests in `test`.
- The `viewBox` of a new drawing is at most 360 wide, so that text stays readable on a phone. Colors come from `C` only. Agents are aqua, the lead is violet, trouble is rose, cost is amber. In games, one player is blue and the other orange.

## Curriculum

| # | Module id | Title | Lesson ids |
| --- | --- | --- | --- |
| 0 | `agents` | One agent | the-agent-loop · tool-use · context-engineering · retrieval · planning-and-reflection · compounding-errors |
| 1 | `multi-agent` | Teams of agents | architectures · when-teams-help · communication-and-handoffs · collisions · failure-modes · collusion |
| 2 | `coordination` | Working together | splitting-the-work · assigning-tasks · agent-protocols |
| 3 | `games` | Games between agents | games-and-payoffs · nash-equilibrium · repeated-games · the-commons |
| 4 | `group-decisions` | Deciding as a group | voting · majority-and-debate · auctions · sharing-the-reward |
| 5 | `learning` | Learning together | learning-together · self-play · team-rewards · emergent-behavior |
| 6 | `production` | Agents in production | reliability-engineering · evaluating-agents · cost-control · prompt-injection-and-sandboxing |

## What other courses cover

- Statistics of evals, judges and agent benchmarks are in AI Evaluation. `evaluating-agents` covers only what is special about a team.
- Reinforcement learning for one agent is in Foundations of AI.
- Races between countries, alignment and oversight by people are in AI Safety & Regulation.
- The KV cache, serving and the price of a token are in AI Systems Engineering.

## How the curriculum was chosen

University courses on this topic come in two kinds. The newer ones treat teams of language models, and the older ones treat game theory, group decisions and learning. This course has both.

- [Stanford CS329Z](https://cs329z.stanford.edu/) on single and multi-agent designs, orchestration, handoffs, A2A and why teams fail
- [Linköping TDDE13](https://www.ida.liu.se/~TDDE13/) on game theory, cooperative games, learning, agentic AI and agent security
- [MIT 6.7980](https://www.mit.edu/~6.7980/) on equilibria, learning in games and mechanism design
- [Athabasca COMP 667](https://www.athabascau.ca/syllabi/comp/comp667.html) on social choice, mechanism design, sharing resources and coalitions
- [Brno AGS](https://www.fit.vut.cz/study/course/302429/.en) on protocols, negotiation, voting, coalitions and learning
- Shoham and Leyton-Brown, [Multiagent Systems](http://www.masfoundations.org/), and Albrecht, Christianos and Schäfer, [Multi-Agent Reinforcement Learning](https://www.marl-book.com)

Left out on purpose are formal logics of belief, proofs about how hard equilibria are to compute, and agent platforms from before language models.

## Main sources

- [Towards a Science of Scaling Agent Systems](https://arxiv.org/abs/2512.08296), version 3 of April 2026. Earlier versions have other numbers.
- [Why Do Multi-Agent LLM Systems Fail?](https://arxiv.org/abs/2503.13657)
- [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system) and [Don't Build Multi-Agents](https://cognition.com/blog/dont-build-multi-agents)
- [A2A specification](https://a2a-protocol.org/latest/specification/), version 1.0 of March 2026, with [patch release 1.0.1](https://github.com/a2aproject/A2A/releases) of May 2026
- [GovSim](https://arxiv.org/abs/2404.16698) and [Algorithmic Collusion by Large Language Models](https://arxiv.org/abs/2404.00806)
- [Multiagent debate](https://arxiv.org/abs/2305.14325) and [Generative Agents](https://arxiv.org/abs/2304.03442)
- [Emergent tool use](https://arxiv.org/abs/1909.07528), [Other-Play](https://arxiv.org/abs/2003.02979) and [value decomposition](https://arxiv.org/abs/1706.05296)
