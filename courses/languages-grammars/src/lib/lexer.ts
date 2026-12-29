export interface LexRule {
  name: string
  pattern: string
  skip?: boolean
}

export interface Lexeme {
  type: string
  text: string
  at: number
  candidates: { name: string; length: number }[]
}

export function scan(src: string, rules: LexRule[], mode: 'longest' | 'first' = 'longest') {
  const compiled = rules.map((r) => ({ ...r, re: new RegExp(r.pattern, 'y') }))
  const tokens: Lexeme[] = []
  let at = 0
  while (at < src.length) {
    const candidates = compiled
      .map((r) => {
        r.re.lastIndex = at
        const m = r.re.exec(src)
        return { name: r.name, length: m ? m[0].length : 0, skip: r.skip }
      })
      .filter((c) => c.length > 0)
    if (!candidates.length) return { tokens, error: { at, char: src[at] } }
    const pick = mode === 'first' ? candidates[0] : candidates.reduce((a, b) => (b.length > a.length ? b : a))
    if (!pick.skip)
      tokens.push({ type: pick.name, text: src.slice(at, at + pick.length), at, candidates: candidates.filter((c) => !c.skip) })
    at += pick.length
  }
  return { tokens, error: undefined }
}
