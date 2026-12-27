'use client'

import { useState } from 'react'
import { inlineAction } from './ui'

const REGULAR = Array.from({ length: 21 }, (_, i) => i) // 0–20
const OVERTIME = Array.from({ length: 9 }, (_, i) => i + 21) // 21–29

// Picks the losing score; the winning one follows from the rules.
export default function ScorePad({ loserName, selected, hint, busy, onPick, onFlip }: {
  loserName: string
  selected?: number
  hint?: string // instead of the explanation of the rules
  busy: boolean
  onPick: (losingScore: number) => void
  onFlip: () => void // the other side won after all
}) {
  const [overtime, setOvertime] = useState((selected ?? 0) > 20)
  return (
    <div className="px-5 pt-4">
      <h2 className="text-xl font-black">{loserName}得了几分？</h2>
      <div className="flex items-center justify-between">
        <button type="button" onClick={onFlip} className={inlineAction}>其实是他们赢了</button>
        <button type="button" onClick={() => setOvertime(o => !o)} className={`shrink-0 ${inlineAction}`}>{overtime ? '20 分以内' : '打到加分'}</button>
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {(overtime ? OVERTIME : REGULAR).map(n => (
          <button key={n} type="button" disabled={busy} onClick={() => onPick(n)} aria-pressed={selected === n}
            className={`poster min-h-12 text-2xl transition active:scale-95 disabled:opacity-40 ${selected === n ? 'bg-cobalt text-white' : 'bg-line'}`}>{n}</button>
        ))}
      </div>
      <p className="text-sm text-soft mt-2">
        {hint ?? (overtime ? '赢的一边自动多 2 分，最多 30' : '点完就记下，赢的一边算 21 分，20 平后是 22')}
      </p>
    </div>
  )
}
