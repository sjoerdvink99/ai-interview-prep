export type Formula = [tex: string, gives: string]

export type Definition = [term: string, meaning: string]

export type Fact = [name: string, value: string]

export interface Cheatsheet {
  ideas: Record<string, string>
  formulas?: Formula[]
  terms?: Definition[]
  numbers?: Fact[]
  rules: string[]
}

export const LIMITS = { formulas: 8, terms: 8, numbers: 8, rules: 5 }

export const cheatsheetPath = (moduleId: string) => `/cheatsheet/${moduleId}`

export function buildCheatsheets(files: Record<string, Cheatsheet>) {
  const sheets = new Map(Object.entries(files).map(([path, sheet]) => [path.split('/')[2].replace(/^\d+-/, ''), sheet]))
  return (moduleId: string) => sheets.get(moduleId)
}
