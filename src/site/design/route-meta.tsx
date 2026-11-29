'use client'
import type { ReactNode } from 'react'
import { RouteMeta } from './vue-compat'
export function RouteMetaProvider({ title, path, children }: { title?: string; path?: string; children: ReactNode }) {
  return <RouteMeta.Provider value={{ title, path }}>{children}</RouteMeta.Provider>
}
