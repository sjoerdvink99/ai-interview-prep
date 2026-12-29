export type Vec = [number, number]
export type Mat = [number, number, number, number]

export const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1]]
export const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1]]
export const scale = (a: Vec, k: number): Vec => [a[0] * k, a[1] * k]
export const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1]
export const norm = (a: Vec) => Math.hypot(a[0], a[1])
export const unit = (a: Vec): Vec => scale(a, 1 / (norm(a) || 1))
export const project = (a: Vec, onto: Vec): Vec => scale(unit(onto), dot(a, unit(onto)))
export const angle = (a: Vec) => Math.atan2(a[1], a[0])
export const fromAngle = (t: number, r = 1): Vec => [r * Math.cos(t), r * Math.sin(t)]

export const apply = ([a, b, c, d]: Mat, [x, y]: Vec): Vec => [a * x + b * y, c * x + d * y]
export const det = ([a, b, c, d]: Mat) => a * d - b * c
export const lerpMat = (m: Mat, t: number): Mat => [1 + (m[0] - 1) * t, m[1] * t, m[2] * t, 1 + (m[3] - 1) * t]

export function eigen([a, b, c, d]: Mat) {
  const tr = a + d
  const disc = tr * tr - 4 * det([a, b, c, d])
  if (disc < -1e-9) return []
  const root = Math.sqrt(Math.max(disc, 0))
  const values = root < 1e-9 ? [tr / 2] : [(tr + root) / 2, (tr - root) / 2]
  return values.map((value) => {
    const v: Vec =
      Math.abs(b) > 1e-9
        ? [b, value - a]
        : Math.abs(c) > 1e-9
          ? [value - d, c]
          : Math.abs(value - a) <= Math.abs(value - d)
            ? [1, 0]
            : [0, 1]
    return { value, vector: unit(v) }
  })
}

export function svd(m: Mat) {
  const [a, b, c, d] = m
  const ata: Mat = [a * a + c * c, a * b + c * d, a * b + c * d, b * b + d * d]
  const pairs = eigen(ata)
  const [v1] = pairs.length ? [pairs[0].vector] : [[1, 0] as Vec]
  const v2: Vec = [-v1[1], v1[0]]
  const s1 = norm(apply(m, v1))
  const s2 = norm(apply(m, v2))
  return { v1, v2, s1, s2, u1: unit(apply(m, v1)), u2: unit(apply(m, v2)) }
}

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
export const range = (n: number) => Array.from({ length: n }, (_, i) => i)
export const linspace = (a: number, b: number, n: number) => range(n).map((i) => a + ((b - a) * i) / (n - 1))
export const round = (x: number, digits = 2) => Number(x.toFixed(digits))
export const fmt = (x: number, digits = 2) => (Math.abs(x) < 10 ** -digits / 2 ? 0 : x).toFixed(digits)

export const fmtCount = (n: number) => {
  const units = ['', 'K', 'M', 'B', 'T']
  const i = Math.min(units.length - 1, Math.max(0, Math.floor(Math.log10(Math.max(Math.abs(n), 1)) / 3)))
  return `${(n / 10 ** (3 * i)).toFixed(n / 10 ** (3 * i) < 10 ? 1 : 0)}${units[i]}`
}

export const sigmoid = (x: number) => 1 / (1 + Math.exp(-x))
export const relu = (x: number) => Math.max(0, x)

export function softmax(xs: number[], temperature = 1) {
  const m = Math.max(...xs)
  const e = xs.map((x) => Math.exp((x - m) / temperature))
  const z = e.reduce((s, x) => s + x, 0)
  return e.map((x) => x / z)
}

export const entropy = (p: number[]) => -p.reduce((s, pi) => (pi > 0 ? s + pi * Math.log2(pi) : s), 0)
export const crossEntropy = (p: number[], q: number[]) => -p.reduce((s, pi, i) => (pi > 0 ? s + pi * Math.log2(q[i]) : s), 0)

export function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}

export function gaussianSampler(seed: number) {
  const rand = seeded(seed)
  return () => Math.sqrt(-2 * Math.log(rand() || 1e-9)) * Math.cos(2 * Math.PI * rand())
}
