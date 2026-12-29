import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'federal-policy': 'Policy built on executive orders is fast to make and fast to undo.',
    'frontier-model-laws': 'California and New York require transparency and reporting, not approval.',
    'state-laws-and-preemption': 'Congress can override state AI laws, but an executive order alone cannot.',
  },
  terms: [
    ['Executive order', 'A presidential directive that binds agencies and that the next president can revoke'],
    ['CAISSI', 'NIST center that tests frontier models under voluntary agreements, called CAISI until autumn 2026'],
    ['Frontier model (SB 53)', 'Foundation model trained with more than 10²⁶ operations, including later fine-tuning'],
    ['Large frontier developer', 'Frontier developer with over $500M gross revenue in the previous year, with affiliates'],
    [
      'Catastrophic risk (SB 53)',
      'Foreseeable, material risk that a model contributes to over 50 deaths or serious injuries, or over $1B in damage, in one incident',
    ],
    ['Preemption', 'Valid federal law displacing state law'],
  ],
  numbers: [
    ['California SB 53 applies', '1 Jan 2026'],
    ['New York RAISE Act takes effect', '1 Jan 2027'],
    ['Critical safety incident reports', '15 days in California, 72 hours in New York'],
    ['Reports on imminent risk of death or serious injury', '24 hours in both states'],
    ['Maximum penalty per violation', '$1M under SB 53, $1M and then $3M under RAISE'],
    ['TAKE IT DOWN Act removal deadline', '48 hours after a valid request'],
    ['Colorado’s replacement law, SB 26-189, applies', '1 Jan 2027'],
    ['Senate vote to drop the state-law moratorium, 2025', '99 to 1'],
  ],
  rules: [
    'As of late December 2026, Congress has passed no comprehensive AI law and no preemption of state AI laws.',
    'Existing consumer, civil rights and product safety law still applies to AI.',
    'Ask whether a policy rests on a statute or an order before you judge how long it will last.',
    'Check compute first and revenue second, because the framework duty in SB 53 and RAISE needs both.',
    'SB 53 protects whistleblowers, while RAISE has no separate section for them.',
  ],
} satisfies Cheatsheet
