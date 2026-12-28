import Link from 'next/link'
import Avatar, { FullAvatar } from '@/components/badminton/Avatar'
import Radar, { SkillsExplained } from '@/components/badminton/Radar'
import { card, Empty, PageHeader, Section, wrap } from '@/components/badminton/ui'
import { computeAbilities, MIN_RATED, SKILLS, strengthOf, type Ability } from '@/lib/badminton/ability'
import { getMatches, getPlayers } from '@/lib/badminton/queries'

export const dynamic = 'force-dynamic'

const detail = (a: Ability) => {
  const strength = strengthOf(a)
  return `${a.wins} 胜 ${a.played - a.wins} 负${strength ? `，强在${strength}` : ''}`
}

export default async function PlayersPage() {
  const [players, matches] = await Promise.all([getPlayers(), getMatches()])
  const { rated, waiting } = computeAbilities(players, matches)
  const [top, ...rest] = rated
  const seen = new Set([...rated, ...waiting].map(x => x.player.id))
  const idle = players.filter(p => !seen.has(p.id))

  return (
    <>
      <PageHeader title="选手榜" sub={`打满 ${MIN_RATED} 局上榜，按综合能力排`} />
      <div className={`${wrap} pt-5 lg:pt-8 grid items-start gap-5 lg:gap-8 ${top ? 'lg:grid-cols-[400px_minmax(0,1fr)]' : ''}`}>
        {!top && <Empty>有人打满 {MIN_RATED} 局，榜单就出来了</Empty>}
        {top && (
          <div className="lg:sticky lg:top-6">
            <Link href={`/badminton/players/${top.player.id}`} className="block rounded-2xl bg-lemon p-5 pb-3 transition hover:brightness-[1.03]">
              <span className="flex items-center gap-3">
                <FullAvatar id={top.player.id} className="w-24 shrink-0 -my-1" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold">第 1 名</span>
                  <span className="block text-2xl font-black leading-tight break-words">{top.player.name}</span>
                </span>
                <Overall value={top.overall} big />
              </span>
              <Radar skills={top.skills} className="block w-full max-w-sm mx-auto mt-3" />
              <span className="block text-center text-sm font-bold pt-3 pb-2">{detail(top)}</span>
            </Link>
            <div className="hidden lg:block pt-3 px-1"><SkillsExplained /></div>
          </div>
        )}
        <div className="flex flex-col gap-5 min-w-0">
          {rest.length > 0 && (
            <ol start={2} className={`${card} p-2`}>
              {rest.map((a, i) => (
                <li key={a.player.id}>
                  <Link href={`/badminton/players/${a.player.id}`} className="flex items-center gap-3 lg:gap-4 px-2 py-2.5 rounded-xl transition hover:bg-page">
                    <span className="poster w-5 shrink-0 text-center text-2xl text-soft">{i + 2}</span>
                    <Radar small skills={a.skills} className="size-16 shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 text-lg font-black leading-tight"><Avatar id={a.player.id} size="sm" /><span className="min-w-0 break-words">{a.player.name}</span></span>
                      <span className="block text-sm text-soft mt-1">{detail(a)}</span>
                    </span>
                    {/* There is room for the numbers on a wide screen. */}
                    <span aria-hidden className="hidden xl:flex gap-4">
                      {SKILLS.map(s => <span key={s.key} className="w-8 text-center"><span className="poster block text-xl leading-tight">{a.skills[s.key]}</span><span className="block text-xs text-soft">{s.label}</span></span>)}
                    </span>
                    <Overall value={a.overall} />
                  </Link>
                </li>
              ))}
            </ol>
          )}
          {top && <div className="lg:hidden px-1"><SkillsExplained /></div>}
          {waiting.length + idle.length > 0 && (
            <Section title="还没上榜">
              <ul className={`${card} p-2`}>
                {[...waiting, ...idle.map(player => ({ player, played: 0 }))].map(({ player, played }) => (
                  <li key={player.id}>
                    <Link href={`/badminton/players/${player.id}`} className="flex items-center gap-3 px-2 py-2 rounded-xl transition hover:bg-page">
                      <Avatar id={player.id} />
                      <span className="min-w-0 flex-1 font-bold break-words">{player.name}</span>
                      <span className="shrink-0 text-sm text-soft">{played ? `再打 ${MIN_RATED - played} 局上榜` : '还没打过'}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </div>
      </div>
    </>
  )
}

function Overall({ value, big = false }: { value: number; big?: boolean }) {
  return (
    <span className="shrink-0 text-center w-14">
      <span className={`poster block leading-none ${big ? 'text-[60px]' : 'text-[36px] text-cobalt'}`}>{value}</span>
      <span className="block text-xs">综合</span>
    </span>
  )
}
