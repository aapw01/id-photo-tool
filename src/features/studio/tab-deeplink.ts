'use client'

import { useEffect } from 'react'
import { useSearchParams } from 'next/navigation'

import { useStudioTabStore, type StudioTab } from './studio-tab-store'

const VALID_TABS: readonly StudioTab[] = ['background', 'size', 'layout', 'export']

/**
 * Parse a raw `?tab=` query value into a known StudioTab, or `null`
 * if it's missing / invalid / wrong shape. Lower-cased before lookup
 * so `?tab=Export` still works.
 */
export function parseTabParam(raw: string | null | undefined): StudioTab | null {
  if (typeof raw !== 'string') return null
  const trimmed = raw.trim().toLowerCase()
  if (!trimmed) return null
  return (VALID_TABS as readonly string[]).includes(trimmed) ? (trimmed as StudioTab) : null
}

/** Keep shareable tab URLs in sync without fetching the static Studio page again. */
export function useTabDeeplink() {
  const rawTab = useSearchParams().get('tab')
  const tab = useStudioTabStore((s) => s.tab)
  const setTab = useStudioTabStore((s) => s.setTab)

  useEffect(() => {
    const parsed = parseTabParam(rawTab)
    if (parsed && parsed !== useStudioTabStore.getState().tab) setTab(parsed)
  }, [rawTab, setTab])

  useEffect(() => {
    // A new deep link may have just changed the store in the previous effect.
    if (tab !== useStudioTabStore.getState().tab || rawTab === tab) return
    const url = new URL(window.location.href)
    url.searchParams.set('tab', tab)
    window.history.replaceState(null, '', url)
  }, [rawTab, tab])
}
