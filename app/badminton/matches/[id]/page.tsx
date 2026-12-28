import { notFound } from 'next/navigation'
import DeleteButton from '@/components/badminton/DeleteButton'
import MatchEditor from '@/components/badminton/MatchEditor'
import MatchNote from '@/components/badminton/MatchNote'
import { PageHeader, wrap } from '@/components/badminton/ui'
import { formatDay } from '@/lib/badminton/day'
import { byFrequency } from '@/lib/badminton/stats'
import { getMatch, getMatches, getPlayers } from '@/lib/badminton/queries'

export const dynamic = 'force-dynamic'

export default async function EditMatchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const match = await getMatch(id)
  if (!match) notFound()
  // Whoever played that day comes first among the people to swap in.
  const [sameDay, players] = await Promise.all([getMatches({ date: match.date }), getPlayers()])
  return (
    <>
      <PageHeader back={{ href: `/badminton/${match.date}`, label: formatDay(match.date) }} title="修改这一局" />
      <div className={`${wrap} pt-5`}><div className="max-w-2xl mx-auto">
      <MatchEditor players={byFrequency(players, sameDay)} match={match} />
      <div className="pt-5"><MatchNote matchId={id} note={match.note} /></div>
      <div className="pt-2 text-center">
        <DeleteButton path={`/api/badminton/matches/${id}`} label="删除这一局" title="删除这一局？" doneHref={`/badminton/${match.date}`} />
      </div>
      </div></div>
    </>
  )
}
