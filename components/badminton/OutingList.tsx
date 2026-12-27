import Link from 'next/link'
import { formatDay } from '@/lib/badminton/day'
import { computeStats } from '@/lib/badminton/stats'
import type { Match, Outing } from '@/lib/badminton/queries'
import type { Player } from '@/types'

// `matches` may hold more than these outings' matches.
export default function OutingList({ outings, matches, players }: { outings: Outing[]; matches: Match[]; players: Player[] }) {
  const byOuting = new Map<string, Match[]>()
  for (const m of matches) byOuting.set(m.event_id, [...(byOuting.get(m.event_id) ?? []), m])
  return (
    <ul>
      {outings.map(outing => {
        const own = byOuting.get(outing.id) ?? []
        const best = computeStats(players, own)[0]
        return (
          <li key={outing.id} className="border-t-2 border-line">
            <Link href={`/badminton/${outing.id}`} className="flex items-center justify-between gap-4 py-3">
              <span className="min-w-0">
                <span className="block font-bold">{formatDay(outing.date)}</span>
                <span className="block text-sm text-soft break-words">
                  {outing.venue?.name ?? '没记球馆'}{best && `，最佳 ${best.player.name} ${best.wins} 胜 ${best.played - best.wins} 负`}
                </span>
              </span>
              <span className="shrink-0"><span className="poster text-[40px] leading-none">{own.length}</span><span className="text-sm text-soft"> 局</span></span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
