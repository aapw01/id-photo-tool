import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useStudioTabStore } from './studio-tab-store'
import { parseTabParam, useTabDeeplink } from './tab-deeplink'

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(window.location.search),
}))

describe('useTabDeeplink', () => {
  afterEach(() => {
    useStudioTabStore.getState().resetVisited()
    window.history.replaceState(null, '', '/')
  })

  it('syncs tabs locally and preserves the deep link, other params and fragment', () => {
    window.history.replaceState(null, '', '/en/studio?spec=us-visa&tab=size#editor')
    const length = window.history.length
    const { unmount } = renderHook(useTabDeeplink)
    expect(useStudioTabStore.getState().tab).toBe('size')
    expect(window.location.search).toBe('?spec=us-visa&tab=size')
    act(() => useStudioTabStore.getState().setTab('layout'))
    expect(window.location.search).toBe('?spec=us-visa&tab=layout')
    expect(window.location.hash).toBe('#editor')
    expect(window.history.length).toBe(length)
    unmount()
  })
})

describe('parseTabParam', () => {
  it('accepts each known tab id', () => {
    expect(parseTabParam('background')).toBe('background')
    expect(parseTabParam('size')).toBe('size')
    expect(parseTabParam('layout')).toBe('layout')
    expect(parseTabParam('export')).toBe('export')
  })

  it('is case-insensitive and trims whitespace', () => {
    expect(parseTabParam('Background')).toBe('background')
    expect(parseTabParam(' EXPORT ')).toBe('export')
  })

  it('returns null for unknown values', () => {
    expect(parseTabParam('history')).toBeNull()
    expect(parseTabParam('foo')).toBeNull()
  })

  it('returns null for empty / null / undefined / non-string input', () => {
    expect(parseTabParam('')).toBeNull()
    expect(parseTabParam(null)).toBeNull()
    expect(parseTabParam(undefined)).toBeNull()
    expect(parseTabParam(42 as unknown as string)).toBeNull()
  })
})
