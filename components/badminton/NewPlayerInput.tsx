'use client'

import { useState } from 'react'
import { ErrorText } from './ui'
import { useSave } from './useSave'
import { api } from '@/lib/client'
import type { Player } from '@/types'

export default function NewPlayerInput({ onAdded }: { onAdded: (player: Player) => void }) {
  const [name, setName] = useState<string | null>(null) // null = closed
  const { busy, error, setError, run } = useSave()

  const add = () => run(async () => {
    onAdded(await api<Player>('POST', '/api/badminton/players', { name }))
    setName(null)
  })

  function close() {
    setName(null)
    setError('')
  }

  if (name === null) return <button type="button" onClick={() => setName('')} className="min-h-11 px-3 text-base underline underline-offset-4">+ 新球友</button>
  return (
    <div className="w-full">
      <div className="flex gap-2">
        <input autoFocus type="text" aria-label="新球友名字" placeholder="名字" value={name} onChange={e => setName(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && name.trim() && !busy) add() }}
          className="flex-1 min-w-0 min-h-11 px-3 border-2 border-ink text-base outline-none" />
        <button type="button" disabled={busy || !name.trim()} onClick={add} className="min-h-11 px-4 bg-ink text-white font-bold disabled:opacity-40">添加</button>
        <button type="button" aria-label="取消添加" onClick={close} className="min-h-11 px-2">✕</button>
      </div>
      <ErrorText className="pt-2">{error}</ErrorText>
    </div>
  )
}
