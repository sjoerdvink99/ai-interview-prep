import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    pipeline: 'A compiler is a chain of small translations, and each one catches its own kind of error.',
    'stack-machines': 'The code for any expression leaves exactly one extra value on the stack.',
    optimization: 'An optimizer may change anything about a program except its meaning.',
  },
  formulas: [
    ['\\Sigma^* \\to \\text{Tok}^* \\to \\text{AST} \\to \\text{IR} \\to \\text{Code}', 'Representations from characters to instructions'],
    ['m + n \\ \\text{ instead of }\\ m \\times n', 'Compiler parts for $m$ languages and $n$ machines with a shared IR'],
    ['\\langle pc, s, \\sigma \\rangle', 'Stack machine state with program counter $pc$, stack $s$ and environment $\\sigma$'],
    [
      '\\llbracket e_1 \\rrbracket ;\\ \\llbracket e_2 \\rrbracket ;\\ \\texttt{OP}_\\oplus',
      'Code for $e_1 \\oplus e_2$, where $\\llbracket e \\rrbracket$ is the code for $e$',
    ],
    [
      '\\llbracket e_1 \\rrbracket ;\\ \\texttt{BIND}\\ x ;\\ \\llbracket e_2 \\rrbracket ;\\ \\texttt{UNBIND}\\ x',
      'Code for $\\textsf{let}\\ x = e_1\\ \\textsf{in}\\ e_2$',
    ],
    [
      '\\sigma \\vdash e \\Downarrow v \\iff \\sigma \\vdash \\text{opt}(e) \\Downarrow v',
      'Correct optimizer, with the same value $v$ in every environment $\\sigma$',
    ],
    [
      '\\textsf{let}\\ x = v\\ \\textsf{in}\\ e \\ \\leadsto\\ e[x := v]',
      'Constant propagation, which replaces each use of $x$ by the known value $v$',
    ],
    ['\\textsf{if true then } e_2 \\textsf{ else } e_3 \\ \\leadsto\\ e_2', 'Dead-branch elimination'],
  ],
  terms: [
    ['Front end', 'Lexing, parsing and semantic analysis of the source language'],
    ['Middle end', 'Optimizations that depend on neither the language nor the machine'],
    ['Back end', 'Code generation for one target machine'],
    ['Bytecode', 'Simple instructions for a machine implemented in software'],
    ['JIT compilation', 'Compiling parts of a program while it is running'],
    ['Post-order traversal', 'Visiting the children of a node before the node itself'],
    ['Constant folding', 'Computing an operation at compile time when its inputs are known'],
    ['Pure', 'Without side effects, so evaluation only produces a value'],
  ],
  rules: [
    'The kind of error message tells you which phase failed.',
    'Emit the code for the operands before the operator.',
    'Compile an if with a conditional jump to the else-code and a jump past it.',
    'Repeat optimization passes, because each one creates work for the others.',
    'Check for side effects before you remove or replace a computation.',
  ],
} satisfies Cheatsheet
