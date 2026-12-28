import { notFound } from 'next/navigation'
import DeleteButton from '@/components/badminton/DeleteButton'
import MatchEditor from '@/components/badminton/MatchEditor'
import MatchNote from '@/components/badminton/MatchNote'
import { PageHeader } from '@/components/badminton/ui'
import { formatDay } from '@/lib/badminton/day'
import { byFrequency } from '@/lib/badminton/stats'
import { getMatch, getMatches, getPlayers } from '@/lib/badminton/queries'

export const dynamic = 'force-dynamic'

export default async function EditMatchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const match = await getMatch(id)
  if (!match) notFound()
  // Whoever played that day comes first among the people to swap in.
  const [sameDay, players] = await Promise.all([getMatches({ outingId: match.event_id }), getPlayers()])
  return (
    <>
      <PageHeader back={{ href: `/badminton/${match.event_id}`, label: '这场球局' }} title="修改这一局" sub={formatDay(match.date)} />
      <MatchEditor players={byFrequency(players, sameDay)} match={match} />
      <div className="px-5 pt-4"><MatchNote matchId={id} note={match.note} /></div>
      <div className="px-5 pt-4 text-center">
        <DeleteButton path={`/api/badminton/matches/${id}`} label="删除这一局" title="删除这一局？" doneHref={`/badminton/${match.event_id}`} />
      </div>
    </>
  )
}
