interface Fn {
  tex: string
  dtex: string
  f: (x: number) => number
  df: (x: number) => number
  x: [number, number]
  y: [number, number]
}

export const FUNCTIONS = {
  square: { tex: 'x^2', dtex: '2x', f: (x) => x * x, df: (x) => 2 * x, x: [-3, 3], y: [-1, 8] },
  cubic: { tex: 'x^3 - 3x', dtex: '3x^2 - 3', f: (x) => x ** 3 - 3 * x, df: (x) => 3 * x * x - 3, x: [-3, 3], y: [-5, 5] },
  sin: { tex: '\\sin x', dtex: '\\cos x', f: Math.sin, df: Math.cos, x: [-6, 6], y: [-2, 2] },
  exp: { tex: 'e^x', dtex: 'e^x', f: Math.exp, df: Math.exp, x: [-4, 3], y: [-1, 8] },
  log: { tex: '\\ln x', dtex: '1/x', f: Math.log, df: (x) => 1 / x, x: [-0.5, 8], y: [-4, 3] },
} satisfies Record<string, Fn>

export type FnKey = keyof typeof FUNCTIONS
