import Link from 'next/link'
import { card } from './ui'
import type { MatchInput } from '@/lib/badminton/match'
import { tagOf } from '@/lib/badminton/moments'
import type { Player } from '@/lib/badminton/player'

// A match as shown on screen.
export type SavedMatch = MatchInput & { id: string; note: string | null }

export type Names = Map<string, string>
export const namesOf = (players: Player[]): Names => new Map(players.map(p => [p.id, p.name]))

export function MatchLine({ match: m, names }: { match: MatchInput; names: Names }) {
  const team = (...ids: (string | null)[]) => ids.flatMap(id => (id ? [<span key={id} className="block break-all">{names.get(id) ?? '?'}</span>] : []))
  const aWon = m.score_a > m.score_b
  return (
    <span className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 min-h-16 py-2.5 text-base leading-snug">
      <span className={aWon ? 'font-black' : 'text-soft'}>{team(m.a1, m.a2)}</span>
      <span className="poster text-[40px] leading-none flex gap-2 tabular-nums">
        <span className={aWon ? 'text-cobalt' : 'text-faded'}>{m.score_a}</span>
        <span aria-hidden className="text-line">:</span>
        <span className={aWon ? 'text-faded' : 'text-cobalt'}>{m.score_b}</span>
      </span>
      <span className={`text-right ${aWon ? 'text-soft' : 'font-black'}`}>{team(m.b1, m.b2)}</span>
    </span>
  )
}

// Tapping a match opens it for correction.
export default function MatchList({ matches, names }: { matches: Pick<SavedMatch, 'id' | 'note' | keyof MatchInput>[]; names: Names }) {
  return (
    <ul className={`${card} px-2 py-1`}>
      {matches.map(m => (
        <li key={m.id} className="border-b border-line last:border-0">
          <Link href={`/badminton/matches/${m.id}`} aria-label="修改这一局" className="block px-2 rounded-xl transition hover:bg-page">
            <MatchLine match={m} names={names} />
            {(tagOf(m) || m.note) && (
              <span className="flex flex-wrap items-center gap-2 pb-3 text-sm">
                {tagOf(m) && <span className="px-2.5 py-0.5 rounded-full bg-lemon font-bold">{tagOf(m)}</span>}
                {m.note && <span className="break-words min-w-0">{m.note}</span>}
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  )
}
