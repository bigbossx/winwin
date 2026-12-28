'use client'

import { useState } from 'react'
import { ErrorText } from './ui'
import { useSave } from './useSave'
import { api } from '@/lib/client'
import { splitNames } from '@/lib/badminton/names'
import type { Player } from '@/types'

// Adds one person, or everyone in a pasted list of names.
export default function NewPlayerInput({ players, onAdded }: {
  players: Player[]
  onAdded: (players: Player[]) => void // includes people who were already there
}) {
  const [text, setText] = useState<string | null>(null) // null = closed
  const { busy, error, setError, run } = useSave()
  const names = splitNames(text ?? '')

  async function add() {
    const done: Player[] = []
    const ok = await run(async () => {
      for (const name of names) {
        const known = players.find(p => p.name.toLowerCase() === name.toLowerCase())
        done.push(known ?? await api<Player>('POST', '/api/badminton/players', { name }))
      }
    })
    if (done.length) onAdded(done)
    setText(ok ? null : names.slice(done.length).join(' ')) // keep what's left for another try
  }

  function close() {
    setText(null)
    setError('')
  }

  if (text === null) return <button type="button" onClick={() => setText('')} className="min-h-11 px-3 text-base underline underline-offset-4">+ 新球友</button>
  return (
    <div className="w-full">
      <div className="flex gap-2">
        {/* A textarea, because a one-line input glues pasted lines together. */}
        <textarea autoFocus rows={2} aria-label="新球友名字" placeholder={'名字，可以一次写好几个\n阿伟 小林 Mia'} value={text} onChange={e => setText(e.target.value)}
          onKeyDown={e => {
            if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
            e.preventDefault()
            if (names.length && !busy) add()
          }}
          className="flex-1 min-w-0 px-3 py-2 border-2 border-ink bg-white text-base outline-none resize-none" />
        <button type="button" disabled={busy || !names.length} onClick={add} className="min-h-11 px-4 bg-ink text-white font-bold disabled:opacity-40">
          {busy ? '添加中…' : names.length > 1 ? `添加 ${names.length} 人` : '添加'}
        </button>
        <button type="button" aria-label="取消添加" onClick={close} className="min-h-11 px-2">✕</button>
      </div>
      <ErrorText className="pt-2">{error}</ErrorText>
    </div>
  )
}
