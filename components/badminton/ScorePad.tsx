'use client'

import { useEffect, useState } from 'react'
import { overtimeScores, TARGETS, targetOf, type Target } from '@/lib/badminton/match'

const KEY = 'badminton-target' // remembered on this phone

const cell = 'poster min-h-12 lg:min-h-14 rounded-xl text-2xl transition active:scale-95 disabled:opacity-40'
const look = (on: boolean) => (on ? 'bg-cobalt text-white' : 'bg-white hover:bg-haze')

// Picks the losing score; the winner has the target. Games that went to extra
// points show both scores.
export default function ScorePad({ loserName, selected, busy, onPick }: {
  loserName: string
  selected?: { won: number; lost: number }
  busy: boolean
  onPick: (won: number, lost: number) => void
}) {
  const [target, setTarget] = useState<Target>(selected ? targetOf(selected.won) : 21)
  const [overtime, setOvertime] = useState(!!selected && selected.lost >= targetOf(selected.won) - 1)
  const correcting = !!selected

  useEffect(() => {
    if (correcting) return // the score being corrected decides
    try {
      const stored = Number(localStorage.getItem(KEY))
      if (stored in TARGETS) setTarget(stored as Target)
    } catch { /* storage is off: 21 it is */ }
  }, [correcting])

  function play(to: Target) {
    setTarget(to)
    setOvertime(false)
    try { localStorage.setItem(KEY, String(to)) } catch { /* lasts until the page is closed */ }
  }

  return (
    <div className="pt-4">
      <h2 className="text-xl font-black break-words">{overtime ? '最后几比几？' : `${loserName}得了几分？`}</h2>
      <div className="flex items-center gap-5 text-sm">
        {([21, 15, 11] as const).map(to => (
          <button key={to} type="button" aria-pressed={target === to} onClick={() => play(to)}
            className={`min-h-11 ${target === to ? 'font-black text-cobalt' : 'text-soft'}`}>{to} 分制</button>
        ))}
        {overtime && <button type="button" onClick={() => setOvertime(false)} className="min-h-11 ml-auto font-bold text-cobalt">返回</button>}
      </div>
      {overtime ? (
        <div className="grid grid-cols-4 gap-1.5">
          {overtimeScores(target).map(([won, lost]) => (
            <button key={`${won}:${lost}`} type="button" disabled={busy} aria-pressed={selected?.won === won && selected.lost === lost} onClick={() => onPick(won, lost)}
              className={`${cell} ${look(selected?.won === won && selected.lost === lost)}`}>{won}:{lost}</button>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: target - 1 }, (_, n) => (
            <button key={n} type="button" disabled={busy} aria-pressed={selected?.won === target && selected.lost === n} onClick={() => onPick(target, n)}
              className={`${cell} ${look(selected?.won === target && selected.lost === n)}`}>{n}</button>
          ))}
          <button type="button" aria-label={`${target - 1} 分以上`} disabled={busy} onClick={() => setOvertime(true)} className={`${cell} bg-lemon`}>{target - 1}+</button>
        </div>
      )}
    </div>
  )
}
