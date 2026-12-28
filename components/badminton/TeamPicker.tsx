'use client'

import { useState } from 'react'
import Avatar, { PickedProvider, usePicked } from './Avatar'
import Icon from './Icon'
import { namesOf } from './MatchList'
import NewPlayerInput from './NewPlayerInput'
import ScorePad from './ScorePad'
import { ErrorText, inlineAction, primaryButton } from './ui'
import { bringOn, enter, isFull, matchOf, onCourt, otherSide, swap, toggleSize, type Court, type Scores, type Side } from '@/lib/badminton/court'
import { validateMatch, type MatchInput } from '@/lib/badminton/match'
import type { Pair } from '@/lib/badminton/recap'
import type { Player } from '@/lib/badminton/player'

const NOT_FULL = '两边人还没选齐'
const FIRST = 12 // names shown before 更多
const UNNAMED = { a: '左边', b: '右边' }

// Two teams on either side of the net, seen from above. Tap who won, tap the score: that's a game. Tap two
// names to swap them, or 换搭档 to bring on a pair that played before.
export default function TeamPicker({ players, pairs = [], onPlayersAdded, court, onCourtChange, onScore, editing }: {
  players: Player[] // most likely to play first
  pairs?: Pair[]
  onPlayersAdded: (players: Player[]) => void
  court: Court
  onCourtChange: (court: Court) => void
  onScore: (match: MatchInput) => Promise<boolean> // resolves true when saved
  editing?: Scores // current scores; then nothing is saved until 保存修改
}) {
  const [held, setHeld] = useState<string | null>(null) // the person waiting to be swapped
  const [pairing, setPairing] = useState<Side | null>(null) // the side getting another pair
  const [scores, setScores] = useState(editing)
  const [winner, setWinner] = useState<Side | null>(editing ? (editing.a > editing.b ? 'a' : 'b') : null)
  const [everyone, setEveryone] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  // Someone just added is not in what the layout loaded yet.
  const picked = { ...Object.fromEntries(players.map(p => [p.id, p.avatar ?? null])), ...usePicked() }
  const names = namesOf(players)
  const nameOf = (id: string) => names.get(id) ?? '?'
  const full = isFull(court)
  const isPlaying = (id: string) => onCourt(court).includes(id)
  const team = (side: Side) => court[side].flatMap(id => (id ? [nameOf(id)] : [])).join('、') || UNNAMED[side]
  const bench = players.filter(p => !isPlaying(p.id))
  const others = (side: Side) => pairs.filter(p => p.ids.every(id => names.has(id)) && !p.ids.every(id => court[side].includes(id))
    && !p.ids.every(id => court[otherSide(side)].includes(id))).slice(0, 8)

  function change(next: Court) {
    onCourtChange(next)
    setHeld(null)
    setPairing(null)
    setError('')
  }

  function tap(id: string) {
    setPairing(null)
    if (held === id) return setHeld(null)
    if (held && (isPlaying(id) || isPlaying(held))) return change(swap(court, held, id))
    if (!isPlaying(id) && !full) return change(enter(court, id))
    setHeld(id)
  }

  function pickWinner(side: Side) {
    setHeld(null)
    setPairing(null)
    setError(full ? '' : NOT_FULL)
    if (!full) return
    if (!editing && winner === side) return setWinner(null) // changed their mind
    if (scores && side !== winner) setScores({ a: scores.b, b: scores.a })
    setWinner(side)
  }

  function pickScore(won: number, lost: number) {
    const next = winner === 'a' ? { a: won, b: lost } : { a: lost, b: won }
    if (editing) setScores(next)
    else submit(next)
  }

  async function submit(final: Scores) {
    const match = matchOf(court, final)
    const invalid = full ? validateMatch(match) : NOT_FULL
    if (invalid) return setError(invalid)
    setBusy(true)
    const saved = await onScore(match)
    setBusy(false)
    if (saved && !editing) setWinner(null)
  }

  const choosing = !winner || !!editing
  const hint = pairing ? '点一对搭档，整队换上'
    : held ? `点一个人，和${nameOf(held)}换`
      : !full ? '点名字上场，选齐了再点奖杯' : editing ? '换人：点场上的名字，再点要换的人' : '哪队赢了点奖杯，换人点名字'

  return (
    <PickedProvider value={picked}>
      <div className="relative rounded-2xl bg-cobalt overflow-hidden grid grid-cols-2 gap-x-6 lg:gap-x-12 p-4 lg:p-8">
        <Lines />
        {(['a', 'b'] as const).map(side => (
          <div key={side} role="group" aria-label={UNNAMED[side]} className="relative flex flex-col gap-2 lg:gap-3 min-w-0">
            {court[side].map((id, i) => (id ? (
              <button key={i} type="button" aria-label={nameOf(id)} aria-pressed={held === id} disabled={!choosing} onClick={() => tap(id)}
                className={`min-h-13 lg:min-h-16 min-w-0 flex items-center justify-center gap-2 px-2.5 rounded-full text-lg lg:text-xl font-black transition active:scale-[.97] ${held === id ? 'bg-ink text-white ring-3 ring-white' : 'bg-white text-ink'}`}><Avatar id={id} size="sm" /><span className="truncate">{nameOf(id)}</span></button>
            ) : (
              <span key={i} className="min-h-13 lg:min-h-16 flex items-center justify-center rounded-full border-2 border-dashed border-white/70 bg-cobalt text-white text-sm font-bold">空位</span>
            )))}
            <button type="button" aria-label={`${team(side)}赢了`} title="这队赢了" aria-pressed={winner === side} disabled={busy} onClick={() => pickWinner(side)}
              className={`mt-1 flex items-center justify-center min-h-14 lg:min-h-18 rounded-full text-lg lg:text-xl font-black transition active:scale-[.97] ${!full ? 'bg-cobalt text-white/50 ring-2 ring-inset ring-white/25' : !winner ? 'bg-lemon text-ink hover:brightness-105' : winner === side ? 'bg-lemon text-ink ring-4 ring-white/50' : 'bg-cobalt text-white ring-2 ring-inset ring-white/60'}`}>
              {scores ? `${scores[side]} 分` : <Icon name="trophy" className="size-8" />}
            </button>
          </div>
        ))}
      </div>

      {choosing && (
        <div className="pt-2">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            {(['a', 'b'] as const).map((side, i) => (
              <span key={side} className={`min-h-11 text-center ${i ? 'order-3' : 'order-1'}`}>
                {court[side].length === 2 && others(side).length > 0 && (
                  <button type="button" aria-label={`${UNNAMED[side]}换搭档`} aria-expanded={pairing === side} onClick={() => { setHeld(null); setPairing(p => (p === side ? null : side)) }}
                    className={`w-full inline-flex items-center justify-center gap-1.5 ${inlineAction}`}>{pairing === side ? '不换了' : <><Icon name="swap" className="size-5" />换搭档</>}</button>
                )}
              </span>
            ))}
            <button type="button" onClick={() => change(toggleSize(court))} className={`order-2 ${inlineAction}`}>改成{court.a.length === 1 ? '双打' : '单打'}</button>
          </div>
          <p className="text-sm text-soft pt-1 pb-3" aria-live="polite">{hint}</p>
          {pairing ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
              {others(pairing).map(({ ids }) => (
                <button key={ids.join()} type="button" onClick={() => change(bringOn(court, pairing, ids))}
                  className="min-h-13 px-4 rounded-full bg-white text-base font-bold truncate transition hover:bg-haze active:scale-[.97]">{ids.map(nameOf).join('、')}</button>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {(everyone ? bench : bench.slice(0, FIRST)).map(p => (
                <button key={p.id} type="button" aria-label={p.name} aria-pressed={held === p.id} onClick={() => tap(p.id)}
                  className={`inline-flex items-center gap-2 min-h-12 pl-2 pr-5 rounded-full text-base font-bold transition active:scale-95 ${held === p.id ? 'bg-ink text-white' : 'bg-white hover:bg-haze'}`}><Avatar id={p.id} size="sm" />{p.name}</button>
              ))}
              {!everyone && bench.length > FIRST && <button type="button" onClick={() => setEveryone(true)} className={`px-3 ${inlineAction}`}>还有 {bench.length - FIRST} 人</button>}
              <NewPlayerInput players={players} onAdded={onPlayersAdded} />
            </div>
          )}
        </div>
      )}

      <ErrorText className="pt-3">{error}</ErrorText>

      {winner && (
        <ScorePad loserName={team(otherSide(winner))} selected={scores && { won: scores[winner], lost: scores[otherSide(winner)] }} busy={busy} onPick={pickScore} />
      )}
      {scores && <button type="button" disabled={busy} onClick={() => submit(scores)} className={`${primaryButton} w-full mt-5`}>{busy ? '保存中…' : '保存修改'}</button>}
    </PickedProvider>
  )
}

// The painted lines of a court, stretched to whatever shape there is.
function Lines() {
  return (
    <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full fill-none stroke-white">
      <path opacity=".35" strokeWidth="2" vectorEffect="non-scaling-stroke" d="M2 4H98V96H2ZM2 12H98M2 88H98M8 4V96M92 4V96M35 4V96M65 4V96M2 50H35M65 50H98" />
      <path strokeWidth="4" vectorEffect="non-scaling-stroke" d="M50 0V100" />
    </svg>
  )
}
