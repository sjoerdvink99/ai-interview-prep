export interface Applicant {
  income: number
  debt: number
  years: number
}

export type Field = keyof Applicant

export const AVERAGE: Applicant = { income: 40, debt: 10, years: 5 }
export const POINTS: Applicant = { income: 1, debt: -2, years: 3 }
export const PASS = 50
const BASE = 15

export const FIELDS: readonly Field[] = ['income', 'debt', 'years']

export const score = (a: Applicant) => FIELDS.reduce((sum, field) => sum + POINTS[field] * a[field], BASE)

export const contributions = (a: Applicant) => FIELDS.map((field) => POINTS[field] * (a[field] - AVERAGE[field]))

export function valueToPass(a: Applicant, field: Field) {
  const missing = PASS - score(a)
  return missing <= 0 ? null : a[field] + missing / POINTS[field]
}
