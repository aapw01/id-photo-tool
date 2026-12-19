'use client'

import { useEffect, useState } from 'react'
import { Analytics } from '@vercel/analytics/next'

// Keep one decision across client-side navigation, without storing a visitor ID.
export function VercelAnalytics({ sampleRate }: { sampleRate: number }) {
  const [enabled, setEnabled] = useState(sampleRate === 1)

  useEffect(() => {
    setEnabled(Math.random() < sampleRate)
  }, [sampleRate])

  return enabled ? <Analytics /> : null
}
