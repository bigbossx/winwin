'use client'

import { useEffect, useState } from 'react'

const KEY = 'badminton-here'

// Who came on a given day. Kept on this phone only, for the last day used.
export function useAttendance(date: string) {
  const [saved, setSaved] = useState<{ date: string; ids: string[] } | null>(null)
  const [ready, setReady] = useState(false) // storage has been read

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(KEY) ?? 'null')
      if (typeof stored?.date === 'string' && Array.isArray(stored.ids)) setSaved(stored)
    } catch { /* storage is off or broken: start empty */ }
    setReady(true)
  }, [])

  function save(ids: string[]) {
    const next = { date, ids }
    setSaved(next)
    try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* lasts until the page is closed */ }
  }

  return { ids: saved?.date === date ? saved.ids : [], ready, save }
}
