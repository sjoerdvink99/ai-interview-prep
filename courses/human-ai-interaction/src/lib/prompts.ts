export type Rule = 'short' | 'no names' | 'plain words' | 'say unknown'

export interface TestCase {
  name: string
  needs: readonly Rule[]
}

export const PROMPTS: readonly { label: string; adds: readonly Rule[] }[] = [
  { label: 'Summarize this message.', adds: [] },
  { label: 'Summarize this message in one sentence.', adds: ['short'] },
  { label: 'Summarize this message in one sentence, in plain words.', adds: ['short', 'plain words'] },
  {
    label: 'Summarize this message in one sentence, in plain words. Leave out names. If something is missing, say so.',
    adds: ['short', 'plain words', 'no names', 'say unknown'],
  },
]

export const CASES: readonly TestCase[] = [
  { name: 'Short thank-you note', needs: [] },
  { name: 'Long complaint', needs: ['short'] },
  { name: 'Letter from a lawyer', needs: ['short', 'plain words'] },
  { name: 'Message about a patient', needs: ['no names'] },
  { name: 'Message that stops halfway', needs: ['say unknown'] },
  { name: 'Order with a date', needs: ['short'] },
]

export const passes = (prompt: number, testCase: number) => CASES[testCase].needs.every((rule) => PROMPTS[prompt].adds.includes(rule))

export const passRate = (prompt: number, tried: readonly number[]) => tried.filter((i) => passes(prompt, i)).length / tried.length

export const CHOICES = [
  { name: 'who reads it', want: 'a friend', other: 'a client' },
  { name: 'tone', want: 'warm', other: 'formal' },
  { name: 'length', want: 'short', other: 'long' },
  { name: 'purpose', want: 'say thanks', other: 'ask for more' },
  { name: 'one personal detail', want: 'the soup', other: 'none' },
  { name: 'ending', want: 'an invitation', other: 'a greeting' },
] as const

export const LETTERS = 2 ** CHOICES.length

export const fits = (letter: number, said: readonly boolean[]) => said.every((isSaid, i) => !isSaid || ((letter >> i) & 1) === 0)
