import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'what-is-a-dsl': 'A DSL says less than a general language, so tools can check and explain more.',
    'building-a-dsl': 'A small language needs a grammar, an AST, a parser and an interpreter.',
    'parsing-in-practice': 'The same-looking grammar can mean different things in different tools.',
    'grammars-for-ai': 'A parser can stop a language model from ever writing invalid syntax.',
  },
  formulas: [
    ['\\text{program} ::= \\{\\, \\text{command} \\,\\}', 'A program is zero or more commands'],
    [
      '\\llbracket \\textsf{repeat}\\ n\\ [c] \\rrbracket = \\llbracket c \\rrbracket^n',
      'Repeating block $c$ means running it $n$ times, where $\\llbracket c \\rrbracket$ is the meaning of $c$',
    ],
    ['e_1 \\,/\\, e_2', 'PEG ordered choice, which tries $e_2$ only if $e_1$ fails'],
    ['\\&e, \\quad !e', 'PEG checks that $e$ does or does not match next, without consuming input'],
    ['wu \\in L', '$w$ is a viable prefix of $L$ if some continuation $u$ makes this true'],
    ['\\{\\, t \\mid wt \\text{ is a viable prefix of } L \\,\\}', 'The set $\\text{allowed}(w)$ of tokens $t$ that may follow output $w$'],
    [
      "p'(t \\mid w) \\propto p(t \\mid w) \\cdot [\\, t \\in \\text{allowed}(w) \\,]",
      'Masked model probability, where the bracket is 1 if $t$ is allowed and 0 if not',
    ],
  ],
  terms: [
    ['External DSL', 'A DSL with its own syntax and its own parser'],
    ['Internal DSL', 'A library in a host language that reads like a small language'],
    ['Closeness of mapping', 'How directly a notation matches the concepts of its domain'],
    ['PEG', 'A grammar that describes a fixed recognition procedure with ordered choice'],
    ['Packrat parsing', 'Running a PEG with stored results, which takes linear time'],
    ['Parser combinator', 'A function that joins small parsers into bigger ones'],
    ['Incremental parser', 'A parser that is fed piece by piece and knows what may come next'],
    ['Masking', 'Setting the probability of forbidden tokens to zero'],
  ],
  rules: [
    'Let users define their own commands, so the vocabulary can grow.',
    'In a PEG, put longer alternatives first.',
    'Test a grammar with strings it must accept and strings it must reject.',
    'Let the model stop only when the output is a complete sentence of the grammar.',
    'Valid syntax can still have the wrong meaning, so add types and other semantic checks.',
  ],
} satisfies Cheatsheet
