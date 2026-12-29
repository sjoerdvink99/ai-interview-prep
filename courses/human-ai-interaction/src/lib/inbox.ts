export interface Mail {
  subject: string
  keep: boolean
  agentKeeps: boolean
}

export const INBOX: readonly Mail[] = [
  { subject: 'Invoice from the plumber', keep: true, agentKeeps: true },
  { subject: 'Win a free cruise', keep: false, agentKeeps: false },
  { subject: 'Comments on your draft', keep: true, agentKeeps: true },
  { subject: '50% off shoes', keep: false, agentKeeps: false },
  { subject: 'Your sister: call me', keep: true, agentKeeps: false },
  { subject: 'Weekly newsletter', keep: false, agentKeeps: false },
  { subject: 'Flight has changed', keep: true, agentKeeps: true },
  { subject: 'Urgent: verify your account', keep: false, agentKeeps: true },
]

export const mistakes = (kept: readonly boolean[]) => kept.filter((value, i) => value !== INBOX[i].keep).length

export const actionsByHand = (mails: readonly Mail[]) => mails.length

export const actionsWithAgent = (checked: number, fixed: number) => 1 + checked + fixed
