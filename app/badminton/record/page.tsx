import MatchRecorder from '@/components/badminton/MatchRecorder'
import { todayInChina } from '@/lib/badminton/day'
import { draftOf } from '@/lib/badminton/outing'
import { byFrequency } from '@/lib/badminton/stats'
import { getOutings, getMatches, getVenues, getPlayers } from '@/lib/badminton/queries'

export const dynamic = 'force-dynamic'

const RECENT = 100 // games; plenty for a day and for the pairs people play in

export default async function RecordPage() {
  const [outings, matches, venues, players] = await Promise.all([getOutings(), getMatches(), getVenues(), getPlayers()])
  // Most people keep going to the same hall, so start from the last one.
  return (
    <MatchRecorder back="/badminton" players={byFrequency(players, matches)} venues={venues} earlier={matches.slice(0, RECENT)}
      outing={draftOf(todayInChina(), outings.find(o => o.venue)?.venue)} />
  )
}
