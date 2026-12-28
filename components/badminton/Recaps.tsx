import Avatar from './Avatar'
import type { Names } from './MatchList'
import type { MatchInput } from '@/lib/badminton/match'
import type { Recap } from '@/lib/badminton/recap'

// The best player, best pair and closest game of a day; whatever there was.
export default function Recaps<M extends MatchInput>({ recap: { best, pair, closest }, names }: { recap: Recap<M>; names: Names }) {
  const nameOf = (id: string) => names.get(id) ?? '?'
  const team = (...ids: (string | null)[]) => ids.flatMap(id => (id ? [nameOf(id)] : [])).join('、')
  const row = (title: string, ids: string[], wins: number, played: number, look = '') => (
    <span className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${look}`}>
      <span className="flex -space-x-1.5">{ids.map(id => <Avatar key={id} id={id} />)}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs text-soft">{title}</span>
        <span className="block font-black leading-snug break-words">{team(...ids)}</span>
      </span>
      <span className="shrink-0 text-sm"><span className="poster text-xl">{wins}</span> 胜 <span className="poster text-xl">{played - wins}</span> 负</span>
    </span>
  )
  return (
    <span className="flex flex-col gap-1">
      {best && row('当天最佳', [best.player.id], best.wins, best.played, 'bg-lemon/45')}
      {pair && row('最佳搭档', pair.ids, pair.wins, pair.played)}
      {closest && (
        <span className="flex items-center gap-3 px-3 py-2.5">
          <span className="min-w-0 flex-1">
            <span className="block text-xs text-soft">最胶着的一局</span>
            <span className="block text-sm font-bold break-words">{team(closest.a1, closest.a2)} 对 {team(closest.b1, closest.b2)}</span>
          </span>
          <span className="poster shrink-0 text-3xl leading-none text-cobalt">{closest.score_a}:{closest.score_b}</span>
        </span>
      )}
    </span>
  )
}
