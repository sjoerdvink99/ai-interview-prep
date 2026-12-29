interface ElizaRule {
  name: string
  pattern: RegExp
  reply: (rest: string) => string
}

const SWAP: Record<string, string> = { my: 'your', i: 'you', me: 'you', am: 'are', your: 'my', you: 'I', mine: 'yours', myself: 'yourself' }

export const turnAround = (text: string) =>
  text
    .split(/\s+/)
    .map((word) => SWAP[word.toLowerCase()] ?? word)
    .join(' ')

export const RULES: readonly ElizaRule[] = [
  { name: 'I feel ___', pattern: /\bi feel (.+)/i, reply: (rest) => `Do you often feel ${rest}?` },
  { name: 'I am ___', pattern: /\bi(?: am|'m) (.+)/i, reply: (rest) => `How long have you been ${rest}?` },
  {
    name: 'my mother, father, sister, brother',
    pattern: /\bmy (mother|father|sister|brother)\b/i,
    reply: (rest) => `Tell me more about your ${rest}.`,
  },
  { name: 'because ___', pattern: /\bbecause (.+)/i, reply: () => 'Is that the real reason?' },
  { name: 'my ___', pattern: /\bmy (.+)/i, reply: (rest) => `Why do you say your ${rest}?` },
  { name: 'you ___', pattern: /\byou (.+)/i, reply: () => 'We were talking about you, not about me.' },
]

export function answer(input: string) {
  const text = input.trim().replace(/[.!?]+$/, '')
  for (const { name, pattern, reply } of RULES) {
    const found = text.match(pattern)
    if (found) return { rule: name, reply: reply(turnAround(found[1])) }
  }
  return { rule: 'no rule fits', reply: 'Please go on.' }
}
