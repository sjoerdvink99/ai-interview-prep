import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'why-prompting-is-hard': 'One good answer shows that a prompt can work and not that it does.',
    'the-gulf-of-envisioning': 'You must know what is possible, how to say it and what you want before you see anything.',
    'beyond-the-chat-box': 'Chat suits questions, while pointing, steps and canvases suit making things.',
    'shared-representations': 'A small description that both can change keeps the person in control.',
    'writing-with-ai': 'An assistant that finishes your sentences takes part in your thinking.',
    'programming-with-ai': 'Programmers use AI to go faster or to explore, and spend much time checking.',
  },
  terms: [
    ['Capability gap', 'Not knowing what the model can do and how to set up the task'],
    ['Instruction gap', 'Not knowing how to say it'],
    ['Intentionality gap', 'Not knowing what the result should look like'],
    ['Metacognition', 'Watching and steering your own thinking'],
    ['Chain', 'A task cut into steps that build on each other'],
    ['Shared representation', 'A description that both the person and the AI can read and change'],
    ['Acceleration', 'You know what to write, and the AI writes it faster'],
    ['Exploration', 'You look for a way, and the AI shows some'],
  ],
  numbers: [
    ['50% faster', 'Editing by pointing instead of chatting, in the DirectGPT study'],
    ['35% to 45%', 'People who call social media good, after writing with an assistant in favor of it'],
    ['22%', 'Share of a coding session spent on checking suggestions'],
  ],
  rules: [
    'Test a prompt on many different cases after every change.',
    'Show options and assumptions early.',
    'Give the result a place outside the chat.',
    'Put a small, checked description in the middle.',
    'Measure influence and sameness, not only speed.',
  ],
} satisfies Cheatsheet
