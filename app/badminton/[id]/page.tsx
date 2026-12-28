import Link from 'next/link'
import { notFound } from 'next/navigation'
import DeleteButton from '@/components/badminton/DeleteButton'
import MatchList, { namesOf } from '@/components/badminton/MatchList'
import Standings from '@/components/badminton/Standings'
import { Empty, PageHeader, primaryButton, quietButton, Section } from '@/components/badminton/ui'
import { formatDay } from '@/lib/badminton/day'
import { winningStreaks } from '@/lib/badminton/moments'
import { computeStats } from '@/lib/badminton/stats'
import { getOuting, getMatches, getPlayers } from '@/lib/badminton/queries'

export const dynamic = 'force-dynamic'

export default async function OutingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [outing, matches, players] = await Promise.all([getOuting(id), getMatches({ outingId: id }), getPlayers()])
  if (!outing) notFound()
  const place = outing.venue ? [outing.venue.name, outing.venue.address].filter(Boolean).join('，') : '没记球馆'
  const streaks = winningStreaks(players, matches)

  return (
    <>
      <PageHeader back={{ href: '/badminton/sessions', label: '球局' }} title={formatDay(outing.date)} sub={place}>
        <Link href={`/badminton/${id}/record`} className={`${primaryButton} mt-5`}>继续记</Link>
      </PageHeader>
      <Section title="这场排行"><Standings stats={computeStats(players, matches)} /></Section>
      {streaks.length > 0 && (
        <Section title="连胜">
          <p className="flex flex-wrap gap-2">
            {streaks.map(s => <span key={s.id} className="px-3 py-1 bg-lemon font-bold">{s.name} {s.wins} 连胜</span>)}
          </p>
        </Section>
      )}
      <Section title={`比赛 ${matches.length} 局`} action={matches.length > 0 && <span className="text-sm text-soft">点一下可修改或记高光</span>}>
        {matches.length === 0
          ? <Empty>这场还没有比赛</Empty>
          : <MatchList matches={matches} names={namesOf(players)} />}
      </Section>
      <div className="px-5 pt-7 flex items-center justify-between">
        <Link href={`/badminton/${id}/edit`} className={quietButton}>改日期或球馆</Link>
        <DeleteButton path={`/api/badminton/events/${id}`} label="删除这场" title="删除这场球局？" description={`里面的 ${matches.length} 局比赛也不再计入战绩。`} doneHref="/badminton/sessions" />
      </div>
    </>
  )
}
