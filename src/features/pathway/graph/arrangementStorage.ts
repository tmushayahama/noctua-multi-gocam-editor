import type { Arrangement } from './arrangement'

const STORAGE_KEY = 'multi-gocam-arrangements'
/** The ones that were changed last. */
const MAX_KEPT = 30

interface KeptArrangement {
  /** What is shown: the models and how they are joined and drawn. */
  key: string
  arrangement: Arrangement
}

/** In whole pixels, which takes much less room. */
const write = (kept: KeptArrangement[]) =>
  JSON.stringify(kept, (_key, value: unknown) =>
    typeof value === 'number' ? Math.round(value) : value
  )

const readAll = (): KeptArrangement[] => {
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(kept) ? kept : []
  } catch {
    return []
  }
}

/** How the curator arranged this the last time, in this browser. */
export const readArrangement = (key: string) =>
  readAll().find(kept => kept.key === key)?.arrangement ?? null

/** Null forgets it. */
export const keepArrangement = (key: string, arrangement: Arrangement | null) => {
  const others = readAll().filter(kept => kept.key !== key)
  let kept = arrangement ? [{ key, arrangement }, ...others].slice(0, MAX_KEPT) : others
  for (;;) {
    try {
      return localStorage.setItem(STORAGE_KEY, write(kept))
    } catch {
      // The browser has no more room, or keeps nothing at all.
      if (kept.length === 0) return
      kept = kept.slice(0, Math.floor(kept.length / 2))
    }
  }
}
