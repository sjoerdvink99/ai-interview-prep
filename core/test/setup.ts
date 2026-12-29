const memory = new Map<string, string>()

const canvas = {
  getContext: () => ({
    fillStyle: '#000000',
    createImageData: (width: number, height: number) => ({ data: new Uint8ClampedArray(width * height * 4) }),
    putImageData: () => {},
  }),
  toDataURL: () => 'data:,',
}

Object.assign(globalThis, {
  window: { addEventListener: () => {}, location: { hash: '' } },
  document: { createElement: () => ({ ...canvas }), documentElement: {}, compatMode: 'CSS1Compat' },
  getComputedStyle: () => ({ getPropertyValue: () => '#000000' }),
  localStorage: {
    getItem: (key: string) => memory.get(key) ?? null,
    setItem: (key: string, value: string) => void memory.set(key, value),
    removeItem: (key: string) => void memory.delete(key),
    clear: () => memory.clear(),
  },
})
