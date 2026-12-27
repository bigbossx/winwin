import Link from 'next/link'
import { Empty } from './ui'
import type { PlayerStats } from '@/lib/badminton/stats'

// Ranked by wins; the bar shows wins relative to the leader.
export default function Standings({ stats }: { stats: PlayerStats[] }) {
  if (stats.length === 0) return <Empty>还没有战绩</Empty>
  const most = Math.max(...stats.map(s => s.wins), 1)
  return (
    <ol className="flex flex-col gap-1.5">
      {stats.map((s, i) => (
        <li key={s.player.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <Link href={`/badminton/players/${s.player.id}`} className="relative flex items-center justify-between gap-3 h-12 px-3 bg-mist">
            <span aria-hidden className={`absolute inset-y-0 left-0 ${i === 0 ? 'bg-lemon' : 'bg-flame'}`} style={{ width: `${(s.wins / most) * 100}%` }} />
            <span className="relative font-bold truncate">{s.player.name}</span>
            <span className="relative shrink-0"><span className="poster text-2xl leading-none">{s.wins}</span><span className="text-sm"> 胜 {s.played - s.wins} 负</span></span>
          </Link>
          <span className="w-20 text-right text-sm leading-tight">
            <span className="block font-bold">胜率 {(s.win_rate * 100).toFixed(0)}%</span>
            <span className="block text-soft">净胜 {s.point_diff > 0 ? `+${s.point_diff}` : s.point_diff}</span>
          </span>
        </li>
      ))}
    </ol>
  )
}
