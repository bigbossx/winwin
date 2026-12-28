'use client'

import { useState } from 'react'
import { usePicked } from './Avatar'
import { Portrait } from './Character'
import { ErrorText, fieldClass } from './ui'
import { useSave } from './useSave'
import { api } from '@/lib/client'
import { CHARACTER_KEYS, characterOf, CHARACTERS, suggestCharacters, type CharacterKey } from '@/lib/badminton/characters'
import { splitNames } from '@/lib/badminton/names'
import type { Player } from '@/lib/badminton/player'

// Adds one person, or everyone in a pasted list of names, each with a character.
export default function NewPlayerInput({ players, onAdded }: {
  players: Player[]
  onAdded: (players: Player[]) => void // includes people who were already there
}) {
  const [text, setText] = useState<string | null>(null) // null = closed
  const { busy, error, setError, run } = useSave()
  const [picks, setPicks] = useState<(CharacterKey | undefined)[]>([]) // by position among the new names
  const [current, setCurrent] = useState(0) // whose character is being picked
  const picked = usePicked()
  const names = splitNames(text ?? '')
  const knownAs = (name: string) => players.find(p => p.name.toLowerCase() === name.toLowerCase())
  const fresh = names.filter(name => !knownAs(name))
  const characters = suggestCharacters(Math.max(fresh.length, 1), players.map(p => characterOf(p.id, picked[p.id])), picks)
  const active = Math.min(current, characters.length - 1)

  async function add() {
    const done: Player[] = []
    const ok = await run(async () => {
      for (const name of names) {
        done.push(knownAs(name) ?? await api<Player>('POST', '/api/badminton/players', { name, avatar: characters[fresh.indexOf(name)] }))
      }
    })
    if (done.length) onAdded(done)
    // Keep what's left for another try.
    const left = names.slice(done.length)
    setText(ok ? null : left.join(' '))
    setPicks(ok ? [] : characters.slice(fresh.findIndex(name => left.includes(name))))
    setCurrent(0)
  }

  function pick(key: CharacterKey) {
    setPicks(Array.from({ length: Math.max(picks.length, active + 1) }, (_, i) => (i === active ? key : picks[i])))
    if (active < fresh.length - 1) setCurrent(active + 1) // on to the next person
  }

  function close() {
    setText(null)
    setPicks([])
    setCurrent(0)
    setError('')
  }

  if (text === null) return <button type="button" onClick={() => setText('')} className="min-h-12 px-4 rounded-full border-2 border-dashed border-cobalt/40 text-base font-bold text-cobalt">+ 新球友</button>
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
          className={`flex-1 min-w-0 py-2 resize-none ${fieldClass}`} />
        <button type="button" disabled={busy || !names.length} onClick={add} className="min-h-11 px-5 rounded-xl bg-cobalt text-white font-bold disabled:opacity-40">
          {busy ? '添加中…' : names.length > 1 ? `添加 ${names.length} 人` : '添加'}
        </button>
        <button type="button" aria-label="取消添加" onClick={close} className="min-h-11 px-2">✕</button>
      </div>
      {fresh.length > 1 && (
        <div className="flex flex-wrap gap-2 pt-3">
          {fresh.map((name, i) => (
            <button key={i} type="button" aria-label={`给${name}选头像`} aria-pressed={i === active} onClick={() => setCurrent(i)}
              className={`inline-flex items-center gap-2 min-h-11 pl-1.5 pr-4 rounded-full text-sm font-bold ${i === active ? 'bg-ink text-white' : 'bg-white'}`}><Portrait character={characters[i]} className="size-8 rounded-full" />{name}</button>
          ))}
        </div>
      )}
      <p className="pt-3 pb-1.5 text-sm text-soft">{fresh.length > 1 ? `给${fresh[active]}选头像` : '选头像'}</p>
      <div className="grid grid-cols-6 gap-1.5 max-w-md">
        {CHARACTER_KEYS.map(key => (
          <button key={key} type="button" aria-label={CHARACTERS[key]} aria-pressed={characters[active] === key} disabled={busy} onClick={() => pick(key)}
            className={`flex justify-center rounded-xl p-1.5 transition active:scale-95 ${characters[active] === key ? 'bg-lemon' : 'bg-white hover:bg-haze'}`}><Portrait character={key} className="size-10 rounded-full" /></button>
        ))}
      </div>
      <ErrorText className="pt-2">{error}</ErrorText>
    </div>
  )
}
