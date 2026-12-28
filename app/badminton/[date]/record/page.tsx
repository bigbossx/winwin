import { notFound } from 'next/navigation'
import MatchRecorder from '@/components/badminton/MatchRecorder'
import { isDate } from '@/lib/badminton/day'
import { draftOf } from '@/lib/badminton/outing'
import { byFrequency } from '@/lib/badminton/stats'
import { getOutings, getMatches, getVenues, getPlayers } from '@/lib/badminton/queries'

export const dynamic = 'force-dynamic'

// Add games to a day that is already there.
export default async function RecordMorePage({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params
  if (!isDate(date)) notFound()
  const [outings, matches, venues, players] = await Promise.all([getOutings(date), getMatches({ date }), getVenues(), getPlayers()])
  if (!outings.length) notFound()
  return (
    <MatchRecorder back={`/badminton/${date}`} players={byFrequency(players, matches)} venues={venues} earlier={matches}
      outing={draftOf(date, outings[0].venue)} />
  )
}
