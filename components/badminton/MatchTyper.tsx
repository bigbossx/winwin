'use client'

import { useState } from 'react'
import { MatchLine, namesOf } from './MatchList'
import { primaryButton } from './ui'
import { parseMatchLine, type MatchInput } from '@/lib/badminton/match'
import type { Player } from '@/types'

// One game per line, the way people report scores in a group chat.
export default function MatchTyper({ players, suggested, onSave }: {
  players: Player[]
  suggested: Player[] // names to tap instead of typing
  onSave: (matches: MatchInput[]) => Promise<number> // resolves to how many were saved, in order
}) {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const names = namesOf(players)
  const lines = text.split('\n').filter(l => l.trim()).map(line => ({ line, result: parseMatchLine(line, players) }))
  const good = lines.flatMap(({ result }) => ('error' in result ? [] : [result]))

  // Keeps the lines that weren't understood or saved, so they can be fixed.
  async function save() {
    setBusy(true)
    let left = await onSave(good)
    setText(lines.filter(({ result }) => 'error' in result || left-- <= 0).map(l => l.line).join('\n'))
    setBusy(false)
  }

  return (
    <>
      <div className="bg-flame px-5 pb-5">
        <label htmlFor="lines" className="block text-sm font-medium mb-2">一行一局，名字和比分随便怎么写，也可以直接从群里粘贴</label>
        <textarea id="lines" rows={5} value={text} onChange={e => setText(e.target.value)} spellCheck={false}
          placeholder={'阿伟小林 21 17 Mia老陈\n大刘赢阿杰 21:15'}
          className="block w-full px-4 py-3 bg-white text-lg leading-relaxed outline-none resize-none placeholder:text-faded" />
        <div className="flex flex-wrap gap-1.5 mt-3">
          {suggested.slice(0, 12).map(p => (
            <button key={p.id} type="button" onClick={() => setText(t => t + p.name)} className="min-h-11 px-3 bg-ink text-white text-sm font-bold">{p.name}</button>
          ))}
        </div>
      </div>
      {lines.length > 0 && (
        <div className="bg-cobalt text-white px-5 pt-4 pb-6">
          <h2 className="text-xl font-black mb-2">认出 {good.length} 局</h2>
          <ul>
            {lines.map(({ line, result }, i) => (
              <li key={i} className="border-t-2 border-white/35">
                {'error' in result
                  ? <span className="block py-3"><b className="block break-all">{line}</b><span className="text-sm text-lemon">{result.error}</span></span>
                  : <MatchLine match={result} names={names} onDark />}
              </li>
            ))}
          </ul>
          <button type="button" disabled={busy || good.length === 0} onClick={save}
            className={`${primaryButton} w-full mt-4 !bg-lemon !text-ink`}>{busy ? '保存中…' : `记下这 ${good.length} 局`}</button>
        </div>
      )}
    </>
  )
}
