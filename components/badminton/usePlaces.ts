'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/client'
import type { Place } from '@/lib/badminton/venue'

// Searches shortly after typing stops. An empty query searches nothing.
export function usePlaces(query: string) {
  const [result, setResult] = useState<{ query: string; places: Place[]; error: string } | null>(null)
  const q = query.trim()

  useEffect(() => {
    if (q.length < 2) return
    let stale = false
    const timer = setTimeout(async () => {
      try {
        const places = await api<Place[]>('GET', `/api/badminton/places?q=${encodeURIComponent(q)}`)
        if (!stale) setResult({ query: q, places, error: '' })
      } catch (e) {
        if (!stale) setResult({ query: q, places: [], error: e instanceof Error ? e.message : '搜索失败' })
      }
    }, 500)
    return () => { stale = true; clearTimeout(timer) }
  }, [q])

  return result?.query === q ? result : null
}
