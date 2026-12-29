export interface Course {
  id: string
  title: string
  blurb: string
  accent: string
  icon: string
  legacyKey?: string
}

export const COURSES: readonly Course[] = [
  {
    id: 'ai-foundations',
    title: 'Foundations of AI',
    blurb: 'How modern AI works, from a single neuron to transformers and reasoning models',
    accent: '#c93a82',
    icon: 'M7 25 L16 7 L25 25 M10.5 19 h11',
  },
  {
    id: 'interpretability',
    title: 'Math for Interpretability',
    blurb: 'Linear algebra, calculus and probability, up to steering and circuit tracing',
    accent: '#257de0',
    icon: 'M6 26 L26 6M14 6h12v12',
    legacyKey: 'steer.progress.v1',
  },
  {
    id: 'ai-systems',
    title: 'AI Systems Engineering',
    blurb: 'GPUs, inference, serving and training at scale',
    accent: '#7c5ce0',
    icon: 'M4 11l12-6 12 6-12 6zM4 17l12 6 12-6M4 23l12 6 12-6',
    legacyKey: 'stack.progress.v1',
  },
  {
    id: 'multi-agent-systems',
    title: 'Multi-Agent Systems',
    blurb: 'How AI agents work alone, in teams, and against each other',
    accent: '#5b8a1f',
    icon: 'M12 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M3 24a4 4 0 1 0 8 0a4 4 0 1 0-8 0M21 24a4 4 0 1 0 8 0a4 4 0 1 0-8 0M14 11.5l-5 9M18 11.5l5 9M11 24h10',
  },
  {
    id: 'data-centers',
    title: 'Data Centers',
    blurb: 'How the buildings behind AI are powered, cooled, run and built',
    accent: '#0e87a8',
    icon: 'M7 4h18v24H7zM7 12h18M7 20h18M11 8h2M11 16h2M11 24h2',
  },
  {
    id: 'ai-safety',
    title: 'AI Safety & Regulation',
    blurb: 'What can go wrong, how models are made safe, and the laws that govern them',
    accent: '#cf3f2e',
    icon: 'M16 3l11 4v8c0 7-4.6 11.6-11 14C9.6 26.6 5 22 5 15V7z',
    legacyKey: 'ward.progress.v1',
  },
  {
    id: 'languages-grammars',
    title: 'Languages & Compilers',
    blurb: 'Formal languages, grammars, parsing and how compilers work',
    accent: '#d9822b',
    icon: 'M4 12h18M4 20h18M17 7l9 9-9 9',
    legacyKey: 'derive.progress.v1',
  },
  {
    id: 'ai-evaluation',
    title: 'AI Evaluation',
    blurb: 'How to measure what AI can and cannot do, and what a score lets you claim',
    accent: '#0f8f78',
    icon: 'M4 24a12 12 0 0 1 24 0M16 24l6-8',
  },
  {
    id: 'human-ai-interaction',
    title: 'Human-AI Interaction',
    blurb: 'How people and AI work together, taught through the core papers of the field',
    accent: '#97740f',
    icon: 'M3 16a9 9 0 1 0 18 0a9 9 0 1 0-18 0M11 16a9 9 0 1 0 18 0a9 9 0 1 0-18 0',
  },
  {
    id: 'self-improving-ai',
    title: 'Self-Improving AI',
    blurb: 'How AI improves its own answers, prompts, weights and code, taught through the core papers',
    accent: '#a63fb5',
    icon: 'M26 16a10 10 0 1 1-3-7.1M26 4v6h-6',
  },
]

export const RENAMED_COURSES: Readonly<Record<string, string>> = {
  'ml-ai': 'interpretability',
  'ai-in-practice': 'ai-systems',
}

export const COURSES_DIR = 'courses'

export const courseHref = (id: string) => `/${COURSES_DIR}/${id}/`

export const courseById = (id: string) => COURSES.find((course) => course.id === id)
