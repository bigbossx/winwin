import Link from 'next/link'
import Avatar from './Avatar'
import { namesOf } from './MatchList'
import Recaps from './Recaps'
import { card } from './ui'
import { formatDay } from '@/lib/badminton/day'
import { placeOf, type Day } from '@/lib/badminton/days'
import { recapOf } from '@/lib/badminton/recap'
import type { Player } from '@/lib/badminton/player'

const FACES = 7

// One card per day: when, where, who, and what was worth remembering.
export default function DayList({ days, players }: { days: Day[]; players: Player[] }) {
  const names = namesOf(players)
  return (
    <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 lg:gap-5">
      {days.map(day => {
        const recap = recapOf(players, day.matches)
        const note = day.matches.find(m => m.note)?.note
        return (
          <li key={day.date}>
            <Link href={`/badminton/${day.date}`} className={`${card} h-full flex flex-col gap-3 p-3 transition hover:-translate-y-0.5 hover:shadow-[0_12px_32px_-12px_rgb(21_70_214/.35)]`}>
              <span className="flex items-start justify-between gap-4 px-3 pt-2">
                <span className="min-w-0">
                  <span className="poster block text-2xl leading-tight">{formatDay(day.date)}</span>
                  <span className="block text-sm text-soft break-words mt-0.5">{placeOf(day)}</span>
                </span>
                <span className="shrink-0 text-cobalt"><span className="poster text-[44px] leading-[.9]">{day.matches.length}</span><span className="text-sm font-bold"> 局</span></span>
              </span>
              {recap.people.length > 0 && (
                <span className="flex items-center px-3">
                  <span className="flex -space-x-1.5">{recap.people.slice(0, FACES).map(id => <Avatar key={id} id={id} size="sm" />)}</span>
                  <span className="ml-3 text-sm text-soft">{recap.people.length} 人</span>
                </span>
              )}
              <Recaps recap={recap} names={names} />
              {note && <span className="mt-auto rounded-xl bg-page px-3 py-2.5 text-sm leading-relaxed break-words line-clamp-3"><span className="font-black text-cobalt">高光 </span>{note}</span>}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
