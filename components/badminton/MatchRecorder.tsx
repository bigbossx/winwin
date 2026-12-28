'use client'

import { useState } from 'react'
import Link from 'next/link'
import Icon from './Icon'
import MatchList, { namesOf, type SavedMatch } from './MatchList'
import MatchNote from './MatchNote'
import OutingFields from './OutingFields'
import TeamPicker from './TeamPicker'
import { Band, card, ErrorText, primaryButton, wrap } from './ui'
import { useOuting } from './useOuting'
import { useSave } from './useSave'
import { api } from '@/lib/client'
import { courtOf, emptyCourt, enter } from '@/lib/badminton/court'
import { formatDay, todayInChina } from '@/lib/badminton/day'
import { playerIds, type MatchInput } from '@/lib/badminton/match'
import { addMissing } from '@/lib/badminton/names'
import { NEW_VENUE, type OutingDraft } from '@/lib/badminton/outing'
import type { Venue } from '@/lib/badminton/queries'
import { pairsOf } from '@/lib/badminton/recap'
import type { Player } from '@/lib/badminton/player'

type Earlier = SavedMatch & { date: string }

// Enter finished games one after another. Whoever played last stays on.
export default function MatchRecorder({ players: initialPlayers, venues: initialVenues, outing, earlier, back }: {
  players: Player[] // regulars first
  venues: Venue[]
  outing: OutingDraft
  earlier: Earlier[] // recent games, newest first
  back: string
}) {
  const [players, setPlayers] = useState(initialPlayers)
  const { draft, venues, change, resolve } = useOuting(outing, initialVenues)
  const [editingOuting, setEditingOuting] = useState(false)
  const [court, setCourt] = useState(earlier[0] ? courtOf(earlier[0]) : emptyCourt)
  const [saved, setSaved] = useState<Earlier[]>([]) // on this screen, newest first
  const { busy, error, run } = useSave()

  const played = [...saved, ...earlier]
  const sameDay = played.filter(m => m.date === draft.date)
  const last: Earlier | undefined = saved[0]
  // Whoever already played today is here, so they come first; then the regulars.
  const here = new Set(sameDay.flatMap(playerIds))
  const byLikelihood = [...players.filter(p => here.has(p.id)), ...players.filter(p => !here.has(p.id))]

  function addPlayers(added: Player[]) {
    setPlayers(ps => addMissing(ps, added))
    setCourt(c => added.map(p => p.id).reduce(enter, c))
  }

  const place = draft.venueId === NEW_VENUE ? draft.newVenue.name || '新球馆' : venues.find(v => v.id === draft.venueId)?.name ?? '没选球馆'

  const save = (match: MatchInput) => run(async () => {
    const where = await resolve()
    const { id } = await api<{ id: string }>('POST', '/api/badminton/matches', { ...where, ...match })
    setSaved(s => [{ ...match, id, note: null, date: where.date }, ...s])
  })

  const undo = () => run(async () => {
    await api('DELETE', `/api/badminton/matches/${last.id}`)
    setSaved(s => s.slice(1))
  })

  return (
    <>
      <Band className="pt-2 pb-3">
        <div className="flex items-center gap-2">
          <Link href={back} aria-label="返回" className="shrink-0 inline-flex items-center min-h-12 pr-3 text-xl font-black">←</Link>
          <h1 className="min-w-0 flex-1">
            <button type="button" title="改日期或球馆" aria-expanded={editingOuting} onClick={() => setEditingOuting(o => !o)} className="flex items-center gap-3 min-h-12 max-w-full text-left">
              <span className="text-lg font-black truncate">{draft.date === todayInChina() ? '今天' : formatDay(draft.date)}，{place}</span>
              <span className="shrink-0 size-9 inline-flex items-center justify-center rounded-full bg-white/20"><Icon name={editingOuting ? 'check' : 'pencil'} className="size-5" /></span>
            </button>
          </h1>
        </div>
        {editingOuting && <div className={`${card} text-ink p-4 mb-2 max-w-2xl`}><OutingFields value={draft} venues={venues} onChange={change} /></div>}
        {/* Always one line, so nothing moves under the finger after saving. */}
        <div className="flex items-center justify-between gap-3 min-h-11">
          <p role="status" className="text-base font-bold">{last ? `✓ 已记 ${last.score_a}:${last.score_b}，接着记第 ${sameDay.length + 1} 局` : `第 ${sameDay.length + 1} 局`}</p>
          {last && <button type="button" disabled={busy} onClick={undo} className="shrink-0 min-h-11 px-5 rounded-full bg-white text-ink text-sm font-black disabled:opacity-40">撤销</button>}
        </div>
      </Band>

      <div className={`${wrap} pt-4 lg:pt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px]`}>
        <div className="min-w-0">
          <ErrorText className="mb-3">{error}</ErrorText>
          <TeamPicker players={byLikelihood} pairs={pairsOf(played)} onPlayersAdded={addPlayers} court={court} onCourtChange={setCourt} onScore={save} />
        </div>
        {sameDay.length > 0 && (
          <section>
            <h2 className="text-xl font-black mb-2">这天打了 {sameDay.length} 局</h2>
            {last && <MatchNote key={last.id} matchId={last.id} note={last.note} onSaved={note => setSaved(s => s.map((m, i) => (i ? m : { ...m, note })))} />}
            <MatchList matches={sameDay} names={namesOf(players)} />
            <Link href={`/badminton/${draft.date}`} className={`${primaryButton} w-full mt-4`}>打完了，看战报</Link>
          </section>
        )}
      </div>
    </>
  )
}
