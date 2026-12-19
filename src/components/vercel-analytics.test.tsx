import { render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { VercelAnalytics } from './vercel-analytics'

vi.mock('@vercel/analytics/next', () => ({ Analytics: () => <span>analytics</span> }))

afterEach(() => {
  vi.restoreAllMocks()
})

describe('VercelAnalytics', () => {
  it.each([
    [0, 0, false],
    [0.5, 0.4, true],
    [0.5, 0.6, false],
    [1, 0.99, true],
  ] as const)('keeps the same sample at rate %s and draw %s', (rate, draw, enabled) => {
    const random = vi.spyOn(Math, 'random').mockReturnValue(draw)
    const view = render(<VercelAnalytics sampleRate={rate} />)
    expect(Boolean(view.queryByText('analytics'))).toBe(enabled)
    random.mockReturnValue(draw < 0.5 ? 0.9 : 0.1)
    view.rerender(<VercelAnalytics sampleRate={rate} />)
    expect(Boolean(view.queryByText('analytics'))).toBe(enabled)
  })
})
