'use client'

import { useRef } from 'react'
import { useRouter } from 'next/navigation'
import { FullAvatar, usePicked } from './Avatar'
import { FullCharacter } from './Character'
import { ErrorText } from './ui'
import { useSave } from './useSave'
import { api } from '@/lib/client'
import { CHARACTER_KEYS, characterOf, CHARACTERS, type CharacterKey } from '@/lib/badminton/characters'

// Someone's character, and a sheet to pick another with one tap.
export default function CharacterPicker({ id, name }: { id: string; name: string }) {
  const router = useRouter()
  const dialog = useRef<HTMLDialogElement>(null)
  const { busy, error, run } = useSave()
  const current = characterOf(id, usePicked()[id])

  async function pick(avatar: CharacterKey) {
    if (!await run(() => api('PUT', `/api/badminton/players/${id}/avatar`, { avatar }))) return
    dialog.current?.close()
    router.refresh()
  }

  return (
    <>
      <button type="button" aria-label={`给${name}换角色`} onClick={() => dialog.current?.showModal()} className="group shrink-0 flex flex-col items-center">
        <FullAvatar id={id} className="w-28 lg:w-36 transition group-hover:-translate-y-1" />
        <span className="mt-1 px-4 py-1.5 rounded-full bg-white/20 text-sm font-bold group-hover:bg-white/30">换角色</span>
      </button>
      <dialog ref={dialog} aria-label="选角色" onClick={e => { if (e.target === e.currentTarget) dialog.current?.close() }}
        className="m-auto w-[calc(100%-2rem)] max-w-xl max-h-[90dvh] rounded-2xl bg-white text-ink text-left backdrop:bg-ink/60">
        <div className="p-4 lg:p-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl font-black">{name}用哪个角色？</h2>
            <button type="button" aria-label="关闭" onClick={() => dialog.current?.close()} className="size-11 text-xl">✕</button>
          </div>
          <ErrorText className="mb-2">{error}</ErrorText>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {CHARACTER_KEYS.map(key => (
              <button key={key} type="button" disabled={busy} aria-pressed={current === key} onClick={() => pick(key)}
                className={`flex flex-col items-center rounded-xl pt-2 pb-2.5 text-sm font-bold transition active:scale-95 disabled:opacity-60 ${current === key ? 'bg-lemon' : 'bg-page hover:bg-haze'}`}>
                <FullCharacter character={key} className="w-20" />{CHARACTERS[key]}
              </button>
            ))}
          </div>
        </div>
      </dialog>
    </>
  )
}
