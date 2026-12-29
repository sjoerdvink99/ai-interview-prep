export const GRAMMARS = {
  anbn: 'S -> a S b | ε',
  parens: 'S -> ( S ) S | ε',
  palindromes: 'S -> a S a | b S b | a | b | ε',
  arith: 'E -> E + T | T\nT -> T * F | F\nF -> ( E ) | a | b | c',
  ambiguous: 'E -> E + E | E * E | ( E ) | a | b | c',
  command:
    'Cmd -> Verb Obj | Verb Obj Filter\nVerb -> show | hide | highlight\nObj -> nodes | edges | labels\nFilter -> where Attr Cmp num\nAttr -> degree | weight\nCmp -> > | <',
  ll: "E -> T E'\nE' -> + T E' | ε\nT -> F T'\nT' -> * F T' | ε\nF -> ( E ) | id",
  lr: 'E -> E + T | T\nT -> T * F | F\nF -> ( E ) | id',
  cnf: 'S -> A B | B C\nA -> B A | a\nB -> C C | b\nC -> A B | a',
  cnfanbn: 'S -> A T | A B\nT -> S B\nA -> a\nB -> b',
}

export type GrammarKey = keyof typeof GRAMMARS
