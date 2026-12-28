import Link from 'next/link'
import { notFound } from 'next/navigation'
import CharacterPicker from '@/components/badminton/CharacterPicker'
import DeleteButton from '@/components/badminton/DeleteButton'
import MatchList, { namesOf, type Names } from '@/components/badminton/MatchList'
import Radar, { SkillsExplained } from '@/components/badminton/Radar'
import Avatar from '@/components/badminton/Avatar'
import { card, Empty, PageHeader, quietButton, Section, wrap } from '@/components/badminton/ui'
import { computeAbilities, MIN_RATED } from '@/lib/badminton/ability'
import { formatDay } from '@/lib/badminton/day'
import { fromSideOf, playerIds } from '@/lib/badminton/match'
import { computeStats, computeRelations, MIN_GAMES, type Relation } from '@/lib/badminton/stats'
import { getMatches, getPlayers, type Match } from '@/lib/badminton/queries'

export const dynamic = 'force-dynamic'

const RECENT = 10

export default async function PlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [players, everything] = await Promise.all([getPlayers(), getMatches()]) // skills compare with everyone
  const player = players.find(p => p.id === id)
  if (!player) notFound()

  const names = namesOf(players)
  const matches = everything.filter(m => playerIds(m).includes(id))
    .map(m => fromSideOf(m, id))
    .sort((x, y) => y.date.localeCompare(x.date) || y.created_at.localeCompare(x.created_at))
  const stats = computeStats([player], matches)[0]
  const { rated } = computeAbilities(players, everything)
  const rank = rated.findIndex(a => a.player.id === id)
  const ability = rated[rank]
  const { partners, opponents, best, nemesis } = computeRelations(id, matches)

  const run = stats && Math.abs(stats.streak) > 1 ? `，正在 ${Math.abs(stats.streak)} 连${stats.streak > 0 ? '胜' : '败'}` : ''
  const summary = stats
    ? `${stats.wins} 胜 ${stats.played - stats.wins} 负，胜率 ${percent(stats.win_rate)}，净胜 ${stats.point_diff > 0 ? '+' : ''}${stats.point_diff}${run}`
    : '还没打过'

  const highlight = (title: string, r: Relation | null, none: string, look: string) => {
    const body = (
      <>
        <span className="block text-sm font-bold">{title}</span>
        <span className="block text-2xl font-black leading-tight mt-1 break-words">{r ? names.get(r.id) ?? '?' : '还没有'}</span>
        <span className="block text-sm mt-1">{r ? `${r.wins} 胜 ${r.played - r.wins} 负` : none}</span>
      </>
    )
    return r
      ? <Link href={`/badminton/players/${r.id}`} className={`rounded-2xl p-4 transition hover:-translate-y-0.5 ${look}`}>{body}</Link>
      : <div className={`${card} p-4`}>{body}</div>
  }

  return (
    <>
      <PageHeader back={{ href: '/badminton/players', label: '选手榜' }} title={player.name} sub={summary}>
        <div className="flex items-end gap-6 lg:gap-10">
        <CharacterPicker id={id} name={player.name} />
        {ability && (
          <p className="flex items-end gap-6">
            <span><span className="block text-sm text-haze">排名</span><span className="poster text-[56px] leading-none">{rank + 1}</span></span>
            <span><span className="block text-sm text-haze">综合</span><span className="poster text-[56px] leading-none text-lemon">{ability.overall}</span></span>
          </p>
        )}
        </div>
      </PageHeader>
      <div className={`${wrap} pt-5 lg:pt-8`}>
        {!stats && <Empty>打过一局就有战绩了</Empty>}
        {stats && (
          <div className="grid items-start gap-6 lg:grid-cols-[400px_minmax(0,1fr)] lg:gap-8">
            <div className="flex flex-col gap-3">
              {ability ? (
                <div className={`${card} px-4 pt-4 pb-1`}>
                  <Radar skills={ability.skills} className="block w-full max-w-sm mx-auto" />
                  <SkillsExplained />
                </div>
              ) : <Empty>再打 {MIN_RATED - stats.played} 局，就有六边形能力值了</Empty>}
              <div className="grid grid-cols-2 gap-3">
                {highlight('最佳搭档', best, partners.some(isEnough) ? '跟谁搭胜率都没过半' : `一起打满 ${MIN_GAMES} 局再看`, 'bg-lemon')}
                {highlight('克星', nemesis, opponents.some(isEnough) ? '跟谁打都没吃亏' : `交手满 ${MIN_GAMES} 局再看`, 'bg-cobalt text-white')}
              </div>
            </div>
            <div className="flex flex-col gap-6 min-w-0">
              <div className="grid items-start gap-6 md:grid-cols-2">
                {partners.length > 0 && <Section title="和谁搭档"><Relations relations={partners} names={names} color="bg-lemon" /></Section>}
                <Section title="和谁交手"><Relations relations={opponents} names={names} color="bg-haze" /></Section>
              </div>
              <Section title={`比赛 ${matches.length} 局`}>
                <MatchesByDay matches={matches.slice(0, RECENT)} names={names} />
                {matches.length > RECENT && (
                  <details>
                    <summary className="min-h-11 flex items-center text-sm font-bold text-cobalt cursor-pointer">更早的 {matches.length - RECENT} 局</summary>
                    <MatchesByDay matches={matches.slice(RECENT)} names={names} />
                  </details>
                )}
              </Section>
            </div>
          </div>
        )}
        <div className="pt-7 flex items-center justify-between">
          <Link href={`/badminton/players/${id}/edit`} className={quietButton}>改名字</Link>
          {/* Someone with matches can't be deleted: those matches would lose a player. */}
          {!stats && <DeleteButton path={`/api/badminton/players/${id}`} label="删除球友" title={`删除${player.name}？`} doneHref="/badminton/players" />}
        </div>
      </div>
    </>
  )
}

const isEnough = (r: Relation) => r.played >= MIN_GAMES
const percent = (n: number) => `${(n * 100).toFixed(0)}%`

// Bar length is this player's win rate with, or against, that person.
function Relations({ relations, names, color }: { relations: Relation[]; names: Names; color: string }) {
  return (
    <ul className={`${card} p-2`}>
      {relations.map(r => (
        <li key={r.id}>
          <Link href={`/badminton/players/${r.id}`} className="flex items-center gap-3 px-2 py-2 rounded-xl transition hover:bg-page">
            <Avatar id={r.id} size="sm" />
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline justify-between gap-3">
                <span className="font-bold truncate">{names.get(r.id) ?? '?'}</span>
                <span className="shrink-0 text-sm text-soft">{r.wins} 胜 {r.played - r.wins} 负</span>
              </span>
              <span aria-hidden className="block h-1.5 mt-1 rounded-full bg-line overflow-hidden"><span className={`block h-full rounded-full ${color}`} style={{ width: percent(r.wins / r.played) }} /></span>
            </span>
            <span className="poster w-11 shrink-0 text-right text-xl">{percent(r.wins / r.played)}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

function MatchesByDay({ matches, names }: { matches: Match[]; names: Names }) {
  const days = [...new Set(matches.map(m => m.date))]
  return days.map(day => (
    <div key={day} className="pb-3">
      <h3 className="text-sm font-bold text-soft py-2 px-1">{formatDay(day)}</h3>
      <MatchList matches={matches.filter(m => m.date === day)} names={names} />
    </div>
  ))
}
