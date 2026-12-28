import Link from 'next/link'
import Avatar from '@/components/badminton/Avatar'
import DayList from '@/components/badminton/DayList'
import LogoutButton from '@/components/badminton/LogoutButton'
import Radar from '@/components/badminton/Radar'
import { Band, Empty, primaryButton, wrap } from '@/components/badminton/ui'
import { computeAbilities } from '@/lib/badminton/ability'
import { groupDays } from '@/lib/badminton/days'
import { computeStats } from '@/lib/badminton/stats'
import { currentSpace } from '@/lib/spaces'
import { getOutings, getMatches, getPlayers } from '@/lib/badminton/queries'

export const dynamic = 'force-dynamic'

export default async function BadmintonPage() {
  const [space, outings, matches, players] = await Promise.all([currentSpace(), getOutings(), getMatches(), getPlayers()])
  const days = groupDays(outings, matches)
  const top = computeAbilities(players, matches).rated.slice(0, 3)
  const totals = [[days.length, '天'], [matches.length, '局'], [computeStats(players, matches).length, '人']] as const

  return (
    <>
      <Band className="pt-2 pb-8 lg:py-12 grid items-center gap-8 lg:grid-cols-[1fr_auto]">
        {/* Bigger screens have the nav up here. */}
        <div className="lg:hidden -mb-5 flex items-center justify-between gap-4">
          <span className="text-sm font-bold truncate">{space?.name}</span>
          <LogoutButton className="shrink-0 -mr-2.5" />
        </div>
        {matches.length ? (
          <div>
            <h1 className="text-base font-bold text-haze">我们一起打了</h1>
            <p className="flex gap-7 lg:gap-12 mt-1">
              {totals.map(([n, unit]) => <span key={unit}><span className="poster text-[72px] lg:text-[112px] leading-[.95]">{n}</span><span className="text-lg font-bold"> {unit}</span></span>)}
            </p>
          </div>
        ) : (
          <div>
            <h1 className="poster text-[48px] lg:text-[72px] leading-tight">来，记第一局</h1>
            <Link href="/badminton/record" className={`${primaryButton} mt-5 max-lg:hidden`}>记一局</Link>
          </div>
        )}
        {top.length > 0 && (
          <Link href="/badminton/players" aria-label="选手榜前三" className="grid grid-cols-3 gap-2 lg:gap-4 lg:w-[480px]">
            {top.map(({ player, skills, overall }, i) => (
              <span key={player.id} className={`rounded-2xl p-3 text-ink text-center min-w-0 transition hover:-translate-y-0.5 ${i ? 'bg-white' : 'bg-lemon'}`}>
                <Radar small skills={skills} className="block w-full max-w-28 mx-auto" />
                <span className="mt-2 flex items-center justify-center gap-1.5">
                  <Avatar id={player.id} size="sm" />
                  <span className="font-black truncate">{player.name}</span>
                </span>
                <span className="poster block text-3xl leading-none mt-1">{overall}</span>
              </span>
            ))}
          </Link>
        )}
      </Band>
      <div className={`${wrap} pt-5 lg:pt-8`}>
        {days.length === 0 && <Empty>打完球来记第一局，这里就有战报了</Empty>}
        <DayList days={days} players={players} />
      </div>
    </>
  )
}
