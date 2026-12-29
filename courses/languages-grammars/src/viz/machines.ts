import type { Automaton } from '../lib/automata'

const e = (from: string, to: string, labels: string) => labels.split(',').map((label) => ({ from, to, label }))

export const MACHINES: Record<string, Automaton & { title: string; pos: Record<string, [number, number]>; sample: string }> = {
  'even-a': {
    title: 'even number of a’s',
    states: ['q₀', 'q₁'],
    start: 'q₀',
    accept: ['q₀'],
    edges: [...e('q₀', 'q₁', 'a'), ...e('q₁', 'q₀', 'a'), ...e('q₀', 'q₀', 'b'), ...e('q₁', 'q₁', 'b')],
    pos: { 'q₀': [130, 120], 'q₁': [320, 120] },
    sample: 'abaab',
  },
  'ends-ab': {
    title: 'ends with ab',
    states: ['q₀', 'q₁', 'q₂'],
    start: 'q₀',
    accept: ['q₂'],
    edges: [
      ...e('q₀', 'q₀', 'b'),
      ...e('q₀', 'q₁', 'a'),
      ...e('q₁', 'q₁', 'a'),
      ...e('q₁', 'q₂', 'b'),
      ...e('q₂', 'q₁', 'a'),
      ...e('q₂', 'q₀', 'b'),
    ],
    pos: { 'q₀': [80, 150], 'q₁': [230, 80], 'q₂': [380, 150] },
    sample: 'babab',
  },
  div3: {
    title: 'binary multiple of 3',
    states: ['r₀', 'r₁', 'r₂'],
    start: 'r₀',
    accept: ['r₀'],
    edges: [
      ...e('r₀', 'r₀', '0'),
      ...e('r₀', 'r₁', '1'),
      ...e('r₁', 'r₀', '1'),
      ...e('r₁', 'r₂', '0'),
      ...e('r₂', 'r₁', '0'),
      ...e('r₂', 'r₂', '1'),
    ],
    pos: { 'r₀': [80, 120], 'r₁': [230, 120], 'r₂': [380, 120] },
    sample: '1001',
  },
  'nfa-ends-ab': {
    title: 'ends with ab (NFA)',
    states: ['q₀', 'q₁', 'q₂'],
    start: 'q₀',
    accept: ['q₂'],
    edges: [...e('q₀', 'q₀', 'a,b'), ...e('q₀', 'q₁', 'a'), ...e('q₁', 'q₂', 'b')],
    pos: { 'q₀': [80, 130], 'q₁': [230, 130], 'q₂': [380, 130] },
    sample: 'babab',
  },
  'nfa-third': {
    title: 'third-from-last is a',
    states: ['q₀', 'q₁', 'q₂', 'q₃'],
    start: 'q₀',
    accept: ['q₃'],
    edges: [...e('q₀', 'q₀', 'a,b'), ...e('q₀', 'q₁', 'a'), ...e('q₁', 'q₂', 'a,b'), ...e('q₂', 'q₃', 'a,b')],
    pos: { 'q₀': [60, 130], 'q₁': [180, 130], 'q₂': [300, 130], 'q₃': [420, 130] },
    sample: 'babba',
  },
  'nfa-eps': {
    title: '(ab)* ∪ a* with ε-moves',
    states: ['s', 'p₀', 'p₁', 'r₀'],
    start: 's',
    accept: ['p₀', 'r₀'],
    edges: [...e('s', 'p₀', 'ε'), ...e('s', 'r₀', 'ε'), ...e('p₀', 'p₁', 'a'), ...e('p₁', 'p₀', 'b'), ...e('r₀', 'r₀', 'a')],
    pos: { s: [70, 130], 'p₀': [210, 70], 'p₁': [370, 70], 'r₀': [210, 200] },
    sample: 'abab',
  },
}

export const texName = (q: string) => q.replace(/[₀-₉]/g, (c) => `_${c.charCodeAt(0) - 8320}`)
