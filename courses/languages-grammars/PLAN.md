# Languages & Compilers: plan

A visual path from "what is a string?" to designing your own domain-specific language. Each lesson pairs one interactive figure with the formal notation a researcher meets in papers, and states its goals up front.

The angle is **representations for human–AI interaction**, not linguistics. Grammars, automata and type systems are tools for *designing formalisms*. They set out what a system may say, what a user can express, and what an AI's output is guaranteed to look like. Each lesson closes with a *Representations lens* callout that makes this link explicit.

## Sources the sequence follows

- Sipser, *Introduction to the Theory of Computation* (3rd ed.): the order used by MIT 18.404J and most theory-of-computation courses. It runs from automata and regular expressions to the pumping lemma, then context-free grammars, pushdown automata and the Chomsky hierarchy.
- Aho, Lam, Sethi & Ullman, *Compilers: Principles, Techniques, and Tools* (the Dragon Book), and Stanford CS143. These cover lexing, top-down (LL) and bottom-up (LR) parsing, syntax-directed translation, semantic analysis and code generation.
- Nystrom, *Crafting Interpreters*: scanning, how precedence is encoded in a grammar, and Pratt parsing.
- Pierce, *Types and Programming Languages*: inference rules, operational semantics and typing judgements.
- Fowler, *Domain-Specific Languages*, and Ford (2004) on PEGs: internal versus external DSLs, and parsing expression grammars.

## Design principles

1. **Picture first, notation second, then both together.** A figure introduces each concept. The formal definition comes next, read aloud in words, and the figure's readouts then use that same notation.
2. **One running example per module.** For example, $a^n b^n$ appears in modules 1–3, and one small expression language runs through modules 4–5.
3. **Everything executable.** Each automaton, grammar, parser and compiler in the figures is real code running in the page, so you can type your own input.
4. **Representations lens.** Every concept is tied back to building formalisms people and models share: structured output, DSLs as inspectable intermediate representations, and types as guarantees.
5. **Plain words first.** Each lesson opens with an *In plain words* summary and lists its key terms, which are collected in a site-wide glossary.
6. **Notation index.** Every symbol is collected in one searchable table with how to read it aloud.

## Modules

### 0 · Foundations: strings, languages, definitions
| # | Lesson | Figure | Notation |
|---|---|---|---|
| 0.1 | The big picture | Type a command and follow it from text to words, tree, meaning and action | formal vs natural language, syntax vs semantics |
| 0.2 | Sets and notation | Venn diagram over the numbers 1–12 with ∪, ∩, ∖ and complement | ∈, ⊆, ∪, ∩, ∖, ∅, set-builder notation, tuples, A × B |
| 0.3 | Alphabets and strings | Build strings from an alphabet and see Σ* listed by length | Σ, w, \|w\|, ε, Σ*, Σ⁺, w^R, uv, wⁿ |
| 0.4 | Languages and their operations | Pick two languages, apply ∪, ·, *, and see which strings are in the result | L ⊆ Σ*, L₁∪L₂, L₁L₂, L*, ∅ vs {ε} |
| 0.5 | Reading formal definitions | Click each part of the tuple M = (Q, Σ, δ, q₀, F) to highlight it in the diagram | tuples, δ: Q×Σ→Q, ⇒, ⇒*, set-builder notation |

### 1 · Regular languages
| # | Lesson | Figure | Notation |
|---|---|---|---|
| 1.1 | Deterministic finite automata | Step a DFA through your input on a tape | δ, δ̂, L(M), accept/reject |
| 1.2 | Nondeterminism | Watch an NFA track a set of active states, including ε-moves | δ: Q×Σ_ε→P(Q), ε-closure E(·) |
| 1.3 | Subset construction | Build the equivalent DFA one subset at a time | P(Q), states as sets |
| 1.4 | Regular expressions | Type a regex, test strings, and see its Thompson NFA | R₁\|R₂, R₁R₂, R*, L(R) |
| 1.5 | Limits: the pumping lemma | Play the pumping game against aⁿbⁿ | ∀∃ quantifier structure, s = xyz, xyⁱz |

