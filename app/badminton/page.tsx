import Link from 'next/link'
import LogoutButton from '@/components/badminton/LogoutButton'
import CourtDrawing, { spot } from '@/components/badminton/CourtDrawing'
import MatchList, { namesOf } from '@/components/badminton/MatchList'
import Standings from '@/components/badminton/Standings'
import { primaryButton, Section, textLink } from '@/components/badminton/ui'
import type { Side } from '@/lib/badminton/court'
import { formatDay } from '@/lib/badminton/day'
import { computeStats } from '@/lib/badminton/stats'
import { getOutings, getMatches, getPlayers } from '@/lib/badminton/queries'

export const dynamic = 'force-dynamic'

export default async function BadmintonPage() {
  const [outings, matches, players] = await Promise.all([getOutings(), getMatches(), getPlayers()])
  const names = namesOf(players)
  const latest = outings.find(o => matches.some(m => m.event_id === o.id))
  const latestMatches = matches.filter(m => m.event_id === latest?.id)
  const last = latestMatches[0]
  const noted = matches.filter(m => m.note).slice(0, 3)

  const people = (side: Side, ids: (string | null)[]) => {
    const team = ids.filter(id => id !== null)
    return team.map((id, i) => (
      <span key={id} style={spot(side, i, team.length)} className={`absolute px-3 min-w-14 h-11 max-w-28 rounded-full flex items-center justify-center font-black ${side === 'a' ? 'bg-lemon' : 'bg-white'}`}>
        <span className="truncate">{names.get(id) ?? '?'}</span>
      </span>
    ))
  }

  return (
    <>
      <div className="bg-flame pt-4">
        <div className="px-5">
          <h1 className="poster text-[60px] leading-none">{last ? `${last.score_a} 比 ${last.score_b}` : '来，记一局'}</h1>
        </div>
        <CourtDrawing shuttle={!!last}>
          {last && <>{people('b', [last.b1, last.b2])}{people('a', [last.a1, last.a2])}</>}
        </CourtDrawing>
      </div>
      <div className="sticky top-0 z-10"><Link href="/badminton/record" className={primaryButton}>记一局</Link></div>

      {latest && (
        <Section title={`${formatDay(latest.date)}，${latestMatches.length} 局`} action={<Link href={`/badminton/${latest.id}`} className={textLink}>看这场</Link>}>
          {latest.venue && <p className="text-sm text-soft -mt-3 mb-3">{latest.venue.name}</p>}
          <MatchList matches={latestMatches.slice(0, 5)} names={names} />
        </Section>
      )}
      {noted.length > 0 && <Section title="高光时刻"><MatchList matches={noted} names={names} /></Section>}
      <Section title="排行" action={<Link href="/badminton/players" className={textLink}>全部球友</Link>}><Standings stats={computeStats(players, matches)} /></Section>
      <div className="px-5 pt-10 text-center"><LogoutButton /></div>
    </>
  )
}
