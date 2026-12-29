import { useSyncExternalStore } from 'react'

function subscribe(listener: () => void) {
  window.addEventListener('hashchange', listener)
  return () => window.removeEventListener('hashchange', listener)
}

const read = () => window.location.hash.slice(1) || '/'

export const useRoute = () => useSyncExternalStore(subscribe, read, read)

export const href = (path: string) => `#${path}`
