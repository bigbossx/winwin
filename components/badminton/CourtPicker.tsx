'use client'

import { useRef, useState } from 'react'
import CourtDrawing, { spot } from './CourtDrawing'
import { namesOf } from './MatchList'
import NewPlayerInput from './NewPlayerInput'
import ScorePad from './ScorePad'
import { ErrorText, inlineAction, primaryButton } from './ui'
import { useDrag, type Target } from './useDrag'
import { enter, isFull, matchOf, onCourt, otherSide, place, swap, toggleSize, type Court, type Scores, type Side } from '@/lib/badminton/court'
import { validateMatch, winningScore, type MatchInput } from '@/lib/badminton/match'
import type { Player } from '@/types'

const NOT_FULL = '场上人还没站满'

// Drag someone onto a spot (or tap two people) to swap them, tap who won, tap
// the loser's score.
export default function CourtPicker({ players, bench = players, onPlayersAdded, court, onCourtChange, onScore, editing }: {
  players: Player[]
  bench?: Player[] // who can be brought on, when that isn't everyone
  onPlayersAdded: (players: Player[]) => void
  court: Court
  onCourtChange: (court: Court) => void
  onScore: (match: MatchInput) => Promise<boolean> // resolves true when saved
  editing?: Scores // current scores; then nothing is saved until 保存修改
}) {
  const [held, setHeld] = useState<string | null>(null) // the person waiting to be swapped
  const [scores, setScores] = useState(editing)
  const [winner, setWinner] = useState<Side | null>(editing ? (editing.a > editing.b ? 'a' : 'b') : null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const courtRef = useRef<HTMLDivElement>(null)
  const { drag, grip, wasDrag } = useDrag(courtRef, drop)

  const names = namesOf(players)
  const full = isFull(court)
  const isPlaying = (id: string) => onCourt(court).includes(id)
  const singles = court.a.length === 1
  const team = (side: Side) => court[side].map(id => (id ? names.get(id) : '')).filter(Boolean).join('、')

  function resize() {
    onCourtChange(toggleSize(court))
    setHeld(null)
  }

  function tap(id: string) {
    setError('')
    if (held === id) return setHeld(null)
    if (held && (isPlaying(id) || isPlaying(held))) {
      onCourtChange(swap(court, held, id))
      return setHeld(null)
    }
    if (!isPlaying(id) && !full) return onCourtChange(enter(court, id))
    setHeld(id)
  }

  function drop(id: string, target: Target) {
    setError('')
    setHeld(null)
    if ('spot' in target) onCourtChange(place(court, id, target.spot[0], target.spot[1]))
    else if (isPlaying(id)) onCourtChange(swap(court, id, target.bench))
  }

  const isOver = (side: Side, i: number) => !!drag?.over && 'spot' in drag.over && drag.over.spot[0] === side && drag.over.spot[1] === i
  const isOverBench = (id: string) => !!drag?.over && 'bench' in drag.over && drag.over.bench === id && isPlaying(drag.id)

  function pickWinner(side: Side) {
    setError(full ? '' : NOT_FULL)
    if (!full) return
    if (scores && side !== winner) setScores({ a: scores.b, b: scores.a })
    setWinner(side)
  }

  function pickScore(losing: number) {
    const winning = winningScore(losing)
    const next = winner === 'a' ? { a: winning, b: losing } : { a: losing, b: winning }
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
    if (saved && !editing) { setWinner(null); setHeld(null) }
  }

  return (
    <>
      {drag && ( // above the finger, which would cover it
        <span aria-hidden style={{ left: drag.x, top: drag.y - 48 }}
          className="fixed z-50 -translate-x-1/2 -translate-y-1/2 pointer-events-none flex items-center min-h-12 px-4 rounded-full bg-ink text-white text-base font-black">{names.get(drag.id)}</span>
      )}
      <div className="bg-flame">
        <div className="flex items-center justify-between px-5 pb-1">
          <p className="text-sm font-medium" aria-live="polite">
            {held ? `点一个人，和${names.get(held)}换位置` : full ? '拖名字换位置，点两个人也行' : '点下面的名字上场'}
          </p>
          <button type="button" onClick={resize} className={inlineAction}>改成{singles ? '双打' : '单打'}</button>
        </div>
        <div ref={courtRef}><CourtDrawing>
          {(['b', 'a'] as const).flatMap(side => court[side].map((id, i) => (
            <span key={`${side}${i}`} data-spot={`${side}${i}`} className="absolute" style={spot(side, i, court[side].length)}>
              {id ? (
                <button type="button" aria-pressed={held === id} onClick={e => { if (!wasDrag(e)) tap(id) }} {...grip(id)}
                  className={`touch-none select-none [-webkit-touch-callout:none] min-h-12 min-w-16 max-w-28 px-3 rounded-full text-base font-black truncate transition active:scale-95 ${side === 'a' ? 'bg-lemon' : 'bg-white'} ${held === id || isOver(side, i) ? 'outline-4 outline-offset-2 outline-flame' : ''} ${drag?.id === id ? 'opacity-40' : ''}`}>
                  {names.get(id) ?? '?'}
                </button>
              ) : <span className={`flex items-center justify-center min-h-12 min-w-16 rounded-full border-2 border-dashed border-white text-white text-sm ${isOver(side, i) ? 'bg-flame' : ''}`}>空位</span>}
            </span>
          )))}
        </CourtDrawing></div>
      </div>

      {/* Out of the way while scoring, so the numbers fit on one phone screen. */}
      {(!winner || editing) && (
        <div className="px-5 pt-4 flex flex-wrap gap-2">
          {bench.filter(p => !isPlaying(p.id)).map(p => (
            <button key={p.id} type="button" data-bench={p.id} aria-pressed={held === p.id} onClick={e => { if (!wasDrag(e)) tap(p.id) }} {...grip(p.id, true)}
              className={`select-none [-webkit-touch-callout:none] min-h-11 px-4 text-base font-bold transition active:scale-95 ${held === p.id || isOverBench(p.id) ? 'bg-flame' : 'bg-line'} ${drag?.id === p.id ? 'opacity-40' : ''}`}>{p.name}</button>
          ))}
          <NewPlayerInput players={players} onAdded={onPlayersAdded} />
        </div>
      )}

      {!winner && (
        <div className="px-5 pt-4">
          <h2 className="text-xl font-black mb-2">谁赢了？</h2>
          <div className="grid grid-cols-2 gap-2">
            {([['a', '近处这边', 'bg-lemon'], ['b', '远处那边', 'bg-white']] as const).map(([side, unnamed, color]) => (
              <button key={side} type="button" aria-label={`${team(side) || unnamed}赢了`} onClick={() => pickWinner(side)}
                className={`min-h-14 px-2 border-2 border-ink text-base font-bold leading-snug transition active:scale-[.98] ${color}`}>
                {team(side) || unnamed}
              </button>
            ))}
          </div>
        </div>
      )}

      <ErrorText className="px-5 pt-3">{error}</ErrorText>

      {winner && (
        <ScorePad loserName={team(otherSide(winner))} selected={scores?.[otherSide(winner)]} hint={scores && `现在是 ${scores.a} 比 ${scores.b}`}
          busy={busy} onPick={pickScore} onFlip={() => pickWinner(otherSide(winner))} />
      )}
      {scores && (
        <div className="px-5 pt-4">
          <button type="button" disabled={busy} onClick={() => submit(scores)} className={`${primaryButton} w-full`}>{busy ? '保存中…' : '保存修改'}</button>
        </div>
      )}
    </>
  )
}
