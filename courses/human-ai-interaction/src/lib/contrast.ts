export const FEATURES = ['legs', 'eyes', 'wings', 'stinger', 'compound eyes'] as const
export type Feature = (typeof FEATURES)[number]

export const ANIMALS = {
  spider: { legs: '8', eyes: '8', wings: '0', stinger: 'no', 'compound eyes': 'no' },
  beetle: { legs: '6', eyes: '2', wings: '2', stinger: 'no', 'compound eyes': 'yes' },
  bee: { legs: '6', eyes: '5', wings: '4', stinger: 'yes', 'compound eyes': 'yes' },
  fly: { legs: '6', eyes: '5', wings: '2', stinger: 'no', 'compound eyes': 'yes' },
} as const satisfies Record<string, Record<Feature, string>>

export type Animal = keyof typeof ANIMALS

export const differences = (fact: Animal, foil: Animal) => FEATURES.filter((feature) => ANIMALS[fact][feature] !== ANIMALS[foil][feature])
