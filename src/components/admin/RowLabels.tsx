'use client'
import { useRowLabel } from '@payloadcms/ui'

/** Shows each document or entry by its title in collapsed lists. */
export function TitleRowLabel() {
  const { data, rowNumber } = useRowLabel<{ title?: string }>()
  return <span>{data?.title || `Item ${String((rowNumber ?? 0) + 1).padStart(2, '0')}`}</span>
}
