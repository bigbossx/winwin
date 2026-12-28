import Link from 'next/link'
import Avatar from './Avatar'
import { card, Empty } from './ui'
import type { PlayerStats } from '@/lib/badminton/stats'

// Ranked by wins; the bar shows the win rate.
export default function Standings({ stats }: { stats: PlayerStats[] }) {
  if (stats.length === 0) return <Empty>还没有战绩</Empty>
  return (
    <ol className={`${card} p-2`}>
      {stats.map((s, i) => (
        <li key={s.player.id}>
          <Link href={`/badminton/players/${s.player.id}`} className="flex items-center gap-3 px-2 py-2.5 rounded-xl transition hover:bg-page">
            <span className="poster w-5 text-center text-xl text-soft">{i + 1}</span>
            <Avatar id={s.player.id} />
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline justify-between gap-3">
                <span className="font-black truncate">{s.player.name}</span>
                <span className="shrink-0 text-sm"><span className="poster text-xl">{s.wins}</span> 胜 <span className="poster text-xl">{s.played - s.wins}</span> 负</span>
              </span>
              <span className="flex items-center gap-3 mt-1">
                <span aria-hidden className="h-1.5 flex-1 rounded-full bg-line overflow-hidden"><span className="block h-full rounded-full bg-cobalt" style={{ width: `${s.win_rate * 100}%` }} /></span>
                <span className="shrink-0 text-xs text-soft">胜率 {(s.win_rate * 100).toFixed(0)}%，净胜 {s.point_diff > 0 ? `+${s.point_diff}` : s.point_diff}</span>
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  )
}
