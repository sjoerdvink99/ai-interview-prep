export interface Jurisdiction {
  id: string
  name: string
  kind: string
  lesson?: string
  rows: Record<string, string>
}

export const ROWS: [id: string, label: string][] = [
  ['approach', 'Overall approach'],
  ['instrument', 'Main instruments'],
  ['scope', 'Who it applies to'],
  ['frontier', 'Rules for the most capable models'],
  ['trigger', 'What triggers the frontier rules'],
  ['banned', 'Banned uses'],
  ['highRisk', 'High-stakes uses (hiring, credit, …)'],
  ['transparency', 'Labelling and disclosure'],
  ['incidents', 'Incident reporting'],
  ['enforcer', 'Who enforces'],
  ['penalties', 'Maximum penalties'],
  ['status', 'Status, late 2026'],
]

export const JURISDICTIONS: Jurisdiction[] = [
  {
    id: 'eu',
    name: 'European Union',
    kind: 'Comprehensive, risk-based law',
    lesson: 'eu/how-the-act-works',
    rows: {
      approach: 'One horizontal law for all sectors, with duties scaled to risk: banned, high-risk, transparency-only, or unregulated',
      instrument: 'AI Act (Regulation 2024/1689), amended by the Digital Omnibus (2026); codes of practice and harmonised standards',
      scope: 'Anyone placing AI on the EU market or whose AI output is used in the EU, wherever they are based',
      frontier:
        'General-purpose models with systemic risk: evaluations and adversarial testing, risk assessment and mitigation, incident reporting, cybersecurity',
      trigger: 'Presumed above 10^25 FLOP of training compute, or designation by the Commission',
      banned:
        'Social scoring, manipulative or exploitative AI, untargeted face scraping, emotion recognition at work and school, most real-time remote biometric ID by police; AI generating child sexual abuse material or non-consensual sexual imagery since Dec 2026',
      highRisk:
        'Risk management, data governance, documentation, human oversight, conformity assessment and registration; from Dec 2027 (Aug 2028 for regulated products)',
      transparency: 'Tell people they are talking to AI; mark synthetic content in machine-readable form; label deepfakes',
      incidents: 'Serious incidents reported to the AI Office (general-purpose models) or national authorities (high-risk systems)',
      enforcer: 'European AI Office for general-purpose models; national market surveillance authorities for the rest',
      penalties: '€35M or 7% of worldwide turnover for banned practices; €15M or 3% for most other breaches',
      status: 'Bans and general-purpose model rules apply; AI Office fining powers since Aug 2026; high-risk rules delayed to Dec 2027',
    },
  },
  {
    id: 'us',
    name: 'United States (federal)',
    kind: 'No comprehensive law',
    lesson: 'us/federal-policy',
    rows: {
      approach:
        'Promote innovation and US leadership; rely on existing laws, agencies and voluntary standards; push back on state regulation',
      instrument:
        'Executive orders, the 2025 AI Action Plan, NIST frameworks, export controls, existing consumer-protection and civil-rights law',
      scope: 'Sector by sector, through existing agencies (FTC, EEOC, FDA, CFPB and others)',
      frontier:
        'No binding rules; voluntary testing agreements with CAISSI, the NIST testing center known as CAISI until autumn 2026, and voluntary early access under EO 14409 (2026)',
      trigger: 'None in force (the revoked 2023 order used 10^26 FLOP)',
      banned:
        'No AI-specific bans; the TAKE IT DOWN Act (2025) criminalises publishing non-consensual intimate images, including AI-generated ones',
      highRisk: 'Existing anti-discrimination and consumer laws apply to AI decisions',
      transparency: 'No general federal labelling duty',
      incidents: 'No general duty',
      enforcer: 'Existing agencies within their mandates; Justice Department task force challenging state laws',
      penalties: 'Under existing laws',
      status: 'Executive order 14365 (Dec 2025) targets state AI laws; a federal preemption framework has been proposed but not enacted',
    },
  },
  {
    id: 'california',
    name: 'California',
    kind: 'Targeted state laws',
    lesson: 'us/frontier-model-laws',
    rows: {
      approach: 'Transparency for frontier developers plus targeted laws on specific harms',
      instrument: 'SB 53, the Transparency in Frontier AI Act (2025), and laws on deepfakes, companion chatbots and AI in employment',
      scope: 'Frontier developers; large frontier developers have more duties (over $500M revenue)',
      frontier:
        'Publish a frontier AI framework, publish transparency reports at release, report critical safety incidents, protect whistleblowers',
      trigger: 'Training compute above 10^26 operations',
      banned: 'No general bans in SB 53',
      highRisk: 'Employment and privacy regulators have issued rules on automated decision-making',
      transparency: 'Transparency reports for frontier models; separate laws on AI disclosure and provenance',
      incidents:
        'To the Office of Emergency Services within 15 days; to an appropriate authority within 24 hours if there is imminent risk of death or serious injury',
      enforcer: 'State Attorney General',
      penalties: 'Up to $1M per violation, for large frontier developers (SB 53)',
      status: 'In force since 1 January 2026',
    },
  },
  {
    id: 'newyork',
    name: 'New York',
    kind: 'Targeted state law',
    lesson: 'us/frontier-model-laws',
    rows: {
      approach: 'Frontier-model transparency closely aligned with California',
      instrument: 'RAISE Act (signed Dec 2025, amended Mar 2026); New York City Local Law 144 on hiring tools',
      scope: 'Frontier developers, with more duties for large ones (over $500M revenue)',
      frontier: 'Safety frameworks, transparency and incident reporting, overseen by a new office in the Department of Financial Services',
      trigger: 'Same thresholds as California',
      banned: 'None',
      highRisk: 'Annual bias audits for automated hiring tools in New York City',
      transparency: 'Published frameworks and reports',
      incidents:
        'To the Department of Financial Services within 72 hours; to an appropriate authority within 24 hours if there is imminent risk of death or serious injury',
      enforcer: 'An office in the Department of Financial Services oversees large developers; the Attorney General seeks penalties',
      penalties: 'Up to $1M for a first violation and $3M for each later one, for large frontier developers (RAISE)',
      status: 'Takes effect 1 January 2027',
    },
  },
  {
    id: 'china',
    name: 'China',
    kind: 'Targeted rules, state approval',
    lesson: 'global/china',
    rows: {
      approach:
        'A stack of targeted rules for each new technology, focused on content control, social stability and security, with fast iteration',
      instrument:
        'Algorithm recommendation rules (2022), deep synthesis rules (2023), generative AI interim measures (2023), labelling measures (2025), AI companion measures (2026), national standards',
      scope: 'Services offered to the public in China',
      frontier:
        'No separate frontier tier; public generative AI services that can shape public opinion or mobilise people need a security assessment and filing before launch',
      trigger: 'Offering a generative AI service with public opinion or social mobilisation capacity to the public',
      banned: 'Content that endangers national security or “core socialist values”, among others',
      highRisk: 'Algorithm filing, security assessments and personal-information protection law',
      transparency: 'Visible labels and hidden machine-readable marks on AI-generated content since Sept 2025',
      incidents: 'Security incident duties under cybersecurity law',
      enforcer: 'Cyberspace Administration of China (CAC) with other ministries',
      penalties: 'Under cybersecurity, data and personal-information laws; services can be taken offline',
      status:
        'More than 1,200 generative AI services filed by October 2026; active enforcement of labelling; a single national AI law is still only proposed',
    },
  },
  {
    id: 'uk',
    name: 'United Kingdom',
    kind: 'Sector regulators, no AI law',
    lesson: 'global/other-national-approaches',
    rows: {
      approach: 'Existing regulators apply five cross-sector principles; the state invests in testing capacity rather than new law',
      instrument: '2023 AI regulation white paper, sector regulators, the AI Security Institute',
      scope: 'Sector by sector',
      frontier: 'Voluntary pre-deployment testing by the AI Security Institute',
      trigger: 'None',
      banned:
        'Making or supplying tools that generate intimate images of people without consent (since June 2026); creating sexually explicit deepfakes of adults without consent is also a crime',
      highRisk: 'Through existing law (equality, data protection, financial and medical regulation)',
      transparency: 'No general duty',
      incidents: 'No general duty',
      enforcer: 'Existing regulators such as the ICO, FCA, CMA and Ofcom',
      penalties: 'Under existing laws',
      status: 'A frontier AI bill has been repeatedly discussed, but the government has not introduced one',
    },
  },
  {
    id: 'korea',
    name: 'South Korea',
    kind: 'Comprehensive, lighter-touch law',
    lesson: 'global/other-national-approaches',
    rows: {
      approach: 'One framework law that combines industrial promotion with duties for high-impact and generative AI',
      instrument: 'Framework Act on AI Development and Establishment of a Foundation for Trust (AI Basic Act)',
      scope: 'AI affecting the Korean market, including foreign providers above size thresholds, who must appoint a local representative',
      frontier: 'Safety duties for systems above a training-compute threshold',
      trigger:
        'At least 10^26 FLOP of training compute, for the most advanced systems with wide-reaching risks; set in the enforcement decree',
      banned: 'None',
      highRisk: '“High-impact” AI in areas like health, energy, hiring and lending: risk management, explanations, human oversight',
      transparency: 'Notify users of generative AI; label outputs that could be mistaken for real',
      incidents: 'Reporting under the safety duties',
      enforcer: 'Ministry of Science and ICT',
      penalties: 'Fines up to about KRW 30 million',
      status: 'In force since 22 January 2026, with a grace period of at least a year before fines',
    },
  },
  {
    id: 'japan',
    name: 'Japan',
    kind: 'Promotion law',
    lesson: 'global/other-national-approaches',
    rows: {
      approach: 'Promote research and adoption; rely on guidelines and cooperation instead of penalties',
      instrument: 'AI Promotion Act (2025), AI Basic Plan, AI business guidelines',
      scope: 'Government, developers and users, through duties to cooperate',
      frontier: 'None binding; Japan has an AI Safety Institute',
      trigger: 'None',
      banned: 'None',
      highRisk: 'Guidelines only',
      transparency: 'Guidelines only',
      incidents: 'The government can investigate serious incidents and name companies',
      enforcer: 'AI Strategy Headquarters in the Cabinet',
      penalties: 'None; public naming',
      status: 'In force; second AI Basic Plan adopted in 2026',
    },
  },
]
