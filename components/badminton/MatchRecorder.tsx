'use client'

import { useState } from 'react'
import Link from 'next/link'
import CourtPicker from './CourtPicker'
import MatchList, { namesOf, type SavedMatch } from './MatchList'
import MatchTyper from './MatchTyper'
import OutingFields from './OutingFields'
import { ErrorText, primaryButton, textLink } from './ui'
import { useOuting } from './useOuting'
import { useSave } from './useSave'
import { api } from '@/lib/client'
import { courtOf, emptyCourt } from '@/lib/badminton/court'
import { formatDay, todayInChina } from '@/lib/badminton/day'
import type { MatchInput } from '@/lib/badminton/match'
import { NEW_VENUE, type OutingDraft } from '@/lib/badminton/outing'
import type { Venue } from '@/lib/badminton/queries'
import type { Player } from '@/types'

// Enter finished games one after another, by tapping on the court or typing.
export default function MatchRecorder({ players: initialPlayers, venues: initialVenues, outing, last, back }: {
  players: Player[] // regulars first
  venues: Venue[]
  outing: OutingDraft
  back: { href: string; label: string }
  last?: MatchInput // whoever played last is already on court
}) {
  const [players, setPlayers] = useState(initialPlayers)
  const { draft, venues, change, resolve } = useOuting(outing, initialVenues)
  const [editingOuting, setEditingOuting] = useState(!outing.venueId)
  const [typing, setTyping] = useState(false)
  const [court, setCourt] = useState(last ? courtOf(last) : emptyCourt)
  const [saved, setSaved] = useState<SavedMatch[]>([])
  const { error, run } = useSave()

  const addPlayer = (player: Player) => setPlayers(ps => [player, ...ps])
  const place = draft.venueId === NEW_VENUE ? draft.newVenue || '新球馆' : venues.find(v => v.id === draft.venueId)?.name ?? '没记球馆'

  // Saves in order and stops at the first failure; returns how many were saved.
  async function save(matches: MatchInput[]): Promise<number> {
    let done = 0
    await run(async () => {
      const where = await resolve()
      for (const match of matches) {
        const ids = await api<{ id: string; event_id: string }>('POST', '/api/badminton/matches', { ...where, ...match })
        setSaved(s => [{ ...match, ...ids }, ...s])
        done++
      }
    })
    return done
  }

  const undo = () => run(async () => {
    await api('DELETE', `/api/badminton/matches/${saved[0].id}`)
    setSaved(s => s.slice(1))
  })

  return (
    <>
      <div className="bg-flame px-5 pt-1">
        <div className="flex items-center justify-between">
          <Link href={back.href} className="inline-flex items-center min-h-11 text-sm font-bold">← {back.label}</Link>
          <div className="flex border-2 border-ink">
            {([[false, '点人记'], [true, '打字记']] as const).map(([value, label]) => (
              <button key={label} type="button" aria-pressed={typing === value} onClick={() => setTyping(value)}
                className={`min-h-10 px-4 text-sm font-bold ${typing === value ? 'bg-ink text-white' : ''}`}>{label}</button>
            ))}
          </div>
        </div>
        <h1>
          <button type="button" aria-expanded={editingOuting} onClick={() => setEditingOuting(o => !o)} className="flex items-center gap-2 min-h-11 w-full text-left">
            <span className="text-xl font-black truncate">{draft.date === todayInChina() ? '今天' : formatDay(draft.date)}，{place}</span>
            <span className="shrink-0 text-sm font-bold underline underline-offset-4">{editingOuting ? '好了' : '改'}</span>
          </button>
        </h1>
        {editingOuting && <div className="pb-3"><OutingFields value={draft} venues={venues} onChange={change} /></div>}
      </div>

      {typing
        ? <MatchTyper players={players} onSave={save} />
        : <CourtPicker players={players} onPlayerAdded={addPlayer} court={court} onCourtChange={setCourt} onScore={async m => (await save([m])) === 1} />}

      <ErrorText className="mx-5 mt-4">{error}</ErrorText>

      {saved.length > 0 && (
        <section className="px-5 pt-6" aria-live="polite">
          <div className="flex items-center justify-between gap-3 mb-1">
            <h2 className="text-xl font-black">刚记了 {saved.length} 局</h2>
            <button type="button" onClick={undo} className={textLink}>撤销上一局</button>
          </div>
          <MatchList matches={saved} names={namesOf(players)} />
          <Link href={`/badminton/${saved[0].event_id}`} className={`${primaryButton} mt-4`}>记完了，看战绩</Link>
        </section>
      )}
    </>
  )
}
