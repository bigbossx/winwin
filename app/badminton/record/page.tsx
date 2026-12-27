import MatchRecorder from '@/components/badminton/MatchRecorder'
import { todayInChina } from '@/lib/badminton/day'
import { draftOf } from '@/lib/badminton/outing'
import { byFrequency } from '@/lib/badminton/stats'
import { getOutings, getMatches, getVenues, getPlayers } from '@/lib/badminton/queries'

export const dynamic = 'force-dynamic'

export default async function RecordPage() {
  const [outings, matches, venues, players] = await Promise.all([getOutings(), getMatches(), getVenues(), getPlayers()])
  // Most people keep going to the same hall, so start from the last one.
  return (
    <MatchRecorder back={{ href: '/badminton', label: '首页' }} players={byFrequency(players, matches)} venues={venues} last={matches[0]}
      outing={draftOf(todayInChina(), outings[0]?.venue)} />
  )
}
