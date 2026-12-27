import Link from 'next/link'
import { notFound } from 'next/navigation'
import DeleteButton from '@/components/badminton/DeleteButton'
import MatchList, { namesOf, type Names } from '@/components/badminton/MatchList'
import { Empty, PageHeader, quietButton, Section } from '@/components/badminton/ui'
import { formatDay } from '@/lib/badminton/day'
import { fromSideOf } from '@/lib/badminton/match'
import { computeStats, computeRelations, MIN_GAMES, type Relation } from '@/lib/badminton/stats'
import { getMatches, getPlayers, type Match } from '@/lib/badminton/queries'

export const dynamic = 'force-dynamic'

const RECENT = 10

export default async function PlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const players = await getPlayers()
  const player = players.find(p => p.id === id)
  if (!player) notFound()

  const names = namesOf(players)
  const matches = (await getMatches({ playerId: id }))
    .map(m => fromSideOf(m, id))
    .sort((x, y) => y.date.localeCompare(x.date) || y.created_at.localeCompare(x.created_at))
  const stats = computeStats([player], matches)[0]
  const { partners, opponents, best, nemesis } = computeRelations(id, matches)

  const run = stats && Math.abs(stats.streak) > 1 ? `，正在 ${Math.abs(stats.streak)} 连${stats.streak > 0 ? '胜' : '败'}` : ''
  const summary = stats
    ? `${stats.wins} 胜 ${stats.played - stats.wins} 负，胜率 ${percent(stats.win_rate)}，净胜 ${stats.point_diff > 0 ? '+' : ''}${stats.point_diff}${run}`
    : '还没打过'

  const highlight = (title: string, r: Relation | null, none: string, look: string) => {
    const body = (
      <>
        <span className="block text-sm font-bold">{title}</span>
        <span className="poster block text-[32px] leading-tight break-all">{r ? names.get(r.id) ?? '?' : '还没有'}</span>
        <span className="block text-sm">{r ? `${r.wins} 胜 ${r.played - r.wins} 负` : none}</span>
      </>
    )
    return r
      ? <Link href={`/badminton/players/${r.id}`} className={`p-4 ${look}`}>{body}</Link>
      : <div className="p-4 bg-line">{body}</div>
  }

  return (
    <>
      <PageHeader back={{ href: '/badminton/players', label: '全部球友' }} title={player.name} sub={summary} />
      {stats && (
        <>
          <div className="grid grid-cols-2">
            {highlight('最佳搭档', best, partners.some(isEnough) ? '跟谁搭胜率都没过半' : `一起打满 ${MIN_GAMES} 局再看`, 'bg-lemon')}
            {highlight('克星', nemesis, opponents.some(isEnough) ? '跟谁打都没吃亏' : `交手满 ${MIN_GAMES} 局再看`, 'bg-cobalt text-white')}
          </div>
          {partners.length > 0 && <Section title="和谁搭档"><Relations relations={partners} names={names} color="bg-lemon" /></Section>}
          <Section title="和谁交手"><Relations relations={opponents} names={names} color="bg-flame" /></Section>
          <Section title={`比赛 ${matches.length} 局`}>
            <MatchesByDay matches={matches.slice(0, RECENT)} names={names} />
            {matches.length > RECENT && (
              <details>
                <summary className="min-h-11 flex items-center text-sm font-bold underline underline-offset-4 cursor-pointer">更早的 {matches.length - RECENT} 局</summary>
                <MatchesByDay matches={matches.slice(RECENT)} names={names} />
              </details>
            )}
          </Section>
        </>
      )}
      {!stats && <div className="px-5 pt-5"><Empty>打过一局就有战绩了</Empty></div>}
      <div className="px-5 pt-7 flex items-center justify-between">
        <Link href={`/badminton/players/${id}/edit`} className={quietButton}>改名字</Link>
        {/* Someone with matches can't be deleted: those matches would lose a player. */}
        {!stats && <DeleteButton path={`/api/badminton/players/${id}`} label="删除球友" title={`删除${player.name}？`} doneHref="/badminton/players" />}
      </div>
    </>
  )
}

const isEnough = (r: Relation) => r.played >= MIN_GAMES
const percent = (n: number) => `${(n * 100).toFixed(0)}%`

// Bar length is this player's win rate with, or against, that person.
function Relations({ relations, names, color }: { relations: Relation[]; names: Names; color: string }) {
  return (
    <ul className="flex flex-col gap-1.5">
      {relations.map(r => (
        <li key={r.id}>
          <Link href={`/badminton/players/${r.id}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <span className="relative flex items-center justify-between gap-3 h-11 px-3 bg-mist">
              <span aria-hidden className={`absolute inset-y-0 left-0 ${color}`} style={{ width: percent(r.wins / r.played) }} />
              <span className="relative font-bold truncate">{names.get(r.id) ?? '?'}</span>
              <span className="relative shrink-0 text-sm font-bold">{percent(r.wins / r.played)}</span>
            </span>
            <span className="w-20 text-right text-sm">{r.wins} 胜 {r.played - r.wins} 负</span>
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
      <h3 className="text-sm text-soft py-2">{formatDay(day)}</h3>
      <MatchList matches={matches.filter(m => m.date === day)} names={names} />
    </div>
  ))
}
