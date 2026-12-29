import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'frontier-safety-frameworks': 'If a model reaches a dangerous capability, set safeguards must be in place.',
    'risk-management-standards': 'Standards check that a process exists and runs, not that a system is safe.',
    'incidents-and-whistleblowers': 'You cannot fix what you do not hear about, so reporting must be safe.',
  },
  terms: [
    ['Critical Capability Level', 'Google DeepMind’s level where an unmitigated model may pose a significant risk of severe harm'],
    ['AI Safety Level (ASL)', 'Anthropic’s named group of security and deployment safeguards'],
    ['High and Critical', 'OpenAI’s thresholds for safeguards before deployment and during development'],
    ['Alert threshold', 'A lower capability level that starts preparation before the critical one'],
    ['NIST AI RMF', 'Voluntary US framework with the functions Govern, Map, Measure and Manage'],
    ['ISO/IEC 42001', 'Certifiable standard for an AI management system'],
    ['Harmonized standard', 'EU standard that gives a presumption of meeting the matching legal requirements'],
    ['Residual risk', 'The risk left after controls are applied'],
  ],
  numbers: [
    ['First ASL-3 safeguards', 'May 2025'],
    ['Companies that made the Seoul commitments, 2024', '16'],
    ['EU high-risk systems, serious incidents', 'at most 15 days, from Dec 2027 or Aug 2028'],
    ['EU systemic-risk models, serious incidents', 'without undue delay, since Aug 2025'],
    ['California SB 53, since 1 Jan 2026', 'critical incidents within 15 days'],
    ['New York RAISE Act, from 1 Jan 2027', 'critical incidents within 72 hours'],
    ['Both states, imminent risk of death or serious injury', '24 hours'],
    ['EU whistleblower protection for AI Act breaches', 'since Aug 2026'],
  ],
  rules: [
    'Set the alert early enough to cover the evaluation interval and the time to build safeguards.',
    'Check the developer’s own page before quoting a framework, because versions change often.',
    'Let leadership set the risk tolerance, not the team that builds the system.',
    'Recheck controls, because residual risk drifts up when nobody looks.',
    'Collect near misses, because they are far more common than disasters and share their causes.',
  ],
} satisfies Cheatsheet
