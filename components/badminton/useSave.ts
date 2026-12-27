'use client'

import { useState } from 'react'

// Busy flag and error message around anything that is saved. run() resolves to
// true when it worked; otherwise the reason is in `error`.
export function useSave() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function run(action: () => Promise<unknown>): Promise<boolean> {
    setBusy(true)
    setError('')
    try {
      await action()
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : '出错了，再试一次')
      return false
    } finally {
      setBusy(false)
    }
  }

  return { busy, error, setError, run }
}
