'use client'

import { useRef } from 'react'
import { useRouter } from 'next/navigation'
import { ErrorText, quietButton } from './ui'
import { useSave } from './useSave'
import { api } from '@/lib/client'

export default function DeleteButton({ path, label, title, description, doneHref }: {
  path: string
  label: string
  title: string
  description?: string
  doneHref: string
}) {
  const router = useRouter()
  const dialog = useRef<HTMLDialogElement>(null)
  const { busy, error, run } = useSave()

  async function handleDelete() {
    const ok = await run(() => api('DELETE', path))
    dialog.current?.close()
    if (!ok) return
    router.push(doneHref)
    router.refresh()
  }

  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className="min-h-11 px-3 text-sm text-alert font-bold hover:underline underline-offset-4">{label}</button>
      <dialog ref={dialog} aria-label={title} className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl p-6 bg-white text-ink text-left backdrop:bg-ink/60">
        <p className="text-lg font-black">{title}</p>
        {description && <p className="text-soft mt-1">{description}</p>}
        <div className="flex justify-end gap-2 mt-6">
          <button type="button" autoFocus onClick={() => dialog.current?.close()} className={quietButton}>取消</button>
          <button type="button" disabled={busy} onClick={handleDelete} className="min-h-11 px-6 rounded-full bg-alert text-white text-sm font-bold disabled:opacity-40">删除</button>
        </div>
      </dialog>
      <ErrorText>{error}</ErrorText>
    </>
  )
}