### 2 · Context-free grammars
| # | Lesson | Figure | Notation |
|---|---|---|---|
| 2.1 | Grammars | Edit a grammar and see its V, Σ, R, S and the shortest strings it generates | G = (V, Σ, R, S), A → α |
| 2.2 | Derivations | Expand nonterminals by hand while the tree grows alongside | ⇒, ⇒*, ⇒_lm, sentential form |
| 2.3 | Parse trees | Compare leftmost and rightmost derivations that build the same tree | yield, L(G) = {w ∈ Σ* \| S ⇒* w} |
| 2.4 | Ambiguity | See every parse tree of `a + b * c`, then remove the ambiguity | ambiguous grammar, precedence levels |
| 2.5 | BNF, EBNF and railroad diagrams | Write EBNF and see a railroad diagram and the equivalent BNF | ::=, \|, [ ], { }, ⟨nonterminal⟩ |
| 2.6 | Pushdown automata | Watch the stack grow and shrink on aⁿbⁿ and on palindromes | (Q, Σ, Γ, δ, q₀, F), a, X → Y |
| 2.7 | Turing machines and decidability | Step through a Turing machine; see the diagonal argument behind the halting problem | δ(q, a) = (q′, b, R), decidable, semi-decidable, Rice's theorem |
| 2.8 | The Chomsky hierarchy | Click a language to see its class, grammar form and machine | Type 0–3, ⊊ |

### 3 · Parsing
| # | Lesson | Figure | Notation |
|---|---|---|---|
| 3.1 | Lexical analysis | Tokenize source code with maximal munch versus first match | token, lexeme, ⟨type, value⟩ |
| 3.2 | FIRST and FOLLOW | Watch the sets reach a fixpoint round by round | FIRST(α), FOLLOW(A), nullable, $ |
| 3.3 | LL(1) and recursive descent | Trace a table-driven parser: stack, input, action | M[A, a], LL(k) |
| 3.4 | Precedence, associativity and Pratt parsing | Set operator binding powers and see the tree change | binding power, left/right assoc |
| 3.5 | LR parsing (shift–reduce) | Step through an SLR parse and its item sets | A → α·β, shift/reduce, handles |
| 3.6 | Chart parsing: CYK | Fill the CYK triangle cell by cell | CNF, A → BC, T[i, j], O(n³\|G\|) |

### 4 · Meaning
| # | Lesson | Figure | Notation |
|---|---|---|---|
| 4.1 | Abstract syntax trees | Toggle between the concrete parse tree and the AST | CST vs AST, abstract grammar |
| 4.2 | Scope and binding | Click a variable to find its binder, with shadowing | free/bound, FV(e), environments σ |
| 4.3 | Operational semantics | See the big-step evaluation derivation as a proof tree | ⟨e, σ⟩ ⇓ v, inference rules |
| 4.4 | Type systems | Build a typing derivation and see where it fails | Γ ⊢ e : τ, soundness |

### 5 · Compilation
| # | Lesson | Figure | Notation |
|---|---|---|---|
| 5.1 | The compiler pipeline | Follow one program from source to tokens, AST, types, code and value | front end / middle / back end |
| 5.2 | Stack machines and code generation | Step through the bytecode and watch the stack | ⟦e⟧ (compilation scheme), IR |
| 5.3 | Optimization | Toggle constant folding and dead-branch elimination | semantics preservation ⟦opt(e)⟧ = ⟦e⟧ |

### 6 · Domain-specific languages
| # | Lesson | Figure | Notation |
|---|---|---|---|
| 6.1 | What makes a DSL | Run a tiny query language over a table | internal vs external DSL |
| 6.2 | Building a DSL end to end | A turtle-graphics language: grammar, AST and drawing | the full pipeline, applied |
| 6.3 | Parsing in practice | PEG ordered choice versus CFG choice; parser generators | e₁ / e₂, &, ! |
| 6.4 | Grammars as interfaces for AI | Grammar-constrained decoding: at each step see which tokens the grammar allows next (Earley) | viable prefix, allowed(w) ⊆ Σ, JSON Schema → CFG |

## Conventions

- Grammars use the text format `S -> a S b | ε`. Left-hand sides are nonterminals and every other symbol is a terminal.
- The engines in `src/lib/` are real parsers, automata and compilers. Figures run them, and `test/` covers them.
- Nonterminals are blue, terminals orange, accepted green, rejected red and the current step violet.
- `Callout` types are `idea`, `note`, `warn`, `formal` and `lens`. Use `lens` for the link to human-AI interaction.
