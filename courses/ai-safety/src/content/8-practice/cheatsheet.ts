import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'ai-governance-in-an-organisation': 'Governance decides in advance who decides what and when, and leaves a record.',
    'impact-assessments': 'Ask who could be harmed and how before launch, and ask the people affected.',
    'human-oversight': 'A person in front of a screen is a safeguard only if they catch errors.',
    'open-questions': 'Most policy disputes come down to a few beliefs, some factual and some about values.',
  },
  terms: [
    ['Three lines model', 'Teams manage their risks, a second function challenges them, and internal audit checks both'],
    ['Effective challenge', 'Review by people with the skill, independence and authority to force changes'],
    ['DPIA', 'GDPR assessment for processing of personal data that is likely to pose a high risk'],
    ['FRIA', 'AI Act assessment for public bodies, public services, credit, and life and health insurance pricing'],
    ['Impact ratio', 'A group’s selection rate divided by that of the most-selected group'],
    ['Prevalence effect', 'People miss more targets when targets are rare'],
    ['Moral crumple zone', 'A person who takes the blame for a system they could not really control'],
    ['Crux', 'A belief that would change your conclusion if you changed your mind about it'],
  ],
  numbers: [
    ['AI literacy duty (AI Act Article 4)', 'since 2 Feb 2025, softened in 2026'],
    ['FRIA duty under the AI Act', 'from Dec 2027'],
    ['Four-fifths rule flags an impact ratio', 'below 0.8; EEOC voted to rescind it in Dec 2026'],
    ['Bias audit of hiring tools in New York City', 'yearly, enforced since July 2023'],
    ['Notice to New York City candidates', '10 business days before use'],
    ['Misses with targets on 50% and 1% of trials', 'about 7% and 30%'],
    ['Unaided adenoma detection before and after AI', 'about 28% and 22%'],
  ],
  rules: [
    'Start with an inventory, because you cannot assess systems you do not know about.',
    'Offer an approved tool, because staff work around a ban.',
    'Do not read much into an impact ratio from a small group.',
    'Plant known errors in the review queue to measure how many reviewers catch.',
    'Give agents least privilege, log every tool call and name who owns their changes.',
  ],
} satisfies Cheatsheet
