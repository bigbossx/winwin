import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import DeleteButton from '@/components/badminton/DeleteButton'
import MatchList, { namesOf } from '@/components/badminton/MatchList'
import Recaps from '@/components/badminton/Recaps'
import Standings from '@/components/badminton/Standings'
import { card, Empty, PageHeader, primaryButton, quietButton, Section, wrap } from '@/components/badminton/ui'
import { formatDay, isDate } from '@/lib/badminton/day'
import { groupDays, placeOf } from '@/lib/badminton/days'
import { winningStreaks } from '@/lib/badminton/moments'
import { recapOf } from '@/lib/badminton/recap'
import { computeStats } from '@/lib/badminton/stats'
import { getOuting, getOutings, getMatches, getPlayers } from '@/lib/badminton/queries'

export const dynamic = 'force-dynamic'

export default async function DayPage({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params
  if (!isDate(date)) { // links from before days: the id of an outing
    const outing = await getOuting(date)
    if (!outing) notFound()
    redirect(`/badminton/${outing.date}`)
  }
  const [outings, matches, players] = await Promise.all([getOutings(date), getMatches({ date }), getPlayers()])
  const [day] = groupDays(outings, matches)
  if (!day) notFound()
  const streaks = winningStreaks(players, matches)
  const names = namesOf(players)
  const recap = recapOf(players, matches)
  const summary = [placeOf(day), recap.people.length > 0 && `${recap.people.length} 人`, `${matches.length} 局`].filter(Boolean).join('，')

  return (
    <>
      <PageHeader back={{ href: '/badminton', label: '战报' }} title={formatDay(date)} sub={summary}>
        <Link href={`/badminton/${date}/record`} className={primaryButton}>继续记</Link>
      </PageHeader>
      <div className={`${wrap} pt-5 grid items-start gap-6 lg:grid-cols-2 lg:gap-8`}>
        <div className="flex flex-col gap-6">
          {recap.best && <div className={`${card} p-3`}><Recaps recap={recap} names={names} /></div>}
          <Section title="这天排行"><Standings stats={computeStats(players, matches)} /></Section>
          {streaks.length > 0 && (
            <Section title="连胜">
              <p className="flex flex-wrap gap-2">
                {streaks.map(s => <span key={s.id} className="px-4 py-1.5 rounded-full bg-lemon font-black">{s.name} {s.wins} 连胜</span>)}
              </p>
            </Section>
          )}
        </div>
        <Section title={`比赛 ${matches.length} 局`} action={matches.length > 0 && <span className="text-sm text-soft">点一下可修改或记高光</span>}>
          {matches.length === 0
            ? <Empty>这天还没有比赛</Empty>
            : <MatchList matches={matches} names={names} />}
        </Section>
      </div>
      <div className={`${wrap} pt-7 flex items-center justify-between`}>
        <Link href={`/badminton/${date}/edit`} className={quietButton}>改日期或球馆</Link>
        <DeleteButton path={`/api/badminton/days/${date}`} label="删除这天" title={`删除${formatDay(date)}？`} description={`这天的 ${matches.length} 局比赛也不再计入战绩。`} doneHref="/badminton" />
      </div>
    </>
  )
}
