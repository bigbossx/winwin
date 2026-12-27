'use client'

import { useRouter } from 'next/navigation'
import { ErrorText, primaryButton } from './ui'
import { useSave } from './useSave'

export const labelClass = 'text-sm font-medium'

// The shell of every edit page: save, show what went wrong, go back when done.
export default function EditForm({ onSave, doneHref, children }: {
  onSave: () => Promise<unknown>
  doneHref: string
  children: React.ReactNode
}) {
  const router = useRouter()
  const { busy, error, run } = useSave()

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!await run(onSave)) return
    router.push(doneHref)
    router.refresh()
  }

  return (
    <form onSubmit={submit} className="p-5 flex flex-col gap-4">
      {children}
      <ErrorText>{error}</ErrorText>
      <button type="submit" disabled={busy} className={primaryButton}>{busy ? '保存中…' : '保存'}</button>
    </form>
  )
}
