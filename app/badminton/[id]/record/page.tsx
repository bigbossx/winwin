import { notFound } from 'next/navigation'
import MatchRecorder from '@/components/badminton/MatchRecorder'
import { draftOf } from '@/lib/badminton/outing'
import { byFrequency } from '@/lib/badminton/stats'
import { getOuting, getMatches, getVenues, getPlayers } from '@/lib/badminton/queries'

export const dynamic = 'force-dynamic'

// Add games to an outing that is already recorded.
export default async function RecordMorePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [outing, matches, venues, players] = await Promise.all([getOuting(id), getMatches({ outingId: id }), getVenues(), getPlayers()])
  if (!outing) notFound()
  return (
    <MatchRecorder back={{ href: `/badminton/${id}`, label: '这场球局' }} players={byFrequency(players, matches)} venues={venues} last={matches[0]}
      outing={draftOf(outing.date, outing.venue)} />
  )
}
