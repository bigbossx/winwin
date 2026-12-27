'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import ConfirmModal from '@/components/ConfirmModal'
import { ErrorText } from './ui'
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
  const [open, setOpen] = useState(false)
  const { error, run } = useSave()

  async function handleDelete() {
    setOpen(false)
    if (!await run(() => api('DELETE', path))) return
    router.push(doneHref)
    router.refresh()
  }

  return (
    <>
      <ConfirmModal open={open} title={title} description={description} confirmLabel="删除" cancelLabel="取消" onConfirm={handleDelete} onCancel={() => setOpen(false)} />
      <button type="button" onClick={() => setOpen(true)} className="min-h-11 px-3 text-sm text-alert font-bold">{label}</button>
      <ErrorText>{error}</ErrorText>
    </>
  )
}
