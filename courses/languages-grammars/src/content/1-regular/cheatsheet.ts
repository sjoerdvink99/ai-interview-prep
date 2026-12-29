import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    dfa: 'The current state is the only memory a DFA has.',
    nondeterminism: 'An NFA follows every choice at once and accepts if any branch accepts.',
    'subset-construction': 'Each DFA state stands for the set of states the NFA could be in.',
    'regular-expressions': 'Regular expressions, NFAs and DFAs describe exactly the same languages.',
    'pumping-lemma': 'A machine with finitely many states must loop on long strings, so it cannot count.',
  },
  formulas: [
    [
      'M = (Q, \\Sigma, \\delta, q_0, F)',
      'DFA with states $Q$, alphabet $\\Sigma$, transitions $\\delta$, start $q_0$ and accept states $F$',
    ],
    ['\\delta : Q \\times \\Sigma \\to Q', 'DFA transitions, exactly one next state per state and symbol'],
    [
      '\\delta : Q \\times \\Sigma_\\varepsilon \\to \\mathcal{P}(Q)',
      'NFA transitions to a set of states, where $\\Sigma_\\varepsilon = \\Sigma \\cup \\{\\varepsilon\\}$',
    ],
    [
      'L(M) = \\{ w \\mid \\hat\\delta(q_0, w) \\in F \\}',
      'Strings $M$ accepts, where $\\hat\\delta(q_0, w)$ is the state after reading $w$',
    ],
    [
      '\\delta_D(S, a) = E\\big(\\bigcup_{q \\in S} \\delta(q, a)\\big)',
      'Subset construction step from set $S$ on $a$, where $E$ is the ε-closure',
    ],
    ['|Q_D| \\le 2^{|Q|}', 'Most states a DFA needs for an NFA with states $Q$'],
    ['R^+ = RR^*, \\quad R? = R \\mid \\varepsilon', 'Regex shorthands for one or more and for optional'],
    [
      's = xyz,\\ \\ xy^iz \\in L',
      'Pumping lemma, if $L$ is regular every $s \\in L$ with $|s| \\ge p$ has such a split for all $i \\ge 0$, with $|xy| \\le p$ and $|y| \\ge 1$',
    ],
  ],
  terms: [
    ['ε-arrow', 'An arrow the machine may follow without reading a symbol'],
    ['ε-closure', 'A set of states plus every state reachable from it by ε-arrows only'],
    ['Regular language', 'A language that some finite automaton recognizes'],
    ['Equivalent automata', 'Machines that accept exactly the same strings'],
    ['Minimal DFA', 'The one smallest DFA for a regular language, up to state names'],
    ['Thompson’s construction', 'Turns a regex into an NFA whose size is proportional to the regex'],
    ['Pumping length', 'A number p such that every string in the language of length p or more can be pumped'],
    ['ReDoS', 'An attack with input that makes a backtracking regex engine run for a very long time'],
  ],
  rules: [
    'To design a DFA, make one state for each thing you must remember about the input so far.',
    'Specify with an NFA or a regex, and execute with a DFA.',
    'Passing the pumping lemma does not prove that a language is regular.',
    'To prove a language regular, build a DFA, an NFA or a regular expression for it.',
    'Backreferences take a regex beyond the regular languages.',
  ],
} satisfies Cheatsheet
