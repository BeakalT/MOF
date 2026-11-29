import { unstable_cache } from 'next/cache'

/** Tag on every cached piece of published content. Any change in the admin clears it (hooks/revalidate.ts). */
export const CONTENT_TAG = 'site-content'

/**
 * Pages render on every visit (they need a fresh CSP nonce each time), so the published content they read
 * is cached across visits instead: the database is asked again only after something is published, or after
 * an hour as a safety net. Arguments become part of the cache key.
 */
export const cached = <A extends unknown[], R>(key: string, fn: (...args: A) => Promise<R>) =>
  unstable_cache(fn, ['mof', key], { tags: [CONTENT_TAG], revalidate: 3600 })

/**
 * In-memory copy of the published site, for data too large for Next's data cache (2 MB limit).
 * Cleared by the same hook that clears the data cache (hooks/revalidate.ts), and after an hour as a safety net.
 */
// kept on globalThis: Next bundles the admin API and the pages separately, and both must see the same copy
const g = globalThis as unknown as { __mofMemo?: Map<string, { at: number; value: Promise<unknown> }> }
const memoStore = (g.__mofMemo ??= new Map())
export function memo<R>(key: string, fn: () => Promise<R>, ttlMs = 3600_000): () => Promise<R> {
  return () => {
    const hit = memoStore.get(key)
    if (hit && Date.now() - hit.at < ttlMs) return hit.value as Promise<R>
    const value = fn().catch((e) => { memoStore.delete(key); throw e })
    memoStore.set(key, { at: Date.now(), value })
    return value
  }
}
export const clearMemo = () => memoStore.clear()
