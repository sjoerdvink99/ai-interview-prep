import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    grammars: 'A rule that mentions itself is what lets a grammar describe nesting.',
    derivations: 'A derivation proves, rule by rule, that a string belongs to the language.',
    'parse-trees': 'A parse tree is a derivation with the order of steps removed.',
    ambiguity: 'A string with two parse trees has two possible meanings.',
    'bnf-ebnf': 'EBNF adds shortcuts to BNF but no expressive power.',
    'pushdown-automata': 'Adding a stack to an NFA gives exactly the context-free languages.',
    'turing-machines': 'No program can decide for every program whether it halts.',
    'chomsky-hierarchy': 'The more a class of languages can express, the less you can check about it.',
  },
  formulas: [
    ['G = (V, \\Sigma, R, S)', 'Context-free grammar with nonterminals $V$, terminals $\\Sigma$, rules $R$ and start symbol $S$'],
    ['\\alpha A \\gamma \\Rightarrow \\alpha \\beta \\gamma', 'One derivation step with the rule $A \\to \\beta$'],
    ['L(G) = \\{ w \\in \\Sigma^* \\mid S \\Rightarrow^* w \\}', 'All terminal strings that $S$ derives in zero or more steps'],
    ['S \\to a\\,S\\,b \\mid \\varepsilon', 'Grammar for $a^n b^n$, which no finite automaton recognizes'],
    ['\\{x\\} \\ \\leadsto\\ H \\to x\\,H \\mid \\varepsilon', 'EBNF repetition rewritten in BNF with a helper nonterminal $H$'],
    ['a, X \\to Y', 'PDA move that reads $a$, pops $X$ and pushes $Y$'],
    ["\\delta(q, a) = (q', b, R)", "Turing machine move from $q$ on $a$, which writes $b$, moves right and enters $q'$"],
    [
      '\\mathcal{L}_3 \\subsetneq \\mathcal{L}_2 \\subsetneq \\mathcal{L}_1 \\subsetneq \\mathcal{L}_0',
      'Regular, context-free, context-sensitive and recursively enumerable languages',
    ],
  ],
  terms: [
    ['Terminal', 'A symbol that appears in the finished strings'],
    ['Nonterminal', 'A placeholder for a kind of phrase that must be rewritten away'],
    ['Ambiguous grammar', 'A grammar in which some string has two or more parse trees'],
    ['Inherently ambiguous', 'Describes a language for which every grammar is ambiguous'],
    ['Decidable', 'Some program always halts with the correct yes or no'],
    ['Semi-decidable', 'Some program halts on every yes but may run forever on a no'],
    ['Linear-bounded automaton', 'A Turing machine that uses only the tape its input occupies'],
  ],
  numbers: [
    ['Membership test, regular language', 'O(n)'],
    ['Membership test, context-free language', 'O(n³)'],
  ],
  rules: [
    'Give each precedence level its own nonterminal to remove ambiguity from expressions.',
    'Left recursion makes an operator group to the left.',
    'No program can decide for every context-free grammar whether it is ambiguous.',
    'Nondeterministic PDAs recognize more languages than deterministic ones.',
    'Restrict the language when you need guarantees about what its programs do.',
  ],
} satisfies Cheatsheet
