import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    lexing: 'A lexer turns characters into tokens, and the longest match wins.',
    'first-follow': 'FIRST and FOLLOW tell a parser which rule fits the next token.',
    'll-parsing': 'A top-down parser picks a rule before it has read the phrase.',
    'pratt-parsing': 'One number per operator replaces a grammar layer per precedence level.',
    'lr-parsing': 'A bottom-up parser picks a rule only after it has read the whole phrase.',
    cyk: 'Solving each substring once parses any context-free grammar in cubic time.',
  },
  formulas: [
    ['\\text{FIRST}(\\alpha) = \\{ a \\mid \\alpha \\Rightarrow^* a\\beta \\}', 'Terminals that can start a string derived from $\\alpha$'],
    [
      '\\text{FOLLOW}(A) = \\{ a \\mid S\\$ \\Rightarrow^* \\alpha A a \\beta \\}',
      'Terminals, or the end marker, that can come right after $A$',
    ],
    [
      'M[A, a] = A \\to \\alpha',
      'LL(1) entry if $a \\in \\text{FIRST}(\\alpha)$, or if $\\alpha \\Rightarrow^* \\varepsilon$ and $a \\in \\text{FOLLOW}(A)$',
    ],
    ["A \\to \\beta A', \\ \\ A' \\to \\alpha A' \\mid \\varepsilon", 'Replaces the left-recursive rule $A \\to A\\alpha \\mid \\beta$'],
    ['A \\to \\alpha \\cdot \\beta', 'LR item, with $\\alpha$ already seen and $\\beta$ still expected'],
    ['A \\to B\\,C \\quad\\text{or}\\quad A \\to a', 'The two rule shapes of Chomsky normal form'],
    [
      'B \\in T[i, k],\\ C \\in T[k{+}1, j]',
      'CYK puts $A$ in $T[i, j]$ if this holds for a rule $A \\to BC$ and a split $k$, where $T[i, j]$ covers tokens $i$ to $j$',
    ],
  ],
  terms: [
    ['Lexeme', 'The actual characters matched for a token'],
    ['Lookahead', 'The next tokens, which the parser peeks at without consuming them'],
    ['Nullable', 'Able to derive the empty string'],
    ['Recursive descent', 'A hand-written top-down parser with one function per nonterminal'],
    ['Binding power', 'How tightly an operator holds its operands'],
    ['Shift and reduce', 'Push the next token, or replace a finished right side by its nonterminal'],
    ['Conflict', 'A table cell with two or more actions'],
    ['Parse forest', 'A compact form of all parse trees of a string'],
  ],
  numbers: [
    ['LL and LR', 'O(n)'],
    ['CYK, grammar of size |G|', 'O(n³ |G|)'],
    ['Earley, worst case', 'O(n³)'],
    ['Earley, unambiguous grammar', 'O(n²)'],
    ['Earley, most LR grammars', 'O(n)'],
  ],
  rules: [
    'List keyword rules before the identifier rule, because the first rule wins a tie.',
    'Remove left recursion for LL parsers, and keep it for LR parsers.',
    'Left-factor rules that start with the same symbols before LL(1) parsing.',
    'Every LL(k) grammar is also LR(k), but not the other way round.',
    'Use Earley, GLR or CYK when the grammar is ambiguous.',
  ],
} satisfies Cheatsheet
