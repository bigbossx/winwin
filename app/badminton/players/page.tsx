import Link from 'next/link'
import { Empty, PageHeader } from '@/components/badminton/ui'
import { byFrequency, computeStats } from '@/lib/badminton/stats'
import { getMatches, getPlayers } from '@/lib/badminton/queries'

export const dynamic = 'force-dynamic'

export default async function PlayersPage() {
  const [players, matches] = await Promise.all([getPlayers(), getMatches()])
  const stats = new Map(computeStats(players, matches).map(s => [s.player.id, s]))

  return (
    <>
      <PageHeader title={`${players.length} 个球友`} />
      <div className="px-5 pt-5">
        {players.length === 0 && <Empty>记第一局的时候加人，就会出现在这里</Empty>}
        <ul>
          {byFrequency(players, matches).map(p => {
            const s = stats.get(p.id)
            return (
              <li key={p.id} className="border-t-2 border-line">
                <Link href={`/badminton/players/${p.id}`} className="flex items-center justify-between gap-4 min-h-14">
                  <span className="font-bold break-all">{p.name}</span>
                  <span className="shrink-0 text-sm text-soft">{s ? `${s.wins} 胜 ${s.played - s.wins} 负` : '还没打过'}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </>
  )
}
