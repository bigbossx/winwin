import Link from 'next/link'
import type { MatchInput } from '@/lib/badminton/match'
import type { Player } from '@/types'

// A match as shown on screen; new ones have no date yet.
export type SavedMatch = MatchInput & { id: string; event_id: string }

export type Names = Map<string, string>
export const namesOf = (players: Player[]): Names => new Map(players.map(p => [p.id, p.name]))

export function MatchLine({ match: m, names, onDark = false }: { match: MatchInput; names: Names; onDark?: boolean }) {
  const quiet = onDark ? 'text-haze' : 'text-soft'
  const won = onDark ? 'text-lemon' : 'text-cobalt'
  const lost = onDark ? 'text-haze' : 'text-faded'
  const team = (...ids: (string | null)[]) => ids.flatMap(id => (id ? [<span key={id} className="block break-all">{names.get(id) ?? '?'}</span>] : []))
  const aWon = m.score_a > m.score_b
  return (
    <span className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 min-h-16 py-2 text-base leading-snug">
      <span className={aWon ? 'font-bold' : quiet}>{team(m.a1, m.a2)}</span>
      <span className="poster text-[40px] leading-none flex gap-3">
        <span className={aWon ? won : lost}>{m.score_a}</span>
        <span className={aWon ? lost : won}>{m.score_b}</span>
      </span>
      <span className={`text-right ${aWon ? quiet : 'font-bold'}`}>{team(m.b1, m.b2)}</span>
    </span>
  )
}

// Tapping a match opens it for correction.
export default function MatchList({ matches, names }: { matches: Pick<SavedMatch, 'id' | keyof MatchInput>[]; names: Names }) {
  return (
    <ul>
      {matches.map(m => (
        <li key={m.id} className="border-t-2 border-line">
          <Link href={`/badminton/matches/${m.id}`} aria-label="修改这一局" className="block"><MatchLine match={m} names={names} /></Link>
        </li>
      ))}
    </ul>
  )
}
