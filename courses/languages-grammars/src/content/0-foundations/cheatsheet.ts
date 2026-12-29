import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'big-picture': 'A formal language gives up flexibility so that a machine can check every sentence.',
    sets: 'A set states what is allowed, without order or repetition.',
    'alphabets-and-strings': 'There are infinitely many strings over an alphabet, but each one is finite.',
    languages: 'A language is any set of strings, and small languages combine into large ones.',
    'reading-definitions': 'For each part of a tuple, ask whether it is a set, an element or a function.',
  },
  formulas: [
    ['\\{\\, x \\mid P(x) \\,\\}', 'The set of all $x$ for which condition $P$ holds'],
    ['A \\times B', 'All pairs $(a, b)$ with $a \\in A$ and $b \\in B$'],
    ['\\Sigma^* = \\bigcup_{k \\ge 0} \\Sigma^k', 'All strings over alphabet $\\Sigma$, where $\\Sigma^k$ holds those of length $k$'],
    ['|\\Sigma^k| = |\\Sigma|^k', 'Number of strings of length $k$'],
    ['L_1 L_2 = \\{ xy \\mid x \\in L_1,\\ y \\in L_2 \\}', 'Concatenation of two languages'],
    ['L^* = \\bigcup_{k \\ge 0} L^k', 'Zero or more strings from $L$ glued together, with $L^0 = \\{\\varepsilon\\}$'],
    ['\\alpha \\Rightarrow^* \\beta', '$\\alpha$ rewrites to $\\beta$ in zero or more steps'],
    ['\\frac{P_1 \\quad P_2}{C}', 'Inference rule, if $P_1$ and $P_2$ hold then $C$ holds'],
  ],
  terms: [
    ['Syntax', 'The form of a sentence, meaning which symbols may appear and in what order'],
    ['Semantics', 'The meaning of a sentence, or what happens when you run it'],
    ['Alphabet', 'A finite, non-empty set of symbols'],
    ['String', 'A finite sequence of symbols from an alphabet'],
    ['Language', 'Any set of strings over an alphabet, finite or infinite'],
    ['Recognition problem', 'Deciding for any given string whether it is in a language'],
    ['Regular operations', 'Union, concatenation and star'],
    ['Power set', 'The set of all subsets of a set, 2ⁿ of them for n elements'],
  ],
  rules: [
    'Curly braces mean a set without order, and round brackets mean a tuple with order.',
    'The empty string, the empty set and the set holding the empty string are three different things.',
    'The star of a language always contains the empty string.',
    'Concatenating any language with the empty set gives the empty set.',
    'Choose the alphabet first, because it decides what can be said at all.',
  ],
} satisfies Cheatsheet
