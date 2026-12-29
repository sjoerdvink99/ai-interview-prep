import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    ast: 'An AST keeps the structure that carries meaning and drops the spelling.',
    scope: 'Each use of a name refers to the nearest enclosing binder with that name.',
    'operational-semantics': 'Evaluating a program means building a proof of its result.',
    'type-systems': 'A type check rejects some good programs so that no accepted program gets stuck.',
  },
  formulas: [
    ['FV(e_1) \\cup (FV(e_2) \\setminus \\{x\\})', 'Free variables of $\\textsf{let}\\ x = e_1\\ \\textsf{in}\\ e_2$'],
    ['\\sigma[x \\mapsto v]', 'Environment $\\sigma$ with $x$ now mapped to $v$'],
    ['\\sigma \\vdash e \\Downarrow v', 'In environment $\\sigma$, expression $e$ evaluates to value $v$'],
    [
      '\\frac{\\sigma \\vdash e_1 \\Downarrow v_1 \\quad \\sigma[x \\mapsto v_1] \\vdash e_2 \\Downarrow v}{\\sigma \\vdash \\textsf{let}\\ x = e_1\\ \\textsf{in}\\ e_2 \\Downarrow v}',
      'E-Let, which makes $x$ visible in the body $e_2$ only',
    ],
    ["e \\longrightarrow e'", "Small-step semantics, where $e$ becomes $e'$ in one step"],
    ['\\Gamma \\vdash e : \\tau', 'In typing context $\\Gamma$, expression $e$ has type $\\tau$'],
    [
      '\\frac{\\Gamma \\vdash e_1 : \\textsf{Bool} \\quad \\Gamma \\vdash e_2 : \\tau \\quad \\Gamma \\vdash e_3 : \\tau}{\\Gamma \\vdash \\textsf{if}\\ e_1\\ \\textsf{then}\\ e_2\\ \\textsf{else}\\ e_3 : \\tau}',
      'T-If, which needs both branches to have the same type',
    ],
    [
      '\\varnothing \\vdash e : \\tau \\implies \\varnothing \\vdash e \\Downarrow v',
      'Type soundness for the course language, where $v$ also has type $\\tau$',
    ],
  ],
  terms: [
    ['Concrete syntax', 'The exact text a person writes'],
    ['Abstract syntax', 'Which trees a language allows, whatever their spelling'],
    ['Shadowing', 'An inner binder hides an outer binder with the same name'],
    ['Closed expression', 'An expression with no free variables'],
    ['Axiom', 'An inference rule with no premises'],
    ['Stuck', 'Not finished, but no rule applies, as in 1 + true'],
    ['Progress', 'A well-typed program is a value or can take another step'],
    ['Preservation', 'Taking a step keeps the type the same'],
  ],
  rules: [
    'Design the abstract syntax first, then add one or more concrete syntaxes.',
    'Resolve names in a pass after parsing, because a context-free grammar cannot check declarations.',
    'In an inference rule, the part below the line holds if everything above it holds.',
    'Use small-step rules to tell a program that runs forever from one that crashes.',
    'A type error does not prove that the program would fail when it runs.',
  ],
} satisfies Cheatsheet
