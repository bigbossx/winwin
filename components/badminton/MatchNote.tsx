'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ErrorText, primaryButton, textLink } from './ui'
import { useSave } from './useSave'
import { api } from '@/lib/client'

// One sentence about a match worth remembering. Saving an empty one removes it.
export default function MatchNote({ matchId, note, onSaved }: {
  matchId: string
  note: string | null
  onSaved?: (note: string | null) => void
}) {
  const router = useRouter()
  const [text, setText] = useState<string | null>(null) // null = closed
  const { busy, error, run } = useSave()

  async function save() {
    const ok = await run(async () => {
      const saved = await api<{ note: string | null }>('PUT', `/api/badminton/matches/${matchId}/note`, { note: text })
      onSaved?.(saved.note)
    })
    if (!ok) return
    setText(null)
    router.refresh()
  }

  if (text === null) return <button type="button" onClick={() => setText(note ?? '')} className={textLink}>{note ? '改高光时刻' : '记一笔高光时刻'}</button>
  return (
    <div className="py-2">
      <textarea autoFocus rows={2} maxLength={200} aria-label="高光时刻" placeholder="例如 阿伟 19:20 连救三个赛点" value={text} onChange={e => setText(e.target.value)}
        className="block w-full px-3 py-2 border-2 border-ink bg-white text-base outline-none resize-none focus:border-cobalt" />
      <div className="flex items-center gap-4 mt-2">
        <button type="button" disabled={busy} onClick={save} className={`${primaryButton} !min-h-11 !text-base`}>{busy ? '保存中…' : '记下'}</button>
        <button type="button" onClick={() => setText(null)} className={textLink}>取消</button>
      </div>
      <ErrorText className="pt-2">{error}</ErrorText>
    </div>
  )
}
