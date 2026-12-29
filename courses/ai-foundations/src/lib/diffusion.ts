import { softmax } from '@core/lib/math'

export type Pixels = readonly number[]

const parse = (rows: string): Pixels => [...rows.replace(/\s/g, '')].map((c) => (c === '#' ? 1 : -1))

export const SIZE = 12

export const PICTURES = {
  smile: parse(`
    ............
    ...######...
    ..#......#..
    .#........#.
    .#..#..#..#.
    .#........#.
    .#.#....#.#.
    .#..####..#.
    ..#......#..
    ...######...
    ............
    ............`),
  house: parse(`
    ............
    .....##.....
    ....####....
    ...######...
    ..########..
    .##########.
    ..#......#..
    ..#.##...#..
    ..#.##...#..
    ..#.##...#..
    ..########..
    ............`),
  tree: parse(`
    ............
    .....##.....
    ....####....
    ...######...
    ....####....
    ...######...
    ..########..
    .##########.
    .....##.....
    .....##.....
    .....##.....
    ............`),
} satisfies Record<string, Pixels>

export type Picture = keyof typeof PICTURES

export const keep = (t: number) => Math.cos((t * Math.PI) / 2) ** 2

export const addNoise = (clean: Pixels, noise: Pixels, t: number): number[] =>
  clean.map((x, i) => Math.sqrt(keep(t)) * x + Math.sqrt(1 - keep(t)) * noise[i])

export function guessClean(noisy: Pixels, t: number, options: readonly Picture[]): number[] {
  const [a, variance] = [Math.sqrt(keep(t)), Math.max(1 - keep(t), 1e-6)]
  const pictures = options.map((name) => PICTURES[name])
  const weights = softmax(pictures.map((picture) => -noisy.reduce((sum, x, i) => sum + (x - a * picture[i]) ** 2, 0) / (2 * variance)))
  return noisy.map((_, i) => pictures.reduce((sum, picture, k) => sum + weights[k] * picture[i], 0))
}

export function denoiseStep(noisy: Pixels, t: number, next: number, options: readonly Picture[]): number[] {
  const clean = guessClean(noisy, t, options)
  const noise = noisy.map((x, i) => (x - Math.sqrt(keep(t)) * clean[i]) / Math.sqrt(Math.max(1 - keep(t), 1e-6)))
  return addNoise(clean, noise, next)
}
