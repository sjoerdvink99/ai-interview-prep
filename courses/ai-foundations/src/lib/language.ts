export type Merge = [left: string, right: string]

const SPACE = '·'

const toWords = (text: string) => {
  const words = text.trim().split(/\s+/).filter(Boolean)
  return words.map((word, i) => [...(i ? SPACE + word : word)])
}

function mergePair(word: readonly string[], [left, right]: Merge) {
  const merged: string[] = []
  for (let i = 0; i < word.length; i++) {
    if (word[i] === left && word[i + 1] === right) {
      merged.push(left + right)
      i++
    } else merged.push(word[i])
  }
  return merged
}

function mostFrequentPair(words: readonly string[][]) {
  const counts = new Map<string, { pair: Merge; count: number }>()
  for (const word of words) {
    for (let i = 0; i + 1 < word.length; i++) {
      const key = `${word[i]} ${word[i + 1]}`
      const entry = counts.get(key) ?? { pair: [word[i], word[i + 1]] as Merge, count: 0 }
      counts.set(key, { ...entry, count: entry.count + 1 })
    }
  }
  return [...counts.values()].reduce<{ pair: Merge; count: number } | undefined>(
    (best, entry) => (!best || entry.count > best.count ? entry : best),
    undefined,
  )
}

export function learnMerges(text: string, limit: number): Merge[] {
  let words = toWords(text)
  const merges: Merge[] = []
  while (merges.length < limit) {
    const best = mostFrequentPair(words)
    if (!best || best.count < 2) break
    merges.push(best.pair)
    words = words.map((word) => mergePair(word, best.pair))
  }
  return merges
}

export const tokenize = (text: string, merges: readonly Merge[]) =>
  toWords(text).flatMap((word) => merges.reduce<string[]>((pieces, merge) => mergePair(pieces, merge), word))

export function nextWordCounts(text: string, context: readonly string[]) {
  const words = text.split(/\s+/)
  const counts = new Map<string, number>()
  for (let i = 0; i + context.length < words.length; i++) {
    if (context.every((word, j) => words[i + j] === word)) {
      const next = words[i + context.length]
      counts.set(next, (counts.get(next) ?? 0) + 1)
    }
  }
  return [...counts.entries()].map(([word, count]) => ({ word, count })).sort((a, b) => b.count - a.count)
}

export function filterCandidates(probabilities: readonly number[], topK: number, topP: number) {
  const order = probabilities.map((p, i) => ({ p, i })).sort((a, b) => b.p - a.p)
  let total = 0
  const kept = new Set<number>()
  for (const { p, i } of order) {
    if (kept.size >= topK || total >= topP - 1e-9) break
    kept.add(i)
    total += p
  }
  return probabilities.map((p, i) => (kept.has(i) ? p / total : 0))
}

export function pick(probabilities: readonly number[], random: number) {
  let total = 0
  const index = probabilities.findIndex((p) => (total += p) > random)
  return index < 0 ? probabilities.length - 1 : index
}
